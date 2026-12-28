import React from "react";
import { fa, full, Amount } from "./locale.jsx";
import {
  plan,
  contract,
  paid,
  validate,
  shiftMonth,
  charges,
} from "./payments.mjs";
import { priced, held, invested, upfront, cashLeft } from "./finance.mjs";
import { instruments } from "./feeds.mjs";
const n = (v) => Math.round(v).toLocaleString("fa-IR");
const qty = (v) =>
  Number(v).toLocaleString("fa-IR", { maximumFractionDigits: 8 });
export function Split({ item: l, change, market, today }) {
  const get = (k) =>
    l.date === today ? market.quote(k)?.price : market.history[k]?.[l.date];
  const usd = get("price_dollar_rl"),
    metal = get("geram18");
  const patch = (x) => change({ ...l, ...x });
  function half() {
    const usdCost = Math.floor(l.principal / 2),
      gold = l.principal - usdCost;
    patch({
      gold,
      usdCost,
      usdQty: usdCost / usd,
      symbol: "geram18",
      quantity: gold / metal,
      asOf: undefined,
      closing: undefined,
    });
  }
  return (
    <div className="splitLoan">
      <button
        className="secondary"
        type="button"
        disabled={!usd || !metal || l.principal < 2}
        onClick={half}
      >
        نصف دلار، نصف طلای ۱۸ عیار
      </button>
      <small>
        {l.date === today ? "آخرین نرخ موجود" : "قیمت پایانی " + full(l.date)} ·
        دلار {usd ? n(usd) : "ناموجود"} · هر گرم طلا{" "}
        {metal ? n(metal) : "ناموجود"}
      </small>
      <small>
        تقسیم خودکار با فرض خرید در روز دریافت وام، مقادیر کسری و بدون اختلاف
        خرید و فروش است. برای محاسبه با رسید، مقادیر واقعی را وارد کنید.
      </small>
      <div className="fields">
        <Amount
          label="مبلغ خرید دلار"
          value={l.usdCost ?? 0}
          change={(v) =>
            patch({ usdCost: v || 0, ...(!v ? { usdQty: 0 } : {}) })
          }
        />
        {l.usdCost > 0 && (
          <Amount
            rate
            label="تعداد دلار"
            value={l.usdQty ?? ""}
            change={(usdQty) => patch({ usdQty })}
          />
        )}
      </div>
      {l.usdCost > 0 && usd > 0 && (
        <button
          className="link"
          type="button"
          onClick={() => patch({ usdQty: l.usdCost / usd })}
        >
          محاسبه تعداد با نرخ روز دریافت
        </button>
      )}
      {l.usdCost > 0 && <LoanQuote l={l} market={market} />}
      <small className={cashLeft(l) < 0 ? "red" : ""}>
        ماندهٔ نقدی اولیه {n(cashLeft(l))} تومان
      </small>
    </div>
  );
}
export function LoanQuote({ l, market }) {
  if (!l.usdCost) return null;
  let q = market.quote("price_dollar_rl");
  return (
    <div className="basis">
      <small>
        {qty(l.usdQty || 0)} دلار · هر دلار {n(q.price)} تومان
      </small>
      <small className={q.stale ? "amber" : ""}>{q.info}</small>
      <small>
        ارزش دلار {n(l.usdValue || 0)} · ارزش طلا {n(l.value)} تومان
      </small>
    </div>
  );
}
export function RateTable({ l, today, compact = false }) {
  if (!priced(l) || validate(l, today)) return null;
  const rows = plan(l),
    total = contract(l),
    interest = rows.reduce((s, r) => s + r.interest, 0);
  const summary = (
    <>
      <div className="stat flex">
        <small>اولین قسط</small>
        <b>{n(rows[0].amount)}</b>
      </div>
      <div className="stat flex">
        <small>مجموع سود</small>
        <b>{n(interest)}</b>
      </div>
      <div className="stat flex">
        <small>کل کارمزد و هزینهٔ اولیه</small>
        <b>{n(total - interest - l.principal + upfront(l))}</b>
      </div>
      <div className="stat flex">
        <small>جمع پرداخت با هزینهٔ اولیه</small>
        <b>{n(total + upfront(l))}</b>
      </div>
      <small>پایان قرارداد {full(rows.at(-1).due)} · مبالغ به تومان</small>
    </>
  );
  return (
    <div className="rateTable">
      {!compact && summary}
      <details>
        <summary>
          جدول اصل و سود · {fa(l.term)} ماه · {fa(l.apr)}٪
        </summary>
        {compact && summary}
        <p>
          ماندهٔ اصل طبق برنامه، با فرض پرداخت به‌موقع. سود هر دوره به
          نزدیک‌ترین تومان گرد می‌شود. اختلاف گرد کردن در قسط آخر لحاظ شده است.
        </p>
        {rows.map((r, i) => (
          <div className="payrow" key={r.due}>
            <div className="flex">
              <b>
                {fa(i + 1)} · {full(r.due)}
              </b>
              <b className="money">{n(r.amount)}</b>
            </div>
            <small>
              اصل {n(r.principal)} · سود {n(r.interest)}
              {r.fee ? " · کارمزد " + n(r.fee) : ""}
            </small>
            <small>
              ماندهٔ اصل {n(r.balance)} · {fa(r.days)} روز
            </small>
          </div>
        ))}
      </details>
    </div>
  );
}
export function Rates({ l, change }) {
  const patch = (x) => change({ ...l, ...x });
  return (
    <>
      <label>
        روش محاسبه سود
        <select
          value={l.method || "manual"}
          onChange={(e) =>
            patch({
              method: e.target.value,
              apr: e.target.value === "manual" ? undefined : (l.apr ?? ""),
              regular: undefined,
              fees: l.fees || 0,
            })
          }
        >
          <option value="annuity">اقساط مساوی روی مانده بدهی</option>
          <option value="principal">اصل مساوی با سود مانده</option>
          <option value="flat">سود ثابت روی اصل اولیه</option>
          <option value="manual">مبلغ سود طبق قرارداد</option>
        </select>
      </label>
      {priced(l) && (
        <>
          <div className="fields">
            <Amount
              rate
              label="نرخ سود اسمی سالانه (٪)"
              value={l.apr ?? ""}
              change={(apr) => patch({ apr })}
            />
            <Amount
              label="کارمزد هر قسط"
              value={l.monthlyFee ?? 0}
              change={(v) => patch({ monthlyFee: v || 0 })}
            />
          </div>
          <label>
            مبنای دوره
            <select
              value={l.dayBasis || "monthly"}
              onChange={(e) => patch({ dayBasis: e.target.value })}
            >
              <option value="monthly">ماهانه · نرخ سالانه تقسیم بر ۱۲</option>
              <option value="actual">روزهای واقعی هر دوره تقسیم بر ۳۶۵</option>
            </select>
          </label>
          {l.dayBasis !== "actual" && l.firstDue !== shiftMonth(l.date, 1) && (
            <p className="amber">
              سررسید اول دقیقاً یک ماه بعد نیست. روش ماهانه فاصلهٔ اول را یک
              دورهٔ کامل می‌گیرد.
            </p>
          )}
        </>
      )}
      <Amount
        label="هزینهٔ اولیه از پول شخصی"
        value={l.upfront ?? 0}
        change={(v) => patch({ upfront: v || 0 })}
      />
    </>
  );
}
