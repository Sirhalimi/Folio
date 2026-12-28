const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  await p.goto(process.argv[2] || "http://127.0.0.1:4196/");
  let wallet = p.locator("[data-id=wallet]"),
    account = p.locator("[data-node=acc]").nth(1);
  let money = async (e) =>
    Number(
      (await e.locator("b").innerText())
        .replace(/[^۰-۹]/g, "")
        .replace(/[۰-۹]/g, (x) => "۰۱۲۳۴۵۶۷۸۹".indexOf(x)),
    );
  let w = await money(wallet),
    a = await money(account);
  await wallet.dragTo(account);
  await p.getByLabel("مبلغ", { exact: true }).fill("۱۲۳۴۵۶");
  await p.getByLabel("ذخیره انتقال").click();
  await p.waitForSelector(".toast");
  assert.equal(w - 123456, await money(wallet));
  assert.equal(a + 123456, await money(account));
  await p.reload();
  assert.equal(a + 123456, await money(account));
  await wallet.tap();
  await p.locator(".detail summary").click();
  await p.locator(".detail .payments .row").click();
  await p.getByRole("button", { name: "حذف انتقال" }).click();
  await p.locator("dialog[open] .red").click();
  assert.equal(w, await money(wallet));
  console.log("Transfer, reload and deletion passed");
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
