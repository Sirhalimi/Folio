const { chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  let b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({
      viewport: { width: 375, height: 810 },
      isMobile: true,
      hasTouch: true,
    });
  p.setDefaultTimeout(2800);
  p.on("pageerror", console.error);
  await p.goto("http://127.0.0.1:4196");
  let click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click(),
    fill = (t, v) => p.getByLabel(t, { exact: true }).fill(v),
    save = () => p.locator("form .primary").click();
  await click("تنظیمات");
  await click("شروع با سبد خالی");
  await click("تغییر سبد");
  await click("دارایی‌ها");
  await click("ثبت دارایی");
  await fill("نام", "شمش");
  await fill("بهای خرید یا موجودی اولیه", "۵۰۰۰۰۰۰۰");
  await fill("ارزش فعلی", "76000000");
  await save();
  await click("وام‌ها");
  await click("ثبت وام");
  await fill("نام", "بانک");
  await fill("اصل وام", "۱۰۰۰۰۰۰۰۰");
  await fill("مبلغ خرید طلا", "۵۰۰۰۰۰۰۰");
  await fill("ارزش امروز طلا", "٧٦٠٠٠٠٠٠");
  await fill("سود و کارمزد وام", "8000000");
  await save();
  await click("خانه");
  assert((await p.locator(".balance").innerText()).includes("۹۴٬۰۰۰٬۰۰۰"));
  await click("وام‌ها");
  await click("ویرایش");
  await click("حذف");
  await p.locator("dialog[open] .red").click();
  await click("خانه");
  assert((await p.locator(".balance").innerText()).includes("۷۶٬۰۰۰٬۰۰۰"));
  console.log("Asset, loan and deletion passed");
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
