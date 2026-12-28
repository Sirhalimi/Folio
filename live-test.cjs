const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" }),
    p = await browser.newPage({ viewport: { width: 390, height: 840 } });
  p.setDefaultTimeout(35000);
  p.on("pageerror", (e) => console.error(e));
  p.on("requestfailed", (r) => console.log("failed", r.url().slice(0, 60)));
  await p.goto(process.argv[2] || "http://127.0.0.1:4196/");
  await p.locator(".ticker summary").click();
  await p.waitForSelector(".inside button:enabled");
  console.log((await p.locator(".ticker").innerText()).slice(0, 590));
  await p.locator(".ticker summary").click();
  let data = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("folio-market-1")),
  );
  let nav = (i) => p.locator("nav button").nth(i).click();
  await nav(3);
  let read = async (sel) => p.locator(sel).innerText();
  let loan = await read("section");
  console.log(loan);
  let f = data.cpi.values[data.cpi.last] / data.cpi.values["1405-04"];
  let real = Math.round((22947000 * 3 - 58e6) / f);
  if (data.cpi.last==="1405-08" && new Date().toISOString().startsWith("2026-12-28"))
    assert(loan.includes(real.toLocaleString("fa-IR")));
  await nav(2);
  for (let [type, symbol, qty] of [
    ["Currency", "price_dollar_rl", 23.5],
    ["Crypto", "ETHIRT", 0.042],
    ["Gold", "geram18", 1.83],
  ]) {
    await p.locator(".bar .primary").click();
    await p.getByLabel("نام", { exact: true }).fill("نمونه");
    await p.getByLabel("نوع دارایی").selectOption(type);
    await p.getByLabel("بهای خرید یا موجودی اولیه").fill("۱۰۰۰۰۰۰");
    await p.getByLabel("روش ارزش‌گذاری").selectOption(symbol);
    await p.locator(".binding input").fill(String(qty));
    await p.locator("form .primary").click();
    await p.locator("form").waitFor({ state: "hidden" });
    let saved = await p.evaluate(
      () => JSON.parse(localStorage.getItem("folio-v1")).assets[0],
    );
    assert.equal(saved.value, Math.round(data.quotes[symbol].price * qty));
  }
  console.log("All three linked holdings passed");
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
