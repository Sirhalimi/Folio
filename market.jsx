import React, { useState, useEffect, useRef } from "react";
import { RefreshCw, ChevronDown } from "lucide-react";
import { fa, Amount } from "./locale.jsx";
import { prices, instruments, urls } from "./feeds.mjs";
import snapshot from "./snapshot.json";
const key = "folio-market-1";
const base =
  location.protocol === "file:" ? "http://127.0.0.1:4196/api/" : "./api/";
const stamp = (t) =>
  new Date(t).toLocaleString("fa-IR", {
    timeZone: "Asia/Tehran",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const cash = (n) => Math.round(n).toLocaleString("fa-IR");
const sources = { tg: "شبکه طلا و ارز", nob: "نوبیتکس", backup: "تابلو" };
import closes from "./closing.json";
async function get(url) {
  const r = await fetch(url, {
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(14000),
  });
  if (!r.ok) throw Error("Unavailable");
  return r.json();
}
function merge(old, newer) {
  const quotes = { ...old.quotes };
  for (const [code, q] of Object.entries(newer.quotes || {})) {
    if (
      Object.hasOwn(instruments, code) &&
      Number.isFinite(q.price) &&
      q.price > 0 &&
      q.time >= (quotes[code]?.time || 0) &&
      q.time < Date.now() + 300000
    )
      quotes[code] = q;
  }
  return { quotes, cpi: newer.cpi?.last >= old.cpi.last ? newer.cpi : old.cpi };
}
export function useMarket() {
  let [history, replace] = useState(() => {
    try {
      return {
        ...closes,
        ...JSON.parse(localStorage.getItem("folio-close-v1")),
      };
    } catch {
      return closes;
    }
  });
  useEffect(() => {
    const update = async () => {
      try {
        const result = await fetch(base + "history", {
          cache: "no-store",
          credentials: "omit",
          signal: AbortSignal.timeout(120000),
        });
        if (!result.ok) return;
        const fresh = await result.json();
        replace((old) => {
          const merged = { ...old };
          for (let k of Object.keys(fresh))
            if (Object.hasOwn(instruments, k))
              merged[k] = { ...old[k], ...fresh[k] };
          return merged;
        });
      } catch {}
    };
    update();
    let timer = setInterval(update, 21600000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("folio-close-v1", JSON.stringify(history));
    } catch {}
  }, [history]);
  let [data, set] = useState(() => {
      try {
        return merge(snapshot, JSON.parse(localStorage.getItem(key)));
      } catch {
        return snapshot;
      }
    }),
    [busy, spin] = useState(false),
    [ok, status] = useState({}),
    running = useRef(false),
    checked = useRef(0);
  async function refresh(force = false) {
    if (running.current) return;
    running.current = true;
    spin(true);
    async function pull(id) {
      try {
        let result;
        try {
          result = await get(base + id);
          if (id === "cpi" ? !result.values : !Object.keys(result).length)
            throw Error();
        } catch {
          if (id === "cpi") throw Error();
          let fallback = id === "tg" ? "backup" : "nob";
          result = prices(fallback, await get(urls[fallback]));
        }
        if (id === "cpi") checked.current = Date.now();
        set((old) =>
          merge(old, id === "cpi" ? { cpi: result } : { quotes: result }),
        );
        status((old) => ({ ...old, [id]: true }));
      } catch {
        status((old) => ({ ...old, [id]: false }));
      }
    }
    await Promise.all(
      [
        "tg",
        "nob",
        ...(force || Date.now() - checked.current >= 3600000 ? ["cpi"] : []),
      ].map(pull),
    );
    running.current = false;
    spin(false);
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  }, [data]);
  useEffect(() => {
    let run = () => {
      if (!document.hidden) refresh();
    };
    run();
    let timer = setInterval(run, 60000);
    window.addEventListener("online", run);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", run);
      document.removeEventListener("visibilitychange", run);
    };
  }, []);
  function quote(code) {
    let q = data.quotes[code];
    if (!q) return null;
    let stale = Date.now() - q.time > 15 * 60000,
      online = ok[q.feed === "nob" ? "nob" : "tg"];
    return {
      ...q,
      stale: stale || !online,
      info: [
        !online ? "ذخیره‌شده" : stale ? "با تأخیر" : "",
        sources[q.feed],
        stamp(q.time),
      ]
        .filter(Boolean)
        .join(" · "),
    };
  }
  function mark(a) {
    let q = a?.symbol && quote(a.symbol);
    return q ? { ...a, value: Math.round(q.price * Number(a.quantity)) } : a;
  }
  return { ...data, history, quote, mark, refresh, busy, ok };
}
export function Ticker({ market }) {
  const { quote, cpi, busy, refresh, ok } = market;
  return (
    <details className="ticker">
      <summary>
        <span>
          بازار ایران <ChevronDown size={15} />
        </span>
        {["geram18", "price_dollar_rl", "BTCIRT"].map((code, i) => {
          let q = quote(code);
          return (
            <span key={code}>
              {["طلای ۱۸", "دلار", "بیت‌کوین"][i]}
              <b className={q.stale ? "amber" : ""}>{cash(q.price)}</b>
            </span>
          );
        })}
        <span>
          تورم سالانه <b>{fa(cpi.annual)}٪</b>
        </span>
      </summary>
      <div className="inside">
        <div className="flex">
          <h2>قیمت‌ها به تومان</h2>
          <button type="button" disabled={busy} onClick={() => refresh(true)}>
            <RefreshCw size={16} />
            {busy ? "در حال دریافت" : "به‌روزرسانی"}
          </button>
        </div>
        <p>
          زمان تهران · بررسی خودکار هر دقیقه هنگام باز بودن صفحه. رنگ زرد
          نشان‌دهندهٔ قیمت ذخیره‌شده یا قدیمی‌تر از ۱۵ دقیقه است.
        </p>
        <p>
          شاخص کل خانوارهای کشور در {fa(cpi.label)} برابر{" "}
          {fa(cpi.values[cpi.last])} است. سال پایه {cpi.base} · مرکز آمار ایران
          از طریق{" "}
          <a href={urls.cpi} target="_blank" rel="noreferrer">
            آمارک
          </a>
          {!ok.cpi ? " · نسخهٔ ذخیره‌شده" : ""}
        </p>
        <div className="quotes">
          {Object.entries(instruments).map(([code, [name, , unit]]) => {
            let q = quote(code);
            return (
              <div key={code}>
                <span>
                  {name}
                  {unit === "گرم" ? " (گرم)" : ""}
                </span>
                <b>{cash(q.price)}</b>
                <small className={q.stale ? "amber" : ""}>{q.info}</small>
              </div>
            );
          })}
        </div>
      </div>
    </details>
  );
}
export function Binding({ item, type, onChange, market, manual }) {
  let choices = Object.entries(instruments).filter(([, v]) => v[1] === type);
  if (!choices.length) return manual;
  let q = item.symbol && market.quote(item.symbol);
  return (
    <div className="binding">
      <label>
        روش ارزش‌گذاری
        <select
          value={item.symbol || ""}
          onChange={(e) => {
            const { symbol, quantity, ...rest } = item;
            onChange(
              e.target.value
                ? { ...rest, symbol: e.target.value, quantity: quantity || "" }
                : rest,
            );
          }}
        >
          <option value="">ورود دستی ارزش فعلی</option>
          {choices.map(([k, [name]]) => (
            <option key={k} value={k}>
              {name} · خودکار
            </option>
          ))}
        </select>
      </label>
      {q ? (
        <>
          <Amount
            rate
            label={"مقدار (" + instruments[item.symbol][2] + ")"}
            value={item.quantity}
            change={(quantity) => onChange({ ...item, quantity })}
          />
          <div className="pricing">
            <small className={q.stale ? "amber" : ""}>{q.info}</small>هر واحد{" "}
            {cash(q.price)} تومان
            <br />
            ارزش فعلی <b>{cash(q.price * item.quantity)} تومان</b>
          </div>
        </>
      ) : (
        manual
      )}
    </div>
  );
}
export function Tag({ item, market }) {
  if (!item.symbol) return null;
  let q = market.quote(item.symbol);
  return (
    <small className={q.stale ? "amber" : "green"}>
      {Number(item.quantity).toLocaleString('fa-IR',{maximumFractionDigits:8})} {instruments[item.symbol][2]} ·{" "}
      {instruments[item.symbol][0]} · {q.info}
    </small>
  );
}
