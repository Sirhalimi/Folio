const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({ serviceWorkers: "block" });
  p.setDefaultTimeout(35000);
  let tick = 0;
  // Keep unrelated crypto quotes fixed while testing changes to gold.
  const snapshot=require("./snapshot.json");
  await p.route("**/api/nob", r=>r.fulfill({json:{BTCIRT:snapshot.quotes.BTCIRT}}));
  await p.route("**/api/cpi", r=>r.fulfill({json:snapshot.cpi}));
  await p.route("**/api/tg", (route) => {
    if (tick === 2) return route.abort();
    return route.fulfill({
      json: {
        geram18: {
          price: tick ? 19000000 : 20000000,
          time: Date.now() + tick * 10,
          feed: "tg",
        },
      },
    });
  });
  await p.route("https://raw.githubusercontent.com/**", (route) =>
    route.abort(),
  );
  await p.goto("http://127.0.0.1:4196/");
  await p.locator(".ticker summary").click();
  let ready = () => p.locator(".ticker button:enabled").waitFor();
  await ready();
  let balance = async () => p.locator(".balance").innerText();
  let before = await balance();
  tick++;
  await p.locator(".ticker button").click();
  await ready();
  let after = await balance();
  const number = (s) =>
    Number(
      s
        .replace(/[^۰-۹]/g, "")
        .replace(/[۰-۹]/g, (x) => "۰۱۲۳۴۵۶۷۸۹".indexOf(x)),
    );
  assert.equal(number(before) - number(after), 3e6);
  tick++;
  await p.locator(".ticker button").click();
  await ready();
  assert.equal(after, await balance());
  assert(
    (await p.locator(".quotes>div").first().innerText()).includes("ذخیره‌شده"),
  );
  console.log(
    "Repriced three grams, then retained price with cached warning on outage",
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
