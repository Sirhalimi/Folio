import {
  markLoan,
  invested,
  held,
  cashLeft,
  upfront,
  priced,
} from "./finance.mjs";
import { example, charges, plan } from "./payments.mjs";
import { Split, LoanQuote, RateTable } from "./loan-ui.jsx";
import { Terms, Performance, Payments } from "./installments.jsx";
import {
  paid,
  validate,
  shiftMonth,
  contract,
  settlement,
} from "./payments.mjs";
import {
  month,
  lastDay,
  indexRatio,
  close,
  returns,
  loanResult,
  portfolio,
} from "./real.mjs";
import { Binding, Tag, Ticker, useMarket } from "./market.jsx";
import { PersianDate, Amount, fmt, full, fa } from "./locale.jsx";
const names = {
  Freelance: "پروژه",
  Yield: "سود",
  Shopping: "خرید",
  Extra: "سایر درآمدها",
  Gold: "طلا",
  Currency: "ارز خارجی",
  Cash: "وجه نقد",
  Stocks: "سهام",
  Crypto: "رمزارز",
  Property: "ملک",
  Other: "سایر",
  Groceries: "خواربار",
  Salary: "حقوق",
  Dining: "رستوران",
  Transport: "رفت‌وآمد",
  Housing: "مسکن",
  Health: "سلامت",
  Coffee: "کافه",
  "Grocery shopping": "خرید روزانه",
  "Monthly salary": "حقوق ماهانه",
  "Café lunch": "ناهار در کافه",
  "Taxi ride": "کرایه تاکسی",
  "Apartment rent": "اجاره خانه",
  "Medical checkup": "معاینه پزشکی",
  Supermarket: "خرید سوپرمارکت",
  "Freelance project": "پروژه آزاد",
  Dinner: "شام",
  Rent: "اجاره",
  "Gold bullion": "شمش طلا",
  "Savings account": "حساب پس‌انداز",
  "Equity fund": "صندوق سهامی",
  Bitcoin: "بیت‌کوین",
  "Gold & cash loan": "وام خرید طلا و وجه نقد",
};
const tr = (x) => (Object.hasOwn(names, x) ? names[x] : x);
import React, { useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Landmark,
  ChartNoAxesCombined,
  Settings,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  ChevronDown,
  X,
  ShoppingCart,
  Coffee,
  Car,
  BriefcaseBusiness,
  House,
  Receipt,
  Eye,
  EyeOff,
  Scale,
  Trash2,
  CalendarDays,
  Download,
  Utensils,
  HeartPulse,
} from "lucide-react";
import "./style.css";
import {
  Moves,
  Holding,
  ReturnChart,
  Board,
  Entry,
  CashChart,
  MonthSwitch,
  Detail,
  Breakdown,
  kinds,
  accounts,
} from "./experience.jsx";
import { Ledger } from "./Ledger.jsx";
import { ledger } from "./ledger.mjs";
import { ChartPie, History, HandCoins } from "lucide-react";
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
const day = 86400000,
  iso = (d) =>
    new Date(+d - new Date(d).getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10),
  today = iso(new Date()),
  ago = (n) => iso(Date.now() - n * day),
  age = (d) => Math.round((Date.parse(today) - Date.parse(d)) / day);
const M = 1e6,
  sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
  num = (n) => Math.round(n).toLocaleString("fa-IR"),
  sign = (n) => "\u2066" + (n > 0 ? "+" : "") + num(n) + "\u2069",
  short = (n) =>
    Math.abs(n) >= 1e9
      ? fa(+(n / 1e9).toFixed(1)) + " میلیارد"
      : Math.abs(n) >= M
        ? fa(+(n / M).toFixed(1)) + " میلیون"
        : Math.abs(n) >= 1000
          ? fa(+(n / 1000).toFixed(1)) + " هزار"
          : num(n);
const types = [
    "Gold",
    "Cash",
    "Stocks",
    "Crypto",
    "Property",
    "Other",
    "Currency",
  ],
  colors = [
    "#ffcc69",
    "#70edbc",
    "#a995ff",
    "#6caaff",
    "#fb8f98",
    "#b9c2c9",
    "#66d2f9",
    "#ee98cb",
  ],
  cats = {
    Groceries: ShoppingCart,
    Salary: BriefcaseBusiness,
    Dining: Utensils,
    Transport: Car,
    Housing: House,
    Health: HeartPulse,
    Coffee,
    Other: Receipt,
  };
const tabs = [
    "خانه",
    "تحلیل",
    "دارایی‌ها",
    "وام‌ها",
    "محاسبه تورم",
    "دنگ و بدهی",
  ],
  icons = [
    ArrowLeftRight,
    ChartPie,
    Wallet,
    Landmark,
    ChartNoAxesCombined,
    HandCoins,
  ];
const loan = {
  name: "وام خرید طلا و وجه نقد",
  date: ago(180),
  principal: 100 * M,
  gold: 50 * M,
  value: 76 * M,
  fees: 8 * M,
  symbol: "geram18",
  quantity: 3,
};
function seed(demo = true) {
  let tx = demo
    ? [
        "Grocery shopping|Groceries|-1850000|0",
        "Monthly salary|Salary|42000000|1",
        "Café lunch|Dining|-640000|1",
        "Taxi ride|Transport|-260000|2",
        "Apartment rent|Housing|-18000000|5",
        "Medical checkup|Health|-2100000|4",
        "Supermarket|Groceries|-3500000|14",
        "Freelance project|Freelance|12500000|3",
        "قهوه|Coffee|-185000|2",
        "خرید لباس|Shopping|-1560000|3",
        "Dinner|Dining|-2100000|22",
        "Rent|Housing|-18000000|38",
        "Monthly salary|Salary|42000000|44",
        "Rent|Housing|-18000000|70",
        "Monthly salary|Salary|42000000|76",
        "Rent|Housing|-18000000|104",
        "Monthly salary|Salary|42000000|110",
        "Rent|Housing|-18000000|135",
        "Monthly salary|Salary|42000000|141",
        "Rent|Housing|-18000000|166",
        "Monthly salary|Salary|42000000|172",
      ].map((s) => {
        let [name, type, amount, n] = s.split("|");
        return { name: tr(name), type, amount: +amount, date: ago(+n) };
      })
    : [];
  return {
    demo,
    unit: "IRT",
    rate: 30,
    tx,
    loans: demo ? [loan] : [],
    assets: demo
      ? ["Gold", "Cash", "Currency", "Crypto"].map((type, i) => ({
          type,
          id: crypto.randomUUID(),
          name: ["شمش طلا", "حساب پس‌انداز", "دلار آمریکا", "بیت‌کوین"][i],
          cost: [210, 80, 95, 50][i] * M,
          value: [300, 80, 141, 75][i] * M,
          ...(i === 0
            ? { symbol: "geram24", quantity: 9 }
            : i === 2
              ? { symbol: "price_dollar_rl", quantity: 500 }
              : i === 3
                ? { symbol: "BTCIRT", quantity: 0.005 }
                : {}),
          date: ago(365),
        }))
      : [],
  };
}
const key = "folio-v1",
  initial = JSON.parse(localStorage.getItem(key) || "null") || seed();
for (let asset of initial.assets) asset.id ??= crypto.randomUUID();
if (initial.demo)
  for (let entry of [...initial.assets, ...initial.tx, ...initial.loans])
    if (
      ![
        "Gold",
        "Cash",
        "Stocks",
        "Crypto",
        "Property",
        "Other",
        ...Object.keys(cats),
      ].includes(entry.name)
    )
      entry.name = tr(entry.name);
function balance(d) {
  let mix = types.map((t) =>
    sum(
      d.assets.filter((a) => a.type === t),
      (a) => a.value,
    ),
  );
  mix[6] += sum(d.loans, (l) => l.usdValue || 0);
  mix[0] += sum(d.loans, (l) => l.value);
  mix[1] +=
    sum(d.tx, (t) => t.amount) +
    sum(d.loans, (l) => cashLeft(l) - upfront(l) - paid(l));
  const book = ledger(d.book);
  mix[1] += book.cash;
  mix.push(book.due);
  let debt = book.owed + sum(d.loans, (l) => contract(l) - paid(l)),
    total = sum(mix, (x) => x);
  return { mix, total, debt, net: total - debt };
}
const factor = (rate, n) => (1 + rate / 100) ** (n / 365);
function series(d, days, ratio, history) {
  const start = ago(days);
  const costs = new Map(d.loans.map((l) => [l, invested(l) + charges(l)]));
  return Array.from({ length: days + 1 }, (_, i) => {
    const date = ago(days - i);
    let v = sum(d.tx, (t) => (t.date <= date ? t.amount : 0)),
      known = true;
    for (const item of [...d.assets, ...d.loans]) {
      if (item.date > date) continue;
      const loan = "principal" in item,
        initial = loan ? invested(item) : item.cost;
      const observed =
        date === today ? held(item) : close(item, date, history)?.value;
      if (observed == null) known = false;
      const value =
        observed ??
        initial +
          ((held(item) - initial) * (age(item.date) - age(date))) /
            Math.max(1, age(item.date));
      v += loan ? value - costs.get(item) : value;
    }
    const f = ratio(start, date);
    return { date, v, b: f && known ? v / f : null, known };
  });
}
function Graph({ points }) {
  let [hover, set] = state(null),
    last = points.length - 1,
    vs = points.flatMap((p) => [p.v, p.b]).filter(Number.isFinite),
    min = Math.min(...vs),
    max = Math.max(...vs),
    step = Math.max(1, 10 ** Math.floor(Math.log10((max - min || 4) / 4))),
    gap = Math.ceil((max - min || 4) / 4 / step) * step,
    low = Math.floor(min / gap) * gap,
    rows = Math.max(4, Math.ceil((max - low) / gap)),
    Y = (v) => 185 - ((v - low) / (rows * gap)) * 180,
    X = (i) => (i / last) * 700,
    path = (k) =>
      points
        .map((p, i) =>
          p[k] == null
            ? ""
            : (i && points[i - 1][k] != null ? "L" : "M") +
              X(i) +
              " " +
              Y(p[k]),
        )
        .join(" "),
    p = points[hover],
    boundary = points.findLastIndex((pt) => pt.b != null);
  return (
    <div
      className="graph"
      role="slider"
      aria-label="مرور ارزش دارایی"
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={p ? hover : last}
      aria-valuetext={
        full((p || points[last]).date) + " " + num((p || points[last]).v)
      }
      onKeyDown={(e) => {
        if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
          e.preventDefault();
          set(
            Math.max(
              0,
              Math.min(
                last,
                (hover ?? last) + (e.key === "ArrowRight" ? 1 : -1),
              ),
            ),
          );
        }
      }}
    >
      {Array.from({ length: rows + 1 }, (_, i) => (
        <div
          key={i}
          className="gridline"
          style={{ top: Y(low + i * gap) / 2 + "%" }}
        >
          <span>{short(low + i * gap)}</span>
        </div>
      ))}
      <svg
        viewBox="0 0 700 200"
        preserveAspectRatio="none"
        onPointerMove={(e) => {
          let b = e.currentTarget.getBoundingClientRect();
          set(
            Math.min(
              last,
              Math.max(0, Math.round(((e.clientX - b.left) / b.width) * last)),
            ),
          );
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          let b = e.currentTarget.getBoundingClientRect();
          set(
            Math.min(
              last,
              Math.max(0, Math.round(((e.clientX - b.left) / b.width) * last)),
            ),
          );
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") set(null);
        }}
      >
        <defs>
          <linearGradient id="fill" x2="0" y2="1">
            <stop stopColor="#54eab1" stopOpacity=".4" />
            <stop offset="1" stopColor="#54eab1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={path("v") + " L700 190 L0 190Z"} fill="url(#fill)" />
        {["b", "v"].map((k) => (
          <path
            key={k}
            d={path(k)}
            stroke={k === "v" ? "#70edbc" : "#b49bff"}
            strokeDasharray={k === "b" ? "6 6" : ""}
            vectorEffect="non-scaling-stroke"
            strokeWidth={k === "v" ? 2.6 : 2}
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </svg>
      {boundary > 0 && boundary < last && (
        <span
          className="endCpi"
          style={{ left: (boundary / last) * 100 + "%" }}
        >
          <small>پایان شاخص</small>
        </span>
      )}
      {p && (
        <div
          className="crosshair"
          style={{ left: (hover / last) * 100 + "%" }}
        />
      )}
      <i
        className="dot"
        style={{
          left: (p ? hover / last : 1) * 100 + "%",
          top: Y((p || points[last]).v) / 2 + "%",
        }}
      />
      {p && (
        <div
          className="tooltip"
          style={{
            left: "clamp(0px, " + (hover / last) * 100 + "%, 100% - 150px)",
          }}
        >
          {full(p.date)}
          <div className="green">اسمی {num(p.v)}</div>
          {p.b != null && <div className="purple">واقعی {num(p.b)}</div>}
          {!p.known && <small>برآورد ارزش اسمی</small>}
        </div>
      )}
      <div className="axis">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i}>
            {fmt(
              points[Math.round((i * last) / 5)].date,
              last > 100
                ? { month: "short", ...(last > 300 ? { year: "2-digit" } : {}) }
                : undefined,
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
function Donut({ mix, total }) {
  let all = sum(mix, (x) => Math.max(0, x)),
    offset = 0;
  return (
    <>
      <div className="ring">
        <svg viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="87"
            stroke="#303237"
            fill="none"
            strokeWidth="21"
          />
          {mix.map((v, i) => {
            if (v <= 0) return null;
            let pct = (v / all) * 100,
              o = offset;
            offset += pct;
            return (
              <circle
                key={i}
                cx="100"
                cy="100"
                r="87"
                pathLength="100"
                transform="rotate(-90 100 100)"
                stroke={colors[i]}
                strokeWidth="22"
                fill="none"
                strokeDasharray={
                  Math.max(0.05, pct - (pct === 100 ? 0 : 0.72)) + " 100"
                }
                strokeDashoffset={-o}
              >
                <title>
                  {types[i] ? tr(types[i]) : "طلب‌ها"} {num(v)}
                </title>
              </circle>
            );
          })}
        </svg>
        <small>کل دارایی‌ها</small>
        <strong>{short(total)}</strong>
      </div>
      {mix.map(
        (v, i) =>
          v !== 0 && (
            <div className="mix flex" key={i}>
              <i style={{ background: colors[i] }} />
              {types[i] ? tr(types[i]) : "طلب‌ها"}
              <small>
                {v > 0 ? fa(((v / all) * 100).toFixed(1)) + "٪" : "کسری"}
              </small>
              <b className="money">{num(v)}</b>
            </div>
          ),
      )}
      {!all && <p>برای نمایش ترکیب سبد، یک دارایی ثبت کنید.</p>}
    </>
  );
}
function Published({ cpi }) {
  const keys = Object.keys(cpi.values).sort();
  const [start, choose] = state(keys.at(-5) || keys[0]),
    [stop, until] = state(""),
    [amount, change] = state(100000000);
  const end = stop || cpi.last,
    f = cpi.values[end] / cpi.values[start];
  const title = (k) =>
    [
      "فروردین",
      "اردیبهشت",
      "خرداد",
      "تیر",
      "مرداد",
      "شهریور",
      "مهر",
      "آبان",
      "آذر",
      "دی",
      "بهمن",
      "اسفند",
    ][Number(k.slice(5)) - 1] +
    " " +
    fa(k.slice(0, 4));
  const options = (a) =>
    a.map((k) => (
      <option key={k} value={k}>
        {title(k)}
      </option>
    ));
  const pct = (n) => fa(+(n * 100).toFixed(2)) + "٪";
  return (
    <details className="published">
      <summary>شاخص‌های منتشرشده و تغییر قدرت خرید</summary>
      <p>
        شاخص کل خانوارهای کشور · مرکز آمار ایران از طریق{" "}
        <a
          href="https://www.ecoamarak.ir/macro"
          target="_blank"
          rel="noreferrer"
        >
          آمارک
        </a>{" "}
        · پایه {cpi.base}
      </p>
      <div className="fields">
        <label>
          ماه شروع
          <select value={start} onChange={(e) => choose(e.target.value)}>
            {options(keys.filter((k) => k <= end))}
          </select>
        </label>
        <label>
          ماه پایان
          <select value={stop} onChange={(e) => until(e.target.value)}>
            <option value="">آخرین گزارش</option>
            {options(keys.filter((k) => k >= start))}
          </select>
        </label>
      </div>
      <Amount label="مبلغ نقدی به تومان" value={amount} change={change} />
      <div className="flex">
        <h2>تورم دوره</h2>
        <b dir="ltr">{pct(f - 1)}</b>
      </div>
      <p>
        شاخص {title(start)} برابر {fa(cpi.values[start])} و شاخص {title(end)}{" "}
        برابر {fa(cpi.values[end])} است.
      </p>
      {amount > 0 && (
        <>
          <div className="stat flex">
            <small>مبلغ لازم برای حفظ قدرت خرید</small>
            <b>{num(amount * f)}</b>
          </div>
          <div className="stat flex">
            <small>ارزش پول نقد به قیمت ماه شروع</small>
            <b>{num(amount / f)}</b>
          </div>
          <div className="stat flex">
            <small>تغییر قدرت خرید وجه نقد</small>
            <b dir="ltr" className={f > 1 ? "red" : "green"}>
              {pct(1 / f - 1)}
            </b>
          </div>
        </>
      )}
    </details>
  );
}
function App() {
  const [date, set] = state(today),
    [detail, inspect] = state(null),
    [history, view] = state(false),
    [toast, notify] = state("");
  const toastTimer = React.useRef();
  function message(t) {
    notify(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => notify(""), 2300);
  }

  const confirmation = React.useRef(null),
    drag = React.useRef(null);

  let market = useMarket();
  let [goldInput, setGold] = state({
    symbol: "geram18",
    quantity: 3,
    date: ago(180),
    cost: 50 * M,
    value: 76 * M,
    rate: 30,
  });
  let [records, update] = state(initial),
    [page, go] = state(0),
    [shared, focusBook] = state(null),
    [days, range] = state(180),
    [modal, open] = state(null),
    [q, search] = state(""),
    [hide, mask] = state(false),
    [labInput, model] = state({
      ...example(today),
      rate: records.rate,
    });
  let d = {
      ...records,
      assets: records.assets.map(market.mark),
      loans: records.loans.map((l) => markLoan(l, market)),
    },
    gold = market.mark(goldInput),
    lab = markLoan(labInput, market);
  const bank = accounts(d, today);
  const { cpi } = market;
  const end = d.manualCpi ? today : lastDay(cpi.last);
  const pct = (n) => fa(+(100 * n).toFixed(2)) + "٪";
  const label = (date) =>
    fmt(date, { month: "long" }) + " " + fa(month(date).slice(0, 4));
  function ratio(start, stop = end, rate = d.rate) {
    if (d.manualCpi) return factor(rate, age(start) - age(stop));
    if (stop > end || start > stop) return null;
    return indexRatio(cpi, start, stop);
  }
  function observed(item, rate = d.rate) {
    let f = ratio(item.date, end, rate);
    let at = d.manualCpi
      ? { value: held(item), date: today, source: "scenario" }
      : close(item, end, market.history);
    if (!f || !at) return null;
    return { ...at, f };
  }
  function basis(item, at) {
    if (!at)
      return (
        <p className="amber">
          {item.date > end
            ? "شاخص ماه خرید هنوز منتشر نشده است."
            : !ratio(item.date)
              ? "شاخص ماه خرید در دسترس نیست."
              : "ارزش پایان " +
                fa(cpi.label) +
                " موجود نیست. آن را در فرم وارد کنید."}
        </p>
      );
    return (
      <div className="basis">
        <small>
          {d.manualCpi
            ? "سناریوی فرضی تا امروز"
            : label(item.date) +
              " تا " +
              label(end) +
              " · تورم دوره " +
              pct(at.f - 1)}
        </small>
        {!d.manualCpi && (
          <small>
            شاخص {fa(cpi.values[month(item.date)])} ← {fa(cpi.values[cpi.last])}{" "}
            ·{" "}
            {at.source === "combined"
              ? [
                  at.metal.date &&
                    "طلا " + full(at.metal.date) + " · " + num(at.metal.value),
                  "دلار " +
                    full(at.dollars.date) +
                    " · " +
                    num(at.dollars.value),
                ]
                  .filter(Boolean)
                  .join(" / ")
              : at.source === "cash"
                ? "موجودی ثابت"
                : at.source === "manual"
                  ? "ارزش ثبت‌شده"
                  : full(at.date) +
                    " · " +
                    num(at.price) +
                    " تومان برای هر واحد"}
          </small>
        )}
      </div>
    );
  }
  function realStats(t, rate = d.rate) {
    const at = observed(t, rate);
    if (!at) return basis(t, at);
    let result = returns(t.cost, at.value, at.f);
    return (
      <>
        {basis(t, at)}
        {stat("ارزش در پایان دوره", at.value)}
        {stat("ارزش به قدرت خرید ماه خرید", result.adjusted)}
        {stat("سود یا زیان واقعی", result.real, true)}
        {result.percent !== null && (
          <div className="stat flex">
            <small>بازده واقعی</small>
            <b
              dir="ltr"
              className={"money " + (result.real >= 0 ? "green" : "red")}
            >
              {pct(result.percent / 100)}
            </b>
          </div>
        )}
      </>
    );
  }
  let benchmark = d.manualCpi
    ? "تورم فرضی " + fa(d.rate) + "٪"
    : "شاخص مرکز آمار تا " + fa(cpi.label);

  const book = ledger(d.book),
    wealth = { ...d, tx: [...d.tx, ...book.changes] };
  let { mix, total, net, debt } = balance(d),
    points = series(wealth, days, ratio, market.history),
    gain = net - points[0].v,
    period = portfolio(
      wealth,
      ago(days),
      end,
      market.history,
      ratio,
      d.manualCpi,
    ),
    tx = [...d.tx, ...book.expenses].sort((a, b) =>
      b.date.localeCompare(a.date),
    ),
    recent = tx.filter((t) => age(t.date) < days),
    repayments = d.loans
      .flatMap((l) => (l.payments || []).map((p) => ({ ...p, name: l.name })))
      .sort((a, b) => b.date.localeCompare(a.date)),
    outflow = sum(repayments, (p) => (age(p.date) < days ? p.amount : 0)),
    income = sum(recent, (t) => Math.max(0, t.amount)),
    expense = income - sum(recent, (t) => t.amount),
    unit = "تومان";
  const [error, warn] = state("");
  React.useEffect(() => {
    warn("");
    document.body.style.overflow = modal || detail ? "hidden" : "";
  }, [modal, detail]);
  function save(next) {
    next = { ...next, unit: "IRT" };
    localStorage.setItem(key, JSON.stringify(next));
    update(next);
    open(null);
  }
  function quick(type = "Groceries", account = "wallet") {
    open({
      k: "tx",
      index: -1,
      income: ["Salary", "Freelance", "Extra", "Yield"].includes(type),
      a: {
        type,
        name: "",
        amount: "",
        account,
        date: month(date) === month(today) ? today : lastDay(month(date)),
      },
    });
  }
  function transfer(from, to) {
    inspect(null);
    open({
      k: "transfers",
      index: -1,
      a: {
        from,
        to,
        amount: "",
        date: month(date) === month(today) ? today : lastDay(month(date)),
      },
    });
  }
  function addCash() {
    open({
      k: "assets",
      index: -1,
      a: {
        id: crypto.randomUUID(),
        type: "Cash",
        date: today,
        name: "",
        cost: "",
        value: "",
      },
    });
  }
  function nav(i, showHistory = false) {
    focusBook(null);
    notify("");
    view(showHistory);
    inspect(null);
    go(i);
    search("");
    window.scrollTo(0, 0);
  }
  function edit(k, a) {
    inspect(null);
    if (k === "tx" && a?.shared) {
      nav(5);
      focusBook(a.shared);
      return;
    }
    if (k === "tx" && !a) return quick();
    open({
      k,
      index: d[k].indexOf(a),
      a:
        a ||
        {
          tx: { name: "", date: today, type: "Groceries", amount: "" },
          assets: {
            id: crypto.randomUUID(),
            name: "",
            date: today,
            type: "Gold",
            cost: "",
            value: "",
          },
          loans: {
            name: "",
            date: today,
            principal: "",
            gold: 0,
            value: 0,
            fees: 0,
          },
        }[k],
      income: a?.amount > 0,
    });
  }
  let action = page === 2 ? "assets" : page === 3 ? "loans" : "tx",
    title = {
      transfers: "انتقال",
      tx: "تراکنش",
      assets: "دارایی",
      loans: "وام",
    },
    k = modal?.k,
    a = markLoan(modal?.a, market);
  function commit(remove = false) {
    let list = (d[k] || []).slice(),
      item =
        k === "tx"
          ? {
              ...a,
              name: a.name.trim() || tr(a.type),
              amount: Math.abs(a.amount) * (modal.income ? 1 : -1),
            }
          : a;
    if (
      k === "assets" &&
      (remove || a.type !== "Cash") &&
      d.transfers?.some((t) => t.from === a.id || t.to === a.id)
    ) {
      warn("ابتدا انتقال‌های این حساب را ویرایش یا حذف کنید.");
      return;
    }
    if (remove) list.splice(modal.index, 1);
    else if (modal.index < 0) list.unshift(item);
    else list[modal.index] = item;
    let next = { ...d, [k]: list };
    if (k === "tx") {
      set(a.date);
      message(
        remove
          ? "تراکنش حذف شد"
          : modal.index >= 0
            ? "تراکنش ویرایش شد"
            : modal.income
              ? "درآمد ثبت شد"
              : "هزینه ثبت شد",
      );
    }
    if (k === "transfers") message(remove ? "انتقال حذف شد" : "انتقال ثبت شد");
    save(next);
  }
  const field = (key, label, kind = "number", options) => {
    let obj = options || a,
      change = (v) =>
        options === gold
          ? setGold({ ...gold, [key]: v })
          : options
            ? model({
                ...lab,
                [key]: v,
                ...(key === "date" &&
                lab.term &&
                lab.firstDue === shiftMonth(lab.date, 1)
                  ? { firstDue: shiftMonth(v, 1) }
                  : {}),
              })
            : open({
                ...modal,
                a:
                  key === "type" && k === "assets"
                    ? {
                        ...a,
                        type: v,
                        asOf: undefined,
                        closing: undefined,
                        symbol: undefined,
                        quantity: undefined,
                        value: "",
                      }
                    : {
                        ...a,
                        [key]: v,
                        ...(key === "date" &&
                        a.term &&
                        !a.payments?.length &&
                        a.firstDue === shiftMonth(a.date, 1)
                          ? { firstDue: shiftMonth(v, 1) }
                          : {}),
                      },
              });
    if (key === "value" && kind === "number") {
      const changeItem = (next) =>
        options === gold
          ? setGold(next)
          : options
            ? model(next)
            : open({ ...modal, a: next });
      return (
        <React.Fragment key="pricing">
          <Binding
            key="bind"
            item={obj}
            type={obj.type || "Gold"}
            market={market}
            onChange={(next) => {
              if (next.symbol !== obj.symbol) {
                delete next.asOf;
                delete next.closing;
              }
              return options === gold
                ? setGold(next)
                : options
                  ? model(next)
                  : open({ ...modal, a: next });
            }}
            manual={<Amount label={label} value={obj.value} change={change} />}
          />
          {!d.manualCpi &&
            obj.date <= end &&
            obj.type !== "Cash" &&
            (!obj.symbol ||
              (!market.history[obj.symbol]?.[end] &&
                close({ ...obj, asOf: null }, end, market.history) ==
                  null)) && (
              <Amount
                label={"ارزش پایان " + fa(cpi.label) + " (اختیاری)"}
                value={obj.asOf === end ? (obj.closing ?? "") : ""}
                change={(closing) =>
                  changeItem({
                    ...obj,
                    asOf: end,
                    closing: closing === "" ? undefined : closing,
                  })
                }
              />
            )}
        </React.Fragment>
      );
    }
    if (kind === "date")
      return (
        <PersianDate
          key={key}
          label={label}
          value={obj[key]}
          change={change}
          today={today}
        />
      );
    if (kind === "number")
      return (
        <Amount
          key={key}
          label={label}
          value={key === "amount" && obj[key] ? Math.abs(obj[key]) : obj[key]}
          rate={key === "rate"}
          change={change}
        />
      );
    return (
      <label key={key}>
        {label}
        {Array.isArray(kind) ? (
          <select value={obj[key]} onChange={(e) => change(e.target.value)}>
            {kind.map((x) => (
              <option value={x} key={x}>
                {tr(x)}
              </option>
            ))}
          </select>
        ) : (
          <input
            required
            value={obj[key]}
            onChange={(e) => change(e.target.value)}
          />
        )}
      </label>
    );
  };
  function loanFields(opt) {
    const item = opt || a,
      change = opt ? model : (next) => open({ ...modal, a: next });
    return (
      <>
        {field("date", "تاریخ دریافت وام", "date", opt)}
        {field("principal", "اصل وام", "number", opt)}
        <Split {...{ item, change, market, today }} />
        {field("gold", "مبلغ خرید طلا", "number", opt)}
        {field("value", "ارزش امروز طلا", "number", opt)}
        {!priced(item) && field("fees", "سود و کارمزد وام", "number", opt)}
      </>
    );
  }
  const stat = (label, n, signed = false) => (
    <div className="stat flex" key={label}>
      <small>{label}</small>
      <b className={"money " + (signed ? (n >= 0 ? "green" : "red") : "")}>
        {signed ? sign(n) : num(n)}
      </b>
    </div>
  );
  function results(l, r) {
    if (
      !l.date ||
      l.date > today ||
      l.principal <= 0 ||
      (l.symbol && !(l.quantity > 0)) ||
      invested(l) > l.principal ||
      [r, l.gold, l.value, l.fees].includes("") ||
      r < -99 ||
      r > 1000 ||
      [l.gold, l.value, l.fees].some((x) => x < 0) ||
      (!l.gold && l.value)
    )
      return (
        <p>
          تاریخ، نرخ تورم و مبلغ خرید طلا را بررسی کنید. هزینهٔ خرید طلا نباید
          بیشتر از مبلغ وام باشد. برای طلای موجود، مبلغ خرید را هم وارد کنید.
        </p>
      );
    if (l.term !== undefined || l.usdCost || l.upfront) {
      const error = validate(l, today);
      if (error) return null;
      return (
        <>
          <Tag item={l} market={market} />
          <LoanQuote l={l} market={market} />
          <Performance
            loan={l}
            today={today}
            end={end}
            at={observed(l, r)}
            ratio={(a, b) => ratio(a, b, r)}
            basis={basis}
            manual={d.manualCpi}
          />
        </>
      );
    }
    const at = observed(l, r),
      live = loanResult(l, l.value, 1);
    const s = at && loanResult(l, at.value, at.f);
    return (
      <>
        <Tag item={l} market={market} />
        {stat("وجه نقد باقی‌مانده", live.cash)}
        {stat("ارزش امروز نقد و طلا", live.cash + l.value)}
        {stat("بدهی با سود و کارمزد", live.debt)}
        {stat("سود اسمی امروز", live.nominal, true)}
        <hr />
        {basis(l, at)}
        {s && (
          <>
            {stat("ارزش طلا در پایان دوره", at.value)}
            {stat("سود اسمی پایان دوره", s.nominal, true)}
            <p>
              به قدرت خرید ماه دریافت وام، با فرض تسویه در پایان دوره و هزینهٔ
              ثبت‌شده
            </p>
            {stat("تغییر قدرت خرید نقد", s.cashReal, true)}
            {stat("سود واقعی طلا", s.goldReal, true)}
            {stat("سود واقعی نقد و طلا", s.assetReal, true)}
            {stat("اثر واقعی بدهی با هزینه‌ها", s.debtReal, true)}
            {stat("سود واقعی پس از تسویه", s.real, true)}
          </>
        )}
      </>
    );
  }
  function list(items) {
    return items.length ? (
      items.map((t, i) => {
        let Icon = cats[t.type] || Receipt;
        return (
          <button key={i} className="row flex" onClick={() => edit("tx", t)}>
            <em className={"c" + Object.keys(cats).indexOf(t.type)}>
              <Icon />
            </em>
            <div>
              {t.name}
              <small>
                {tr(t.type)}
                <span> · {full(t.date)}</span>
              </small>
            </div>
            <small>{full(t.date)}</small>
            <b className={"money " + (t.amount > 0 ? "green" : "")}>
              {sign(t.amount)}
            </b>
          </button>
        );
      })
    ) : (
      <p>تراکنشی پیدا نشد.</p>
    );
  }
  let link = (label, i) => (
    <button className="link" onClick={() => nav(i, i === 1)}>
      {label}
      <ChevronRight size={16} />
    </button>
  );
  return (
    <div
      className={"shell " + (hide ? "hidden " : "") + "page" + page}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
          open(null);
          inspect(null);
        }
      }}
    >
      <header>
        <div className="wrap flex">
          <button className="brand" onClick={() => nav(0)}>
            <img src="./logo.svg" />
            فولیو
          </button>
          <nav>
            {tabs.map((t, i) => {
              let Icon = icons[i];
              return (
                <button
                  aria-current={page === i ? "page" : undefined}
                  className={page === i ? "active" : ""}
                  key={t}
                  onClick={() => nav(i)}
                >
                  <Icon />
                  {t}
                </button>
              );
            })}
          </nav>
          <button
            aria-label="تنظیمات"
            className="settings"
            onClick={() => open({ k: "settings", a: d })}
          >
            <Settings />
          </button>
          <button className="today" onClick={() => nav(0)}>
            {full(today)}
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="bar flex">
          {page === 0 ? (
            <MonthSwitch {...{ date, set, today }} />
          ) : (
            <h1>{tabs[page]}</h1>
          )}
          {page === 0 && (
            <button
              className="historyButton"
              aria-label="سوابق تراکنش‌ها"
              onClick={() => nav(1, true)}
            >
              <History />
            </button>
          )}
          {page < 4 && (
            <button
              className="primary"
              aria-label={"ثبت " + title[action]}
              onClick={() => edit(action)}
            >
              <Plus />
              <span>ثبت {title[action]}</span>
            </button>
          )}
        </div>
        {page === 5 && (
          <Ledger
            entries={d.book}
            today={today}
            save={(book) => save({ ...records, book })}
            start={shared}
            clear={() => focusBook(null)}
          />
        )}
        {(page === 2 || page === 4) && <Ticker market={market} />}
        {d.unit !== "IRT" && (
          <p role="alert">
            واحد پول قبلی متفاوت بود. مبالغ قبلی بدون تبدیل به تومان نمایش داده
            می‌شوند. پیش از ثبت تغییرات، آن‌ها را بررسی کنید.
          </p>
        )}
        {page === 1 && (
          <div className="modebar reports">
            <button
              className={!history ? "chosen" : ""}
              onClick={() => view(false)}
            >
              گزارش‌ها
            </button>
            <button
              className={history ? "chosen" : ""}
              onClick={() => view(true)}
            >
              تراکنش‌ها
            </button>
          </div>
        )}
        {(page === 0 || (page === 1 && !history)) && (
          <div className="overview">
            {page === 0 ? (
              <Board
                {...{
                  transfer,
                  d,
                  tx,
                  today,
                  date,
                  quick,
                  inspect,
                  nav,
                  addCash,
                  hide,
                  mask,
                }}
                accounts={bank}
              />
            ) : (
              <Breakdown
                {...{ d, tx, today, date, set, inspect, save }}
                key={date}
              />
            )}
            <div className="viz">
              <section className="hero">
                <div className="flex">
                  <h2>خالص دارایی</h2>
                  {page !== 0 && (
                    <button
                      aria-label="نمایش یا پنهان کردن مبالغ"
                      onClick={() => mask(!hide)}
                    >
                      {hide ? <EyeOff /> : <Eye />}
                    </button>
                  )}
                </div>
                <div className="balance money">
                  {num(net)} <small>{unit}</small>
                </div>
                <div className="change flex">
                  <b className={"money " + (gain >= 0 ? "green" : "red")}>
                    {gain >= 0 ? "↗" : "↘"} {sign(gain)}{" "}
                    {points[0].v > 0
                      ? " (" +
                        fa(((gain / points[0].v) * 100).toFixed(1)) +
                        "٪)"
                      : ""}
                  </b>
                  <small>در {fa(days)} روز</small>
                </div>
                <div className="segments">
                  {[7, 30, 90, 180, 365].map((x, i) => (
                    <button
                      aria-pressed={days === x}
                      key={x}
                      className={x === days ? "chosen" : ""}
                      onClick={() => range(x)}
                    >
                      {["هفته", "ماه", "۳ ماه", "۶ ماه", "سال"][i]}
                    </button>
                  ))}
                </div>
                <div className="legend flex">
                  <i />
                  خالص دارایی
                  {points.some((p) => p.b != null) && (
                    <>
                      <i />
                      قدرت خرید ابتدای دوره
                    </>
                  )}
                </div>
                <Graph key={days} points={points} />
                {points.some((p) => !p.known) && (
                  <small className="chartnote">
                    بخشی از تاریخچهٔ اسمی برآوردی است.
                  </small>
                )}
              </section>
              <CashChart {...{ tx, today, date, set, nav }} />
              {page === 1 && (
                <div className="cashSummary">
                  <span>جریان خالص {fa(days)} روز اخیر</span>
                  <b className="money">
                    {sign(income - expense - outflow)} تومان
                  </b>
                </div>
              )}
              {page === 1 && outflow > 0 && (
                <small className="paynote">
                  پس از کسر {num(outflow)} تومان اقساط این دوره
                </small>
              )}
            </div>
            <section>
              <div className="flex">
                <h2>تراکنش‌های اخیر</h2>
                {link("مشاهده همه", 1)}
              </div>
              {list(tx.slice(0, 5))}
            </section>
            <div>
              <section className="impact">
                <div className="flex">
                  <h2>تأثیر تورم</h2>
                  <Scale />
                </div>
                {period ? (
                  <>
                    <strong
                      className={
                        "money " + (period.real >= 0 ? "green" : "red")
                      }
                    >
                      {sign(period.real)} {unit}
                    </strong>
                    <p>
                      {period.missing.length
                        ? "سود واقعی بخش قابل محاسبه"
                        : "سود واقعی پس از حذف واریز و برداشت"}{" "}
                      به قدرت خرید {label(ago(days))} · تا {full(end)}
                      {d.manualCpi ? " (فرضی)" : ""}
                    </p>
                    {stat("سود اسمی دوره", period.nominal, true)}
                    {stat(
                      "تغییر سود پس از تعدیل",
                      period.real - period.nominal,
                      true,
                    )}
                    {stat("اثر تورم بر مانده تراکنش‌ها", period.cashReal, true)}
                    {period.missing.length > 0 && (
                      <p className="amber">
                        به دلیل نبود قیمت ابتدا یا پایان دوره محاسبه نشد ·{" "}
                        {period.missing.join("، ")}
                      </p>
                    )}
                  </>
                ) : (
                  <p>
                    برای این بازه شاخص یا قیمت کافی در دسترس نیست. آخرین شاخص
                    مربوط به {fa(cpi.label)} است.
                  </p>
                )}
                {link("محاسبه اثر تورم", 4)}
              </section>
              <section className="impact">
                <div className="flex">
                  <h2>مانده بدهی</h2>
                  {link("وام‌ها", 3)}
                </div>
                <strong className="money">
                  {num(debt)} {unit}
                </strong>
                {!!(book.owed || book.due) && (
                  <div className="flex">
                    {link("دنگ و بدهی", 5)}
                    <span className="money">
                      {num(book.owed)} تومان بدهی شخصی
                    </span>
                  </div>
                )}
                {repayments.length > 0 &&
                  stat("پرداخت اقساط در این بازه", outflow)}
              </section>
            </div>
          </div>
        )}
        {page === 0 && <Ticker market={market} />}
        {page === 1 && history && (
          <section>
            <input
              placeholder="جست‌وجوی نام یا دسته‌بندی"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <Moves d={d} accounts={bank} edit={edit} />
            {repayments.length > 0 && (
              <details className="payments">
                <summary>پرداخت‌های وام · {fa(repayments.length)} مورد</summary>
                {repayments
                  .filter((p) => p.name.includes(q) || "قسط".includes(q))
                  .map((p, i) => (
                    <div className="payrow" key={i}>
                      <div className="flex">
                        <b>{p.name}</b>
                        <b className="money">{num(p.amount)} تومان</b>
                      </div>
                      <small>
                        {full(p.date)} ·{" "}
                        {p.source === "reserve" ? "ذخیرهٔ وام" : "پول شخصی"}
                      </small>
                    </div>
                  ))}
                {link("مدیریت پرداخت‌ها", 3)}
              </details>
            )}
            <p>مبالغ به {unit} است. برای ویرایش، تراکنش را انتخاب کنید.</p>
            {list(
              tx.filter((t) =>
                (t.name + tr(t.type)).toLowerCase().includes(q.toLowerCase()),
              ),
            )}
          </section>
        )}
        {page === 2 && (
          <div className="dashboard">
            <section>
              <h2>دارایی‌های من</h2>
              <p>ارزش امروز و سود یا زیان اسمی به تومان</p>
              {d.assets.length === 0 && (
                <button className="secondary" onClick={() => edit("assets")}>
                  اولین دارایی را ثبت کنید
                </button>
              )}
              {d.assets.map((t) => (
                <Holding
                  key={t.id}
                  t={t}
                  market={market}
                  edit={() => edit("assets", t)}
                  kind={tr(t.type)}
                >
                  <Tag item={t} market={market} />
                  {stat("بهای خرید", t.cost)}
                  {realStats(t)}
                </Holding>
              ))}
              {stat(
                "مانده نقدی تراکنش‌ها و تسویه‌ها",
                sum(d.tx, (t) => t.amount) +
                  book.cash -
                  sum(d.loans, (l) => paid(l, today, "personal") + upfront(l)),
                true,
              )}
              {stat(
                "دارایی حاصل از وام",
                sum(
                  d.loans,
                  (l) => held(l) + cashLeft(l) - paid(l, today, "reserve"),
                ),
              )}
            </section>
            <section className="allocation">
              <h2>ترکیب دارایی‌ها</h2>
              <Donut mix={mix} total={total} />
            </section>
          </div>
        )}
        {page === 3 && (
          <>
            <button
              className="sampleLoan secondary"
              onClick={() => {
                model({ ...example(today), rate: d.rate });
                nav(4);
              }}
            >
              بررسی نمونهٔ ۵۰ میلیون تومانی · دلار و طلا
            </button>
            {d.loans.length === 0 && (
              <section>
                <h2>هنوز وامی ثبت نشده است</h2>
                <button className="secondary" onClick={() => edit("loans")}>
                  ثبت اولین وام
                </button>
              </section>
            )}
            <div className="cards">
              {d.loans.map((l, i) => (
                <section key={i}>
                  <div className="flex">
                    <h2>{l.name}</h2>
                    <button className="link" onClick={() => edit("loans", l)}>
                      ویرایش
                    </button>
                  </div>
                  <p>
                    {full(l.date)} · {num(l.principal)} تومان وام
                  </p>
                  <ReturnChart
                    l={l}
                    end={end}
                    manual={d.manualCpi}
                    real={
                      observed(l)
                        ? settlement(l, observed(l).value, end, ratio).real
                        : null
                    }
                  />
                  {stat("مانده تعهد قراردادی", contract(l) - paid(l))}
                  <RateTable l={l} today={today} compact />
                  {l.term && (
                    <Payments
                      key={l.name + i}
                      loan={l}
                      ratio={ratio}
                      today={today}
                      manual={d.manualCpi}
                      onSave={(next) => {
                        const loans = d.loans.slice();
                        loans[i] = next;
                        save({ ...d, loans });
                        model({ ...next, rate: d.rate });
                      }}
                    />
                  )}
                  <details className="loanMath">
                    <summary>
                      جزئیات محاسبه <ChevronDown />
                    </summary>
                    {results(l, d.rate)}
                  </details>
                  <button
                    className="secondary"
                    onClick={() => {
                      model({ ...l, rate: d.rate });
                      nav(4);
                    }}
                  >
                    بررسی اثر تورم
                  </button>
                </section>
              ))}
            </div>
          </>
        )}
        {page === 4 && <Published cpi={cpi} />}
        {page === 4 && (
          <div className="dashboard">
            <section>
              <h2>محاسبه وام · {unit}</h2>
              <p>
                سهم دلار، طلا و پول نقد و هزینهٔ وام را بدون تغییر حساب‌ها بررسی
                کنید.
              </p>
              <button
                className="secondary sampleLoan"
                onClick={() => model({ ...example(today), rate: d.rate })}
              >
                نمونهٔ ۵۰ میلیون · دلار و طلا
              </button>
              <button
                className="secondary"
                onClick={() =>
                  model({
                    name: "وام امروز",
                    principal: 50000000,
                    gold: 0,
                    value: 0,
                    fees: 0,
                    term: 12,
                    firstDue: shiftMonth(today, 1),
                    date: today,
                    method: "annuity",
                    apr: 23,
                    rate: d.rate,
                    payments: [],
                  })
                }
              >
                نمونهٔ وام امروز · ۱۲ ماهه
              </button>
              {lab.illustration && (
                <p className="amber">
                  مثال فرضی با قیمت پایانی ۷ دی ۱۴۰۴ و پرداخت‌های سر موعد. تغییر
                  شرایط، سوابق پرداخت را خودکار عوض نمی‌کند.
                </p>
              )}
              <div className="fields">
                {loanFields(lab)}
                {d.manualCpi && field("rate", "تورم سالانه (٪)", "number", lab)}
              </div>
              <Terms loan={lab} change={model} today={today} />
              {priced(lab) && !validate({ ...lab, payments: [] }, today) && (
                <button
                  className="secondary"
                  onClick={() =>
                    model({
                      ...lab,
                      payments: plan(lab)
                        .filter((r) => r.due <= today)
                        .map((r) => ({
                          date: r.due,
                          amount: r.amount,
                          source: "personal",
                        })),
                    })
                  }
                >
                  بازسازی پرداخت‌های آزمایشی در سررسید تا امروز
                </button>
              )}
              {lab.term && validate(lab, today) && (
                <p className="amber">{validate(lab, today)}</p>
              )}
              {lab.term && (
                <p>
                  تغییر پرداخت‌ها در این بخش آزمایشی است و سوابق وام را تغییر
                  نمی‌دهد.
                </p>
              )}
              <button
                className="secondary"
                onClick={() => model({ ...loan, rate: 30 })}
              >
                مثال وام ۱۰۰ میلیون تومانی
              </button>
              <button
                className="secondary"
                onClick={() =>
                  model({
                    ...loan,
                    term: 12,
                    firstDue: shiftMonth(loan.date, 1),
                    rate: d.rate,
                    payments: [1, 2, 3].map((n) => ({
                      date: shiftMonth(loan.date, n),
                      source: "personal",
                      amount: 9000000,
                    })),
                  })
                }
              >
                مثال ۱۲ قسط با ۳ پرداخت
              </button>
              {lab.term && !validate(lab, today) && (
                <Payments
                  key={lab.name + lab.date}
                  loan={lab}
                  ratio={(a, b) => ratio(a, b, lab.rate)}
                  today={today}
                  manual={d.manualCpi}
                  onSave={model}
                />
              )}
            </section>
            <section>
              <h2>نتیجه محاسبه · {unit}</h2>
              {results(lab, lab.rate)}
              <p>
                ارزش سرمایه، پرداخت‌های شخصی و ماندهٔ قرارداد به قدرت خرید ماه
                دریافت وام تبدیل می‌شوند. اقساط پرداخت‌شده از ذخیرهٔ وام، موجودی
                نقدی را کاهش می‌دهند.
              </p>
            </section>
            <section>
              <h2>خرید طلا · {unit}</h2>
              <p>بازده خرید طلا با پول شخصی را با تورم مقایسه کنید.</p>
              <div className="fields">
                {field("date", "تاریخ خرید", "date", gold)}
                {field("cost", "مبلغ خرید", "number", gold)}
                {field("value", "ارزش امروز", "number", gold)}
                {d.manualCpi &&
                  field("rate", "تورم سالانه (٪)", "number", gold)}
              </div>
              {gold.date &&
              gold.date <= today &&
              gold.cost > 0 &&
              (!gold.symbol || gold.quantity > 0) &&
              gold.value !== "" &&
              gold.value >= 0 &&
              gold.rate !== "" &&
              gold.rate >= -99 &&
              gold.rate <= 1000 ? (
                <>
                  {stat("سود اسمی امروز", gold.value - gold.cost, true)}
                  {realStats(gold, gold.rate)}
                </>
              ) : (
                <p>
                  تاریخ خرید، مبلغ خرید، ارزش امروز و نرخ تورم را بررسی کنید.
                </p>
              )}
            </section>
            <section>
              <h2>سرمایه‌گذاری‌های شما · {benchmark}</h2>
              {d.assets.map((t, i) => (
                <div key={i}>
                  <b>{t.name}</b>
                  {realStats(t)}
                </div>
              ))}
              {link("مدیریت دارایی‌ها", 2)}
            </section>
          </div>
        )}
        <footer>
          {d.demo ? "سبد نمونه" : "سبد شخصی"} · تومان · {benchmark}{" "}
          <button onClick={() => open({ k: "settings", a: d })}>
            تنظیمات و روش محاسبه
          </button>
        </footer>
      </main>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {detail && (
        <Detail
          {...{ transfer, d, tx, date, set, today, quick, list, edit }}
          info={detail}
          accounts={bank}
          close={() => inspect(null)}
        />
      )}
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open(null);
          }}
        >
          <form
            className={k === "tx" || k === "transfers" ? "txSheet" : ""}
            role="dialog"
            noValidate
            onTouchStart={(e) => {
              drag.current =
                e.currentTarget.scrollTop === 0 &&
                e.touches[0].clientY -
                  e.currentTarget.getBoundingClientRect().top <
                  69 &&
                !document.querySelector("dialog[open]")
                  ? e.touches[0].clientY
                  : null;
            }}
            onTouchEnd={(e) => {
              if (
                drag.current !== null &&
                e.changedTouches[0].clientY - drag.current > 95
              )
                open(null);
              drag.current = null;
            }}
            aria-modal="true"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                a.symbol &&
                (!(a.quantity > 0) ||
                  !Number.isFinite(a.value) ||
                  a.value < 1 ||
                  a.value > 1e15 ||
                  !Number.isFinite(a.quantity))
              )
                return warn("مقدار معتبر و مثبت وارد کنید.");
              if (k === "loans" && validate(a, today))
                return warn(validate(a, today));
              if (k === "transfers") {
                if (
                  a.from === a.to ||
                  !bank.some((x) => x.id === a.from) ||
                  !bank.some((x) => x.id === a.to)
                )
                  return warn("دو حساب متفاوت انتخاب کنید.");
                const prev = d.transfers?.[modal.index];
                const available =
                  bank.find((x) => x.id === a.from).value +
                  (prev?.from === a.from ? prev.amount : 0) -
                  (prev?.to === a.from ? prev.amount : 0);
                if (a.amount > available)
                  return warn("موجودی حساب مبدأ کافی نیست.");
              }
              if (
                k !== "settings" &&
                k !== "tx" &&
                k !== "transfers" &&
                !a.name.trim()
              )
                return warn("نام را وارد کنید.");
              if (
                k === "settings" &&
                (a.rate === "" || a.rate < -99 || a.rate > 1000)
              )
                return warn("نرخ تورم باید بین منفی ۹۹ و ۱۰۰۰ درصد باشد.");
              if (
                k !== "settings" &&
                (Object.entries(a)
                  .filter(([key]) => k !== "tx" || key !== "name")
                  .some(
                    ([key, x]) =>
                      x === "" || (typeof x === "number" && Math.abs(x) > 1e15),
                  ) ||
                  a.amount === 0 ||
                  a.principal === 0 ||
                  invested(a) > a.principal ||
                  (!a.gold && a.value && k === "loans"))
              )
                return warn(
                  "مبالغ را بررسی کنید و همهٔ فیلدها را پر کنید. مبلغ تراکنش یا وام باید مثبت باشد.",
                );
              k === "settings" ? save(a) : commit();
            }}
          >
            {k === "tx" || k === "transfers" ? (
              <Entry
                {...{ modal, open, today, error }}
                accounts={bank}
                remove={() => confirmation.current.showModal()}
              />
            ) : (
              <>
                <div className="flex">
                  <h2>
                    {k === "settings"
                      ? "تنظیمات"
                      : (modal.index < 0 ? "ثبت " : "ویرایش ") + title[k]}
                  </h2>
                  <button
                    type="button"
                    aria-label="بستن"
                    onClick={() => open(null)}
                  >
                    <X />
                  </button>
                </div>
                {k === "settings" ? (
                  <>
                    <label>
                      مبنای تورم
                      <select
                        value={a.manualCpi ? "manual" : "auto"}
                        onChange={(e) =>
                          open({
                            ...modal,
                            a: { ...a, manualCpi: e.target.value === "manual" },
                          })
                        }
                      >
                        <option value="auto">شاخص ماهانه مرکز آمار</option>
                        <option value="manual">نرخ فرضی سالانه</option>
                      </select>
                    </label>
                    {a.manualCpi && field("rate", "نرخ فرضی تورم سالانه (٪)")}
                    <p>
                      مبالغ به تومان است. برای قیمت خودکار، نماد و مقدار را در
                      فرم دارایی یا وام ثبت کنید. قیمت‌ها هنگام باز بودن برنامه
                      هر دقیقه بررسی می‌شوند. شاخص رسمی تا {fa(cpi.label)} از
                      آمارک دریافت شده است. محاسبات واقعی با شاخص ماهانه و ارزش
                      همان ماه انجام می‌شوند. در نبود شاخص، نتیجهٔ رسمی نمایش
                      داده نمی‌شود. قیمت پایانی از تابلو (شبکه طلا و ارز) و
                      نوبیتکس است. در روز تعطیل، آخرین قیمت موجود در همان ماه تا
                      شش روز قبل استفاده می‌شود. برای وجه نقد موجودی ثابت فرض
                      شده است. نمودار اسمی در نبود قیمت، بین بهای خرید و ارزش
                      امروز برآورد می‌شود. خط‌چین فقط برای تاریخ‌های دارای قیمت
                      و شاخص، قدرت خرید خالص دارایی را به ارزش ابتدای بازه نشان
                      می‌دهد. در سود واقعی، درآمد و برداشت با شاخص ماه ثبت تعدیل
                      و حذف می‌شوند. نرخ فرضی فقط برای سناریوی دستی است.
                    </p>
                    <p>
                      اطلاعات فقط در همین مرورگر ذخیره می‌شود. با پاک کردن
                      داده‌های سایت، سوابق هم حذف می‌شوند. پیش از تغییر سبد، از
                      اطلاعات خود خروجی بگیرید.
                    </p>
                    <a
                      download="folio.json"
                      href={
                        "data:application/json;charset=utf-8," +
                        encodeURIComponent(JSON.stringify(d, null, 2))
                      }
                    >
                      <Download /> دریافت خروجی اطلاعات
                    </a>
                    <button
                      className="secondary"
                      type="button"
                      onClick={() => confirmation.current.showModal()}
                    >
                      {d.demo ? "شروع با سبد خالی" : "بازگشت به سبد نمونه"}
                    </button>
                  </>
                ) : (
                  <>
                    <p>مبالغ به {unit}</p>
                    {field("name", "نام", "text")}
                    {k === "assets" && (
                      <>
                        {field("type", "نوع دارایی", types)}
                        {field("date", "تاریخ تملک", "date")}
                        {field("cost", "بهای خرید یا موجودی اولیه")}
                        {field("value", "ارزش فعلی")}
                        <p>
                          با ثبت دارایی، مجموع دارایی‌ها افزایش می‌یابد. اگر
                          خرید را از موجودی نقدی انجام داده‌اید، مبلغ خرید را
                          جداگانه از آن کم کنید.
                        </p>
                      </>
                    )}
                    {k === "loans" && (
                      <>
                        <div className="fields">{loanFields()}</div>
                        <Terms
                          loan={a}
                          change={(a) => open({ ...modal, a })}
                          today={today}
                        />
                        {results(a, d.rate)}
                      </>
                    )}
                    {modal.index >= 0 && (
                      <button
                        type="button"
                        className="red"
                        onClick={() => confirmation.current.showModal()}
                      >
                        <Trash2 />
                        حذف
                      </button>
                    )}
                  </>
                )}
                {error && (
                  <p role="alert" className="red">
                    {error}
                  </p>
                )}
                <button
                  disabled={k === "loans" && !a.gold && !!a.value}
                  className="primary"
                >
                  ذخیرهٔ {k === "settings" ? "تنظیمات" : title[k]}
                </button>
              </>
            )}
            <dialog ref={confirmation} className="confirmation">
              <h2>{k === "settings" ? "تغییر سبد" : "حذف " + title[k]}</h2>
              <p>
                {k === "settings"
                  ? "همهٔ سوابق فعلی پاک می‌شوند. " +
                    (d.demo
                      ? "با سبد خالی شروع می‌کنید؟"
                      : "به سبد نمونه برمی‌گردید؟")
                  : k === "loans" && a.payments?.length
                    ? "وام و تمام پرداخت‌های ثبت‌شدهٔ آن حذف شوند؟"
                    : "این مورد برای همیشه حذف شود؟"}
              </p>
              <div className="flex">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => confirmation.current.close()}
                >
                  انصراف
                </button>
                <button
                  type="button"
                  className="secondary red"
                  onClick={() => {
                    confirmation.current.close();
                    if (k !== "settings") return commit(true);
                    const next = seed(!d.demo);
                    model({ ...example(today), rate: next.rate });
                    save(next);
                    nav(0);
                  }}
                >
                  {k === "settings" ? "تغییر سبد" : "حذف"}
                </button>
              </div>
            </dialog>
          </form>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
