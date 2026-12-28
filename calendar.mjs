const cal = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  timeZone: "UTC",
});
const memo = new Map();
export function month(date) {
  if (!memo.has(date)) {
    const p = cal.formatToParts(new Date(date));
    memo.set(
      date,
      p.find((x) => x.type === "year").value +
        "-" +
        p.find((x) => x.type === "month").value,
    );
  }
  return memo.get(date);
}
const iso = (t) => new Date(t).toISOString().slice(0, 10),
  day = 86400000;
export function lastDay(key) {
  let [y, m] = key.split("-").map(Number);
  let t = Date.UTC(y + 621, 2, 18) + (m - 1) * 30 * day;
  while (month(iso(t)) <= key) t += day;
  return iso(t - day);
}
