const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 850 },
    });
  p.setDefaultTimeout(2800);
  p.on("pageerror", console.error);
  await p.goto(process.argv[2] || "http://127.0.0.1:4196/");
  let snap = async (name) => {
      await p.waitForTimeout(260);
      await p.screenshot({ path: name + ".png" });
    },
    nav = (i) => p.locator("nav button").nth(i).click(),
    btn = (name) => p.getByRole("button", { name, exact: true }).first();
  await p.locator("[data-id=Dining]").tap();
  await p.waitForSelector(".detail");
  await snap("drill");
  await btn("ثبت هزینه").tap();
  await p.locator(".keypad button").nth(4).tap();
  await p.locator(".keypad button").nth(9).tap();
  await snap("entry");
  await btn("ذخیره تراکنش").tap();
  let last = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("folio-v1")).tx[0]);
  assert.equal((await last()).amount, -5000);
  await p.locator("[data-id=wallet]").dragTo(p.locator("[data-id=Health]"));
  await p.waitForSelector(".txSheet");
  assert.equal(await p.getByLabel("دسته‌بندی").inputValue(), "Health");
  await btn("بستن").tap();
  await nav(1);
  await snap("analytics");
  await btn("بودجه ماهانه").click();
  await p.locator(".catline button").first().click();
  await p.getByLabel("سقف ماهانه به تومان").fill("۲۰۰۰۰۰۰۰");
  await btn("ذخیره سقف").click();
  await snap("budget");
  await btn("تراکنش‌ها").click();
  await p.locator(".row").first().click();
  await btn("بستن").click();
  await nav(2);
  await snap("assets");
  await nav(3);
  await snap("loans");
  await b.close();
  console.log("UX passed");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
