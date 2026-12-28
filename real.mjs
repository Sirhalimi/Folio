import { month, lastDay } from "./calendar.mjs";
export { month, lastDay };
import { invested, held, cashLeft } from "./finance.mjs";
import { charges } from "./payments.mjs";
const day = 86400000,
  iso = (t) => new Date(t).toISOString().slice(0, 10);
export function indexRatio(cpi, from, to) {
  const start = cpi.values[month(from)],
    end = cpi.values[month(to)];
  return start && end ? end / start : null;
}
export function close(item, end, history) {
  if (item.date > end) return null;
  if ("principal" in item) {
    const metal = item.gold
      ? close(
          {
            date: item.date,
            symbol: item.symbol,
            quantity: item.quantity,
            asOf: item.asOf,
            closing: item.closing,
          },
          end,
          history,
        )
      : { value: 0 };
    const dollars = item.usdCost
      ? close(
          { date: item.date, symbol: "price_dollar_rl", quantity: item.usdQty },
          end,
          history,
        )
      : { value: 0 };
    if (!metal || !dollars) return null;
    return {
      ...metal,
      metal,
      dollars,
      value: metal.value + dollars.value,
      source: item.usdCost ? "combined" : item.gold ? metal.source : "cash",
    };
  }
  if (item.type === "Cash" && !item.symbol)
    return { value: item.value, source: "cash", date: end };
  if (item.symbol) {
    for (let i = 0; i <= 6; i++) {
      let date = iso(Date.parse(end) - day * i);
      if (date < item.date || month(date) !== month(end)) break;
      const price = history[item.symbol]?.[date];
      if (price > 0 && Number.isFinite(price))
        return {
          price,
          date,
          value: Math.round(item.quantity * price),
          source: "history",
        };
    }
  }
  if (item.asOf === end && Number.isFinite(item.closing) && item.closing >= 0)
    return { date: end, value: item.closing, source: "manual" };
  return null;
}
export function returns(cost, value, f) {
  const real = value / f - cost;
  return {
    real,
    percent: cost > 0 ? (real / cost) * 100 : null,
    nominal: value - cost,
    loss: value / f - value,
    required: cost * f,
    adjusted: value / f,
  };
}
export function loanResult(l, value, f) {
  const cash = l.principal - l.gold,
    debt = l.principal + l.fees;
  const cashReal = cash / f - cash,
    goldReal = value / f - l.gold,
    debtReal = l.principal - debt / f;
  return {
    cash,
    debt,
    cashReal,
    goldReal,
    debtReal,
    real: (cash + value - debt) / f,
    assetReal: cashReal + goldReal,
    nominal: cash + value - debt,
  };
}
// Express all components in the same opening-month tomans. New capital has no return on entry.
export function portfolio(d, start, end, history, ratio, manual = false) {
  const f = ratio(start, end);
  if (start >= end || !f) return null;
  let nominal = 0,
    real = 0,
    missing = [],
    count = 0;
  for (let a of [...d.assets, ...d.loans]) {
    if (a.date > end) continue;
    const loan = "principal" in a,
      entry = a.date > start ? a.date : start;
    const opening =
      a.date >= start
        ? loan
          ? invested(a)
          : a.cost
        : close(a, start, history)?.value;
    const closing = manual ? held(a) : close(a, end, history)?.value,
      entryFactor = ratio(start, entry);
    if (opening == null || closing == null || !entryFactor) {
      missing.push(a.name);
      continue;
    }
    const cost = loan ? invested(a) + charges(a) : 0;
    const initial = loan ? (a.date >= start ? 0 : opening - cost) : opening;
    const final = loan ? closing - cost : closing;
    nominal += final - initial;
    real += final / f - initial / entryFactor;
    count++;
  }
  let cashReal = 0;
  for (let t of d.tx) {
    if (t.date > end) continue;
    const entry = ratio(start, t.date > start ? t.date : start);
    if (!entry) return null;
    cashReal += t.amount * (1 / f - 1 / entry);
  }
  if (!count && missing.length && !d.tx.some((t) => t.date <= end)) return null;
  return { nominal, real: real + cashReal, cashReal, missing, count, f };
}
