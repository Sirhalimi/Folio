export const instruments = {
  geram18: ["طلای ۱۸ عیار", "Gold", "گرم", "GOLD_18K_IRR"],
  geram24: ["طلای ۲۴ عیار", "Gold", "گرم", "GOLD_24K_IRR"],
  sekee: ["سکه امامی", "Gold", "عدد", "COIN_EMAMI_IRR"],
  sekeb: ["سکه بهار آزادی", "Gold", "عدد", "COIN_BAHAR_IRR"],
  nim: ["نیم‌سکه", "Gold", "عدد", "COIN_HALF_IRR"],
  rob: ["ربع‌سکه", "Gold", "عدد", "COIN_QUARTER_IRR"],
  price_dollar_rl: ["دلار آمریکا", "Currency", "دلار", "USD_IRR_FREE"],
  price_eur: ["یورو", "Currency", "یورو", "EUR_IRR_FREE"],
  price_aed: ["درهم امارات", "Currency", "درهم", "AED_IRR_FREE"],
  price_gbp: ["پوند انگلیس", "Currency", "پوند", "GBP_IRR_FREE"],
  price_try: ["لیر ترکیه", "Currency", "لیر", "TRY_IRR_FREE"],
  ...Object.fromEntries(
    Object.entries({
      BTC: "بیت‌کوین",
      ETH: "اتریوم",
      USDT: "تتر",
      SOL: "سولانا",
      XRP: "ریپل",
      DOGE: "دوج‌کوین",
      BNB: "بایننس کوین",
      TRX: "ترون",
      ADA: "کاردانو",
    }).map(([k, v]) => [k + "IRT", [v, "Crypto", v]]),
  ),
};
export const urls = {
  tg: "https://call1.tgju.org/ajax.json",
  nob: "https://apiv2.nobitex.ir/v3/orderbook/all",
  cpi: "https://www.ecoamarak.ir/macro",
  backup:
    "https://raw.githubusercontent.com/hidevs/tabloo/main/data/latest-toman.json",
};
export function prices(feed, data) {
  let result = {};
  for (let [code, [, type, , symbol]] of Object.entries(instruments)) {
    let time, price;
    if (feed === "tg" && type !== "Crypto") {
      let q = data.current?.[code];
      if (!q) continue;
      time = Date.parse(q.ts.replace(" ", "T") + "+03:30");
      price = Number(String(q.p).replaceAll(",", "")) / 10;
    } else if (feed === "nob" && type === "Crypto") {
      let q = data[code];
      if (!q || data.status !== "ok") continue;
      time = Number(q.lastUpdate);
      price = Number(q.lastTradePrice) / 10;
    } else if (feed === "backup" && symbol) {
      let q = Object.values(data.data.categories)
        .flat()
        .find((x) => x.symbol === symbol);
      if (
        !q ||
        q.currency !== "IRT" ||
        q.stale ||
        q.quality?.length ||
        q.unit_size !== 1
      )
        continue;
      time = Date.parse(q.timestamp);
      price = q.price;
    } else continue;
    if (
      Number.isFinite(price) &&
      price > 0 &&
      time > 0 &&
      time < Date.now() + 300000
    )
      result[code] = { price, time, feed };
  }
  if (!Object.keys(result).length) throw Error("No valid quotes");
  return result;
}
export function inflation(html) {
  const source = JSON.parse(
    html.split("window.macroInitial = ")[1].split(";</script>")[0],
  );
  let { meta, periods, default_province: p } = source;
  if (
    meta.source !== "مرکز آمار ایران" ||
    p.name !== "کل کشور" ||
    p.series.cpi.length !== periods.length
  )
    throw Error("Unexpected CPI scope");
  let values = {};
  periods.forEach(({ key }, i) => {
    let v = p.series.cpi[i];
    if (/^1\d{3}-(0[1-9]|1[012])$/.test(key) && Number.isFinite(v) && v > 0)
      values[key] = v;
  });
  let last = Object.keys(values).sort().at(-1);
  if (
    !last ||
    values[last] !== p.latest.cpi.value ||
    last !== p.latest.cpi.key ||
    !Number.isFinite(p.latest.annual_12m_inflation.value)
  )
    throw Error("Incomplete CPI");
  return {
    values,
    last,
    label: p.latest.cpi.label,
    annual: p.latest.annual_12m_inflation.value,
    workbook: meta.workbook,
    base: meta.base_year,
  };
}
