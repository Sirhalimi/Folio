import { instruments } from "./feeds.mjs";
const day = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
export async function history() {
  const now = Date.now(),
    from = now - day * 455;
  const queue = Object.entries(instruments),
    out = {};
  async function worker() {
    while (queue.length) {
      const [key, [, , , symbol]] = queue.shift();
      try {
        const url = symbol
          ? "https://raw.githubusercontent.com/hidevs/tabloo/main/data/history/" +
            symbol +
            ".json"
          : "https://apiv2.nobitex.ir/market/udf/history?symbol=" +
            key +
            "&resolution=D&from=" +
            Math.floor(from / 1000) +
            "&to=" +
            Math.floor(now / 1000);
        const resp = await fetch(url, { signal: AbortSignal.timeout(18000) });
        if (!resp.ok) throw Error(resp.status);
        const data = await resp.json(),
          series = {};
        if (symbol) {
          if (
            data.meta.symbol !== symbol ||
            data.meta.currency !== "IRT" ||
            data.meta.unit !== "toman"
          )
            throw Error("units");
          for (let bar of data.data)
            if (
              !bar.quality?.length &&
              bar.close > 0 &&
              Number.isFinite(bar.close) &&
              bar.t_tehran >= iso(from)
            )
              series[bar.t_tehran.slice(0, 10)] = bar.close;
        } else {
          if (data.s !== "ok" || data.t.length !== data.c.length)
            throw Error("history");
          // Nobitex UDF candles for IRT are in toman (unlike the order book).
          data.t.forEach((t, i) => {
            if (data.c[i] > 0 && Number.isFinite(data.c[i]))
              series[iso(t * 1000 + 12600000)] = data.c[i];
          });
        }
        if (Object.keys(series).length) out[key] = series;
      } catch (e) {
        console.warn(key, e.message);
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return out;
}
