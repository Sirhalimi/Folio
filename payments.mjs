import { amortize, priced, cashLeft, upfront, invested } from "./finance.mjs";
import { month, lastDay } from "./calendar.mjs";
const day = 86400000;
const date = (t) => new Date(t).toISOString().slice(0, 10);
const persianDay = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  day: "numeric",
  timeZone: "UTC",
});
const monthEnds = new Map();
function monthEnd(index) {
  if (!monthEnds.has(index))
    monthEnds.set(
      index,
      Date.parse(
        lastDay(
          Math.floor(index / 12) +
            "-" +
            String((index % 12) + 1).padStart(2, "0"),
        ),
      ),
    );
  return monthEnds.get(index);
}
export function shiftMonth(first, n) {
  const [y, m] = month(first).split("-").map(Number),
    i = y * 12 + m - 1 + n;
  const wanted = Number(persianDay.format(new Date(first)));
  return date(Math.min(monthEnd(i), monthEnd(i - 1) + wanted * day));
}
export const plan = (l) => amortize(l, shiftMonth);
export const contract = (l) =>
  priced(l)
    ? plan(l).reduce((total, r) => total + r.amount, 0)
    : Number(l.principal) + Number(l.fees);
export const charges = (l) => contract(l) - l.principal + upfront(l);
export function example(today) {
  const date = "2025-12-28",
    l = {
      name: "نمونهٔ دلار و طلا",
      date,
      principal: 50000000,
      gold: 25000000,
      symbol: "geram18",
      quantity: 25000000 / 15815400,
      usdCost: 25000000,
      usdQty: 25000000 / 141910,
      fees: 0,
      term: 12,
      method: "annuity",
      apr: 23,
      firstDue: shiftMonth(date, 1),
      rate: 30,
      upfront: 0,
      monthlyFee: 0,
      illustration: true,
    };
  return {
    ...l,
    payments: plan(l)
      .filter((row) => row.due <= today)
      .map((row) => ({
        date: row.due,
        amount: row.amount,
        source: "personal",
      })),
  };
}

export const paid = (l, until = "9999-12-31", source) =>
  (l.payments || []).reduce(
    (v, p) =>
      v + (p.date <= until && (!source || p.source === source) ? p.amount : 0),
    0,
  );
export function validate(l, today) {
  if (invested(l) > l.principal)
    return "مجموع خرید طلا و دلار از اصل وام بیشتر است.";
  if (l.usdCost > 0 && (!(l.usdQty > 0) || !Number.isFinite(l.usdQty)))
    return "مقدار دلار دریافتی را وارد کنید.";
  if (!Number.isSafeInteger(upfront(l)) || upfront(l) < 0)
    return "هزینهٔ اولیه معتبر نیست.";
  if (!l.term && !l.payments?.length && l.term !== "" && l.term !== 0)
    return "";
  if (!Number.isInteger(l.term) || l.term < 1 || l.term > 600)
    return "تعداد اقساط را از ۱ تا ۶۰۰ وارد کنید.";
  if (!l.firstDue || l.firstDue < l.date)
    return "سررسید اول نمی‌تواند پیش از دریافت وام باشد.";
  if (priced(l)) {
    if (l.apr === "" || !Number.isFinite(l.apr) || l.apr < 0 || l.apr > 100)
      return "نرخ سالانه را بین صفر و صد درصد وارد کنید.";
    if (l.firstDue <= l.date) return "سررسید اول باید پس از دریافت وام باشد.";
    if (
      !Number.isSafeInteger(Number(l.monthlyFee || 0)) ||
      Number(l.monthlyFee || 0) < 0
    )
      return "کارمزد ماهانه معتبر نیست.";
    const rows = plan(l);
    if (
      !rows.length ||
      rows.some((r) => r.principal < 0 || r.amount <= 0 || r.balance < 0) ||
      !Number.isSafeInteger(contract(l))
    )
      return "مبلغ، مدت یا فاصله تا اولین سررسید با این روش سازگار نیست.";
  }
  if (contract(l) < l.term)
    return "مبلغ کل بازپرداخت باید حداقل به تعداد اقساط باشد.";
  if (
    !priced(l) &&
    l.regular != null &&
    (!Number.isSafeInteger(l.regular) ||
      l.regular < 1 ||
      l.regular * (l.term - 1) >= contract(l))
  )
    return "مبلغ اقساط را بررسی کنید. مبلغ آخرین قسط باید مثبت باشد.";
  for (let p of l.payments || []) {
    if (!p.date || p.date < l.date || p.date > today)
      return "تاریخ پرداخت باید بین روز دریافت وام و امروز باشد.";
    if (!Number.isSafeInteger(p.amount) || p.amount <= 0)
      return "مبلغ پرداخت باید مثبت باشد.";
  }
  if (paid(l) > contract(l)) return "مبلغ پرداخت از ماندهٔ بدهی بیشتر است.";
  if (paid(l, today, "reserve") > cashLeft(l))
    return "ماندهٔ نقدی وام برای این پرداخت کافی نیست.";
  return "";
}
export function schedule(l, today, ratio) {
  if (validate(l, today) || !l.term) return [];
  const breakdown = plan(l);
  const total = contract(l),
    regular = l.regular ?? Math.floor(total / l.term);
  const payments = [...(l.payments || [])].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  let index = 0,
    left = payments[0]?.amount || 0;
  return Array.from({ length: l.term }, (_, i) => {
    const due = shiftMonth(l.firstDue, i),
      amount =
        breakdown[i]?.amount ??
        (i === l.term - 1 ? total - regular * i : regular);
    let remaining = amount,
      real = 0,
      parts = [];
    while (remaining && index < payments.length) {
      const p = payments[index],
        amount = Math.min(remaining, left),
        f = ratio(l.date, p.date);
      parts.push({ date: p.date, amount, real: f ? amount / f : null });
      real = f && real !== null ? real + amount / f : null;
      remaining -= amount;
      left -= amount;
      if (!left) left = payments[++index]?.amount || 0;
    }
    return {
      ...breakdown[i],
      due,
      amount,
      remaining,
      parts,
      real: parts.length ? real : null,
    };
  });
}
export function settlement(l, value, end, ratio) {
  const f = ratio(l.date, end),
    payments = (l.payments || []).filter((p) => p.date <= end);
  const reserve = paid(l, end, "reserve"),
    personal = paid(l, end, "personal");
  const cash = cashLeft(l) - reserve,
    remaining = contract(l) - reserve - personal;
  const nominal = cash + value - remaining - personal - upfront(l);
  let realPaid = 0,
    realExternal = 0;
  for (let p of payments) {
    const rate = ratio(l.date, p.date);
    if (!rate) return { nominal, cash, remaining, real: null };
    realPaid += p.amount / rate;
    if (p.source === "personal") realExternal += p.amount / rate;
  }
  if (!f) return { nominal, cash, remaining, real: null };
  const real = (cash + value - remaining) / f - realExternal - upfront(l);
  return {
    nominal,
    cash,
    remaining,
    real,
    realPaid,
    realExternal,
    realHoldings: (cash + value) / f,
    realDebt: remaining / f,
    capitalGain: (cash + value) / f + (realPaid - realExternal) - l.principal,
    financeCost: realPaid + remaining / f + upfront(l) - l.principal,
  };
}
