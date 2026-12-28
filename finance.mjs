// Fixed contractual flows, rounded once per billing period to whole tomans.
export const invested = (l) => Number(l.gold || 0) + Number(l.usdCost || 0);
export const held = (l) => Number(l.value || 0) + Number(l.usdValue || 0);
export const upfront = (l) => Number(l.upfront || 0);
export const cashLeft = (l) => Number(l.principal) - invested(l);
export const priced = (l) =>
  !!(l.term && ["annuity", "principal", "flat"].includes(l.method));
export function amortize(l, due) {
  const n = l.term,
    P = Number(l.principal),
    fee = Number(l.monthlyFee || 0),
    annual = Number(l.apr) / 100;
  if (
    !priced(l) ||
    !Number.isInteger(n) ||
    n < 1 ||
    n > 600 ||
    !Number.isSafeInteger(P) ||
    P <= 0 ||
    !Number.isFinite(annual) ||
    annual < 0 ||
    annual > 1 ||
    !l.firstDue
  )
    return [];
  let prev = l.date,
    discount = 1,
    denominator = 0;
  const rows = Array.from({ length: n }, (_, i) => {
    const date = due(l.firstDue, i);
    const days = Math.round((Date.parse(date) - Date.parse(prev)) / 86400000);
    const rate = annual * (l.dayBasis === "actual" ? days / 365 : 1 / 12);
    discount /= 1 + rate;
    denominator += discount;
    prev = date;
    return { due: date, days, rate };
  });
  // Represent decimal APR as a fraction so half-toman ties round up.
  const [digits, exp] = String(Number(l.apr)).split("e");
  const scale = (digits.split(".")[1]?.length || 0) - Number(exp || 0);
  const numerator =
    BigInt(digits.replace(".", "")) * 10n ** BigInt(Math.max(0, -scale));
  const divisor =
    10n ** BigInt(Math.max(0, scale)) *
    (l.dayBasis === "actual" ? 36500n : 1200n);
  const payment = Math.round(P / denominator);
  let balance = P;
  return rows.map((r, i) => {
    const before = balance;
    const base = l.method === "flat" ? P : before;
    const interest = Number(
      (BigInt(base) * numerator * BigInt(l.dayBasis === "actual" ? r.days : 1) +
        divisor / 2n) /
        divisor,
    );
    const principal =
      i === n - 1
        ? before
        : l.method === "annuity"
          ? Math.min(before, payment - interest)
          : Math.round((P * (i + 1)) / n) - Math.round((P * i) / n);
    balance -= principal;
    return {
      ...r,
      before,
      principal,
      interest,
      fee,
      amount: principal + interest + fee,
      balance,
    };
  });
}
export function markLoan(l, market) {
  const marked = market.mark(l);
  if (!marked || !("principal" in marked)) return marked;
  return {
    ...marked,
    usdValue:
      marked.usdCost > 0
        ? Math.round(
            Number(marked.usdQty || 0) * market.quote("price_dollar_rl").price,
          )
        : 0,
  };
}
