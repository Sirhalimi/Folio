const sum = (a) => a.reduce((s, x) => s + x, 0);
export const shares = (e) =>
  e.people.map((p, i) =>
    e.custom
      ? Number(p.share)
      : Math.floor(e.amount / e.people.length) +
        Number(i < e.amount % e.people.length),
  );
export function lines(e) {
  const parts = shares(e);
  return (
    e.split
      ? e.payer
        ? [{ index: e.payer, value: -parts[0] }]
        : parts.slice(1).map((value, i) => ({ index: i + 1, value }))
      : [{ index: 1, value: e.direction * e.amount }]
  )
    .filter((x) => x.value)
    .map((x) => {
      const payments = e.payments.filter((p) => p.index === x.index);
      return {
        ...x,
        name: e.people[x.index].name,
        entry: e,
        payments,
        left: Math.abs(x.value) - sum(payments.map((p) => p.amount)),
      };
    });
}
export function problem(e, today) {
  if (!Number.isSafeInteger(e.amount) || e.amount <= 0 || e.amount > 1e15)
    return "مبلغ معتبر وارد کنید.";
  if (!e.date || e.date > today || (e.due && e.due < e.date))
    return "تاریخ ثبت یا سررسید را بررسی کنید.";
  const names = e.people.map((p) =>
    p.name.trim().replaceAll("ي", "ی").replaceAll("ك", "ک"),
  );
  if (names.some((n) => !n) || new Set(names).size !== names.length)
    return "نام هر نفر باید مشخص و متفاوت باشد.";
  if (e.split && (!e.title.trim() || !e.people[e.payer]))
    return "عنوان و پرداخت‌کننده را مشخص کنید.";
  if (
    e.split &&
    e.custom &&
    (e.people.some((p) => !Number.isSafeInteger(p.share) || p.share < 0) ||
      sum(shares(e)) !== e.amount)
  )
    return "جمع سهم‌ها باید برابر مبلغ کل باشد.";
  const ls = lines(e);
  if (
    ls.some((x) => x.left < 0) ||
    e.payments.some(
      (p) =>
        !ls.some((x) => x.index === p.index) ||
        !Number.isSafeInteger(p.amount) ||
        p.amount <= 0 ||
        p.date < e.date ||
        p.date > today,
    )
  )
    return "مبلغ باید مثبت و حداکثر برابر مانده باشد. تاریخ را هم بررسی کنید.";
}
export function ledger(entries = []) {
  let owed = 0,
    due = 0;
  const movements = [];
  const expenses = [],
    changes = [],
    items = [];
  for (const e of entries) {
    const own = e.split ? shares(e)[0] : 0;
    if (own)
      expenses.push({
        name: "دنگ · " + e.title,
        type: e.category,
        date: e.date,
        amount: -own,
        shared: e.id,
        account: "shared",
      });
    const move = (date, amount, name) =>
      movements.push({
        date,
        amount,
        name,
        shared: e.id,
        account: "wallet",
        type: "Other",
      });
    if (e.split && !e.payer) move(e.date, -e.amount, "دنگ · " + e.title);
    if (!e.split && e.move)
      move(e.date, -e.direction * e.amount, "قرض · " + e.people[1].name);
    changes.push({
      date: e.date,
      amount: e.split ? -own : e.move ? 0 : e.direction * e.amount,
    });
    for (const x of lines(e)) {
      items.push(x);
      for (const p of x.payments)
        move(p.date, Math.sign(x.value) * p.amount, "تسویه · " + x.name);
      if (x.value > 0) due += x.left;
      else owed += x.left;
    }
  }
  return {
    items,
    expenses,
    changes,
    movements,
    cash: sum(movements.map((t) => t.amount)),
    owed,
    due,
  };
}
