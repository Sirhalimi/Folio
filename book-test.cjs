const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({
      viewport: { width: 390, height: 840 },
      isMobile: true,
      hasTouch: true,
    });
  p.setDefaultTimeout(3000);
  p.on("pageerror", (e) => console.error(e));
  const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click(),
    fill = (name, value) => p.getByLabel(name, { exact: true }).fill(value),
    nav = () => click("دنگ و بدهی"),
    read = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("folio-v1")).book);
  await p.goto(process.argv[2] || "http://127.0.0.1:4196/");
  await nav();
  await click("ثبت بدهی یا طلب");
  await fill("نام شخص", "سارا");
  await fill("مبلغ کل (تومان)", "۳۰۰۰۰۰");
  await click("ذخیرهٔ بدهی یا طلب");
  await click("ثبت پرداخت");
  await fill("مبلغ تسویه", "۴۰۰۰۰۰");
  await click("ثبت تسویه");
  await p.locator("form [role=alert]").waitFor();
  await fill("مبلغ تسویه", "۱۰۰۰۰۰");
  await click("ثبت تسویه");
  await click("ثبت بدهی یا طلب");
  await click("طلبکارم");
  await fill("نام شخص", "محمد");
  await fill("مبلغ کل (تومان)", "۷۰۰۰۰۰");
  await click("ذخیرهٔ بدهی یا طلب");
  await click("دنگ");
  await click("ثبت دنگ");
  await fill("عنوان هزینه", "شام");
  await fill("مبلغ کل (تومان)", "۹۰۰۰۰۱");
  await fill("نفر ۲", "رضا");
  await click("افزودن نفر");
  await fill("نفر ۳", "علی");
  await click("ذخیرهٔ دنگ");
  await click("ثبت دریافت");
  await click("ثبت تسویه");
  await click("ثبت دنگ");
  await fill("عنوان هزینه", "صبحانه");
  await fill("مبلغ کل (تومان)", "۵۰۰۰۰۰");
  await fill("نفر ۲", "مینا");
  await click("سهم دلخواه");
  await fill("سهم نفر ۱", "۲۰۰۰۰۰");
  await fill("سهم نفر ۲", "۳۰۰۰۰۰");
  await p.locator("form select").first().selectOption("1");
  await click("ذخیرهٔ دنگ");
  await p.reload();
  await nav();
  const { ledger } = await import("./ledger.mjs"),
    book = ledger(await read());
  assert.equal(book.due, 1000000);
  assert.equal(book.owed, 400000);
  assert.equal(book.cash, -700001);
  assert.equal(
    book.expenses.reduce((s, e) => s + e.amount, 0),
    -500001,
  );
  await p.screenshot({ path: "book.png" });
  for (const width of [320, 390, 768, 910, 1050, 1440]) {
    await p.setViewportSize({ width, height: 845 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
  }
  await click("تسویه‌شده");
  await p.locator(".bookRow summary").first().click();
  await click("برگشت تسویه");
  await p.locator("form .primary").click();
  assert.equal(ledger(await read()).due, 1300000);
  await click("باز");
  await click("حذف");
  await p.locator("form .primary").click();
  assert.equal((await read()).length, 3);
  console.log(
    "Passed split, payment, refund, debt, receivable, reload, deletion, widths",
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
