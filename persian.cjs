const { chromium } = require("playwright"),
  sharp = require("sharp"),
  assert = require("assert");
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    });
  p.setDefaultTimeout(3000);
  p.on("pageerror", (e) => console.error(e));
  await p.goto(process.argv[2] || "http://127.0.0.1:4196");
  let button = (name) => p.getByRole("button", { name, exact: true }),
    snap = async (name) => {
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(260);
      await sharp(await p.screenshot())
        .resize(name === "desktop" ? 880 : 340)
        .png()
        .toFile(name + ".png");
    };
  await p.waitForSelector(".graph");
  await snap("phone");
  await button("ثبت تراکنش").click();
  await p.getByLabel("نام", { exact: true }).fill("آزمایش");
  await p.getByLabel("مبلغ", { exact: true }).fill("۱٬۲۳۴٬۵۶۷");
  await button("تاریخ").click();
  await snap("calendar");
  await p.locator("dialog[open] select").last().selectOption("1403");
  await p.locator("dialog[open] select").first().selectOption("12");
  await button("۳۰ اسفند ۱۴۰۳").click();
  await p.locator("form .primary").click();
  await p.reload();
  await p.waitForSelector(".graph");
  let t = await p.evaluate(
    () => JSON.parse(localStorage.getItem("folio-v1")).tx[0],
  );
  console.log(t);
  assert.equal(t.amount, -1234567);
  assert.equal(t.date, "2025-03-20");
  for (let width of [320, 390, 768, 1440]) {
    await p.setViewportSize({ width, height: 890 });
    for (let i of [1, 2, 3, 4, 0]) {
      await p.locator("nav button").nth(i).click();
      await p.waitForTimeout(200);
      let body = await p.locator("body").innerText();
      let en = body.match(/[a-zA-Z0-9]+/g);
      if (en) console.log("foreign", i, en);
      let overflow = await p.evaluate(
        () => document.documentElement.scrollWidth,
      );
      if (overflow > width) console.log("overflow", width, i, overflow);
      if (i === 4 && width === 390) await snap("lab");
    }
  }
  await snap("desktop");
  if (!process.argv[2]) {
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await p.context().setOffline(true);
    await p.reload();
    await p.waitForSelector(".graph");
    console.log("offline OK");
  }
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
