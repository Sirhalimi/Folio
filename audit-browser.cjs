const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" }),
    p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
  p.on("pageerror", (e) => console.error("Page error", e));
  p.setDefaultTimeout(5000);
  await p.goto(process.argv[2] || "http://127.0.0.1:4196/");
  const nav = (i) => p.locator("nav button").nth(i).click(),
    btn = (name) =>
      p.getByRole("button", { name, exact: true }).first().click(),
    fill = (label, v) => p.getByLabel(label, { exact: true }).first().fill(v);
  await nav(4);
  let report = await p.locator(".performance").innerText();
  console.log(report);
  if(report.includes("۳۰ آبان ۱۴۰۵")) assert(report.includes("۹٬۴۱۶٬۰۴۵"));
  assert(report.includes("سود یا زیان واقعی"));
  await btn("نمونهٔ وام امروز · ۱۲ ماهه");
  assert(
    (await p.locator(".rateTable").first().innerText()).includes("۵۶٬۴۴۵٬۷۹۴"),
  );
  await nav(3);
  await btn("ثبت وام");
  await fill("نام", "نمونه تست");
  await fill("اصل وام", "۵۰۰۰۰۰۰۰");
  await btn("نصف دلار، نصف طلای ۱۸ عیار");
  await btn("اقساط ماهانه");
  await fill("نرخ سود اسمی سالانه (٪)", "۲۳");
  let text = () => p.locator("form .rateTable").innerText();
  assert((await text()).includes("۵۶٬۴۴۵٬۷۹۴"));
  await fill("تعداد اقساط", "۶");
  assert(!(await text()).includes("۵۶٬۴۴۵٬۷۹۴"));
  await fill("تعداد اقساط", "۱۲");
  await fill("کارمزد هر قسط", "۱۰۰۰۰");
  await fill("هزینهٔ اولیه از پول شخصی", "۵۰۰۰۰۰");
  console.log(await text());
  assert((await text()).includes("۵۷٬۰۶۵٬۷۹۴"));
  await btn("ذخیرهٔ وام");
  await p.locator("form").waitFor({ state: "hidden" });
  await p.reload();
  await nav(3);
  let record = await p.evaluate(
    () => JSON.parse(localStorage.getItem("folio-v1")).loans[0],
  );
  console.log(record);
  assert.equal(record.apr, 23);
  assert.equal(record.usdCost, 25e6);
  assert(record.usdQty > 0);
  assert.equal(record.term, 12);
  await nav(0);
  assert(!(await p.locator("body").innerText()).includes("NaN"));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
