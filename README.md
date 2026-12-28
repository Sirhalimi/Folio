<p align="center">
  <img src="public/logo.svg" alt="" width="64" height="64">
</p>
<h1 align="center">Folio · فولیو</h1>
<p align="center">
  <a href="#english">English</a> &nbsp; · &nbsp; <a href="#persian">فارسی</a> &nbsp; · &nbsp; <a href="docs/guide-fa.md">راهنمای کامل</a>
</p>

<a name="english"></a>

## Personal finance in tomans

Folio is a Persian, right-to-left web app for tracking spending, investments and debt. It uses the Jalali calendar and shows how much purchasing power you gained or lost after inflation. You can install it as a progressive web app (PWA) and use it offline.

**Try a question Folio can answer.** If you borrowed 50 million tomans and invested half in US dollars and half in gold, did you come out ahead after interest and inflation? Open **محاسبه تورم** and select **نمونهٔ ۵۰ میلیون · دلار و طلا**. Change the loan terms or payment dates to explore the result without changing your accounts.

### Screenshots

Sample data · Select a screenshot to view it at full size.

**Desktop**

<a href="docs/screenshots/desktop-dashboard.png"><img src="docs/screenshots/desktop-dashboard.png" width="100%" alt="Desktop dashboard with account balances, spending categories and a purchasing power chart"></a>

**Mobile**

<p align="center">
  <a href="docs/screenshots/mobile-dashboard.png"><img src="docs/screenshots/mobile-dashboard.png" width="32%" alt="Mobile dashboard"></a>
  <a href="docs/screenshots/mobile-expense.png"><img src="docs/screenshots/mobile-expense.png" width="32%" alt="Recording a restaurant expense"></a>
  <a href="docs/screenshots/mobile-assets.png"><img src="docs/screenshots/mobile-assets.png" width="32%" alt="Tracking gold, dollars and Bitcoin"></a>
</p>

### What you can track

| Area | What Folio does |
| --- | --- |
| Spending | Record income and expenses, transfer money between accounts and set monthly budgets by category. |
| Assets | Track cash, gold, coins, currencies and crypto. Link supported holdings to market quotes or enter values manually. |
| Loans | Compare repayment methods, include fees and record partial payments against a Jalali schedule. |
| Shared expenses | Split a bill equally or assign custom shares. Only your share counts as spending. |
| Debts and receivables | See who owes whom, set due dates and record partial or full settlements. |

### Run locally

With **Node.js 22.13 or later** and Git installed, run the included build directly.

```sh
git clone https://github.com/Sirhalimi/Folio.git
cd Folio
node server.mjs
```

Open [Folio on your computer](http://127.0.0.1:4196/). On macOS, you can also launch it with `Start-Folio.command`. For phone access, serve the app and `/api/` together over HTTPS using a reverse proxy. After the first online load, use your browser’s install or Add to Home Screen option.

**Your records stay in the current browser for this site.** There is no account sync. Export JSON in Settings before clearing site data or replacing the demo portfolio. Import is not supported. To start fresh, choose **تنظیمات ← شروع با سبد خالی**. This clears existing records.

### How to read the numbers

- **Market value** uses the latest available quote. Check the source and timestamp in **بازار ایران**, especially when offline. Quotes exclude spreads, taxes and selling fees.
- **Real return** uses the latest month with published CPI. Folio converts the closing value to purchase-month tomans and subtracts the purchase cost. If the closing quote is missing, it can use a quote from up to six days earlier within the same month, on or after the purchase date.
- **Loan payments** are adjusted separately using the CPI for each actual payment month. The outstanding obligation includes future contractual interest and fees. Your bank’s early payoff amount may differ.

Folio reads current prices from [TGJU](https://call1.tgju.org/ajax.json) and [Nobitex](https://apiv2.nobitex.ir/v3/orderbook/all), historical prices from [Tabloo](https://github.com/hidevs/tabloo) and [Nobitex](https://apiv2.nobitex.ir/market/udf/history), and national CPI from the Statistical Center of Iran via [Amarak](https://www.ecoamarak.ir/macro).

[Build and test the project](#development) · [Detailed Persian guide](docs/guide-fa.md)

---

<a name="persian"></a>

<div dir="rtl" lang="fa">

## مدیریت مالی شخصی با فولیو

فولیو به شما کمک می‌کند هزینه‌ها، سرمایه‌گذاری‌ها و بدهی‌هایتان را به تومان و با تقویم شمسی پیگیری کنید. در کنار ارزش روز دارایی‌ها می‌بینید که پس از تورم، قدرت خریدتان چقدر بیشتر یا کمتر شده است. می‌توانید برنامه را روی گوشی نصب کنید و آفلاین هم از آن استفاده کنید.

**یک مثال را امتحان کنید.** فرض کنید ۵۰ میلیون تومان وام گرفته‌اید و با نیمی از آن دلار و با نیم دیگر طلا خریده‌اید. با در نظر گرفتن سود وام و تورم، چقدر سود یا زیان کرده‌اید؟ در بخش «محاسبه تورم»، «نمونهٔ ۵۰ میلیون · دلار و طلا» را انتخاب کنید. نرخ سود یا تاریخ پرداخت‌ها را تغییر دهید و نتیجه را ببینید. تغییرات این مثال در حساب‌های شما ثبت نمی‌شود.

### تصاویر برنامه

تصاویر با داده‌های نمونه گرفته شده‌اند. برای دیدن هر تصویر در اندازهٔ اصلی، آن را انتخاب کنید.

**نسخهٔ دسکتاپ**

<a href="docs/screenshots/desktop-dashboard.png"><img src="docs/screenshots/desktop-dashboard.png" width="100%" alt="نمای کلی حساب‌ها، دسته‌های هزینه و نمودار قدرت خرید در رایانه"></a>

**نسخهٔ موبایل**

<p align="center">
  <a href="docs/screenshots/mobile-dashboard.png"><img src="docs/screenshots/mobile-dashboard.png" width="32%" alt="صفحهٔ اصلی موبایل"></a>
  <a href="docs/screenshots/mobile-expense.png"><img src="docs/screenshots/mobile-expense.png" width="32%" alt="ثبت هزینهٔ رستوران"></a>
  <a href="docs/screenshots/mobile-assets.png"><img src="docs/screenshots/mobile-assets.png" width="32%" alt="پیگیری طلا، دلار و بیت‌کوین"></a>
</p>

### امکانات فولیو

| بخش | کاربرد |
| --- | --- |
| دخل‌وخرج | درآمد و هزینه را ثبت کنید، بین حساب‌ها پول جابه‌جا کنید و برای هر دسته بودجهٔ ماهانه تعیین کنید. |
| دارایی‌ها | موجودی نقدی، طلا، سکه، ارز و رمزارز را پیگیری کنید. برای دارایی‌های پشتیبانی‌شده قیمت بازار را بگیرید یا ارزش را دستی وارد کنید. |
| وام‌ها | روش‌های بازپرداخت را مقایسه کنید، کارمزدها را در نظر بگیرید و پرداخت کامل یا بخشی از هر قسط را با تاریخ شمسی ثبت کنید. |
| دنگ | هزینه را مساوی یا به نسبت دلخواه تقسیم کنید. فقط سهم شما در گزارش هزینه‌ها می‌آید. |
| بدهی‌ها و طلب‌ها | ببینید به چه کسی بدهکارید و از چه کسی طلب دارید. سررسید تعیین کنید و تسویه‌های کامل یا جزئی را ثبت کنید. |

### اجرای برنامه

برای اجرای نسخهٔ آماده، گیت و نسخهٔ ۲۲٫۱۳ یا جدیدتر نود را نصب کنید و دستورهای زیر را اجرا کنید.

<div dir="ltr">

```sh
git clone https://github.com/Sirhalimi/Folio.git
cd Folio
node server.mjs
```

</div>

[فولیو را روی رایانه باز کنید](http://127.0.0.1:4196/). روی مک می‌توانید از فایل `Start-Folio.command` هم استفاده کنید. برای دسترسی با گوشی، برنامه و مسیر `/api/` را با پراکسی معکوس روی یک دامنه با HTTPS ارائه کنید. پس از اولین بارگذاری آنلاین، از منوی مرورگر گزینهٔ نصب یا افزودن به صفحهٔ اصلی را بزنید.

**اطلاعات شما در همین مرورگر و برای همین نشانی ذخیره می‌شود.** حساب‌ها بین دستگاه‌ها همگام نمی‌شوند. پیش از پاک کردن داده‌های مرورگر یا جایگزین کردن سبد نمونه، از تنظیمات خروجی JSON بگیرید. فعلاً امکان وارد کردن دوبارهٔ فایل وجود ندارد. گزینهٔ «شروع با سبد خالی» در تنظیمات، اطلاعات فعلی را پاک می‌کند.

### اعداد گزارش چه معنایی دارند؟

- **ارزش روز** بر اساس آخرین قیمت موجود است. به‌ویژه هنگام استفادهٔ آفلاین، زمان و منبع قیمت را در «بازار ایران» بررسی کنید. اختلاف قیمت خرید و فروش، مالیات و هزینهٔ فروش در نرخ‌ها لحاظ نشده‌اند.
- **بازده واقعی** تا پایان آخرین ماهی محاسبه می‌شود که شاخص قیمت مصرف‌کنندهٔ آن منتشر شده است. فولیو ارزش پایان ماه را به قدرت خرید ماه خرید تبدیل می‌کند و بهای خرید را از آن کم می‌کند. اگر نرخ روز پایانی موجود نباشد، برنامه تا شش روز قبل را در همان ماه بررسی می‌کند و از قیمت پیش از خرید استفاده نمی‌کند.
- **هزینهٔ واقعی هر قسط** با شاخص ماهی محاسبه می‌شود که پول را پرداخت کرده‌اید. ماندهٔ تعهد شامل سود و کارمزد اقساط آینده هم هست و ممکن است با مبلغ تسویهٔ زودهنگام بانک تفاوت داشته باشد.

قیمت‌های روز از [شبکهٔ اطلاع‌رسانی طلا و ارز](https://call1.tgju.org/ajax.json) و [نوبیتکس](https://apiv2.nobitex.ir/v3/orderbook/all)، قیمت‌های تاریخی از [تابلو](https://github.com/hidevs/tabloo) و [نوبیتکس](https://apiv2.nobitex.ir/market/udf/history) و شاخص قیمت مصرف‌کنندهٔ کل کشور از گزارش مرکز آمار ایران به‌واسطهٔ [آمارک](https://www.ecoamarak.ir/macro) دریافت می‌شوند.

[راهنمای کامل فارسی](docs/guide-fa.md) · [ساخت و آزمون برنامه](#development)

</div>

---

<a name="development"></a>

## Development · توسعه

Rebuild the app, run the calculation tests and start the local server. Stop any previous server first.

<div dir="rtl" lang="fa">

ابتدا سرور قبلی را ببندید. برای ساخت دوبارهٔ برنامه، اجرای آزمون‌های محاسباتی و راه‌اندازی سرور محلی، دستورهای زیر را در پوشهٔ پروژه اجرا کنید.

</div>

```sh
npm ci
npm run build
npm test
npm start
```

Run browser tests in a second terminal with Chrome installed.

<div dir="rtl" lang="fa">

برای آزمون رابط کاربری، کروم را نصب کنید و در پنجرهٔ دوم ترمینال، از پوشهٔ پروژه دستورهای زیر را اجرا کنید.

</div>

```sh
node persian.cjs
node workflows.cjs
node live-test.cjs
node refresh-test.cjs
node payment-browser.cjs
node audit-browser.cjs
node ux-test.cjs
node transfer-test.cjs
node book-test.cjs
```

To create the standalone HTML file after building, run the following commands on macOS or Linux.

<div dir="rtl" lang="fa">

پس از ساخت پروژه، برای تولید فایل مستقل در مک یا لینوکس دستورهای زیر را اجرا کنید. فایل مستقل و نسخهٔ وب فضای ذخیره‌سازی جداگانه دارند.

</div>

```sh
mkdir -p ../outputs
node standalone.cjs
```

Output · خروجی — `../outputs/Folio.html`
