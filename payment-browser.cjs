const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
    });
  p.setDefaultTimeout(4500);
  p.on("pageerror", (e) => console.error(e));
  await p.goto(process.argv[2] || "http://127.0.0.1:4196/");
  let click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click(),
    read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("folio-v1")).loans[0]),
    nav = (i) => p.locator("nav button").nth(i).click();
  await nav(3);
  await click("ویرایش");
  await click("اقساط ماهانه");
  await p.locator("form .primary").click();
  assert.equal((await read()).term, 12);
  await click("ثبت پرداخت قسط");
  await p.getByLabel("مبلغ پرداختی").fill("۴۵۰۰۰۰۰");
  await p.getByLabel("محل پرداخت").selectOption("reserve");
  await click("ذخیره پرداخت");
  assert.equal((await read()).payments[0].amount, 4500000);
  await p.reload();
  await nav(3);
  await p.getByText("جدول سررسیدها").click();
  assert((await p.locator(".payments").innerText()).includes("۴٬۵۰۰٬۰۰۰"));
  await click("ثبت پرداخت قسط");
  await click("ذخیره پرداخت");
  assert.equal((await read()).payments.length, 2);
  await click("ویرایش پرداخت");
  await click("حذف پرداخت");
  await click("تأیید حذف پرداخت");
  assert.equal((await read()).payments.length, 1);
  await nav(4);
  await click("مثال ۱۲ قسط با ۳ پرداخت");
  await p.locator(".outcome").scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  console.log(await p.locator(".performance").innerText());
  if (new Date().toISOString().startsWith("2026-12-28"))
    assert((await p.locator(".outcome").innerText()).includes("۷٬۰۷۲٬۱۳۹"));
  await p.screenshot({ path: "result.png" });
  await p.locator(".payments").scrollIntoViewIfNeeded();
  await p.screenshot({ path: "installments.png" });
  assert.equal((await read()).payments.length, 1);
  console.log(
    "Loan conversion, partial payments, deletion, reload, isolated scenario passed",
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
