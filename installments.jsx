import { Rates, RateTable } from "./loan-ui.jsx";
import { priced, held, upfront, invested } from "./finance.mjs";
import React, { useState } from "react";
import { CalendarDays, ChevronDown, Plus, Check } from "lucide-react";
import { Amount, PersianDate, fa, full } from "./locale.jsx";
import {
  contract,
  paid,
  schedule,
  settlement,
  shiftMonth,
  validate,
} from "./payments.mjs";
const money = (n) => Math.round(n).toLocaleString("fa-IR");
const signed = (n) => (n > 0 ? "+" : "") + money(n);
function Line({ label, value, signedValue = false }) {
  return (
    <div className="stat flex">
      <small>{label}</small>
      <b
        dir="ltr"
        className={
          "money " + (signedValue ? (value >= 0 ? "green" : "red") : "")
        }
      >
        {signedValue ? signed(value) : money(value)}
      </b>
    </div>
  );
}
export function Terms({ loan: l, change, today }) {
  const on = l.term !== undefined,
    total = contract(l);
  const regular = l.regular ?? Math.floor(total / (l.term || 1));
  function set(enabled) {
    if (enabled === on) return;
    if (enabled)
      change({
        ...l,
        term: 12,
        firstDue: shiftMonth(l.date, 1),
        payments: [],
        method: l.fees ? "manual" : "annuity",
        apr: l.fees ? undefined : "",
      });
    else {
      let {
        term,
        firstDue,
        regular,
        payments,
        method,
        apr,
        monthlyFee,
        dayBasis,
        upfront,
        ...single
      } = l;
      change(single);
    }
  }
  return (
    <div className="terms">
      <label>روش بازپرداخت</label>
      <div className="switch">
        <button
          type="button"
          disabled={!!l.payments?.length}
          className={!on ? "active" : ""}
          onClick={() => set(false)}
        >
          یک‌جا
        </button>
        <button
          type="button"
          className={on ? "active" : ""}
          onClick={() => set(true)}
        >
          اقساط ماهانه
        </button>
      </div>
      {on && (
        <>
          <div className="fields">
            <Amount
              label="تعداد اقساط"
              value={l.term}
              change={(term) => change({ ...l, term })}
            />
            <PersianDate
              label="اولین سررسید"
              today={today}
              value={l.firstDue}
              change={(firstDue) => change({ ...l, firstDue })}
              maxDate={shiftMonth(today, 600)}
              minDate={l.date}
            />
          </div>
          <Rates l={l} change={change} />
          {!priced(l) && l.term > 1 && (
            <Amount
              label="مبلغ هر قسط به‌جز قسط آخر (اختیاری)"
              value={l.regular ?? ""}
              change={(regular) =>
                change({ ...l, regular: regular === "" ? undefined : regular })
              }
            />
          )}
          {validate(l, today) ? (
            <p className="amber">{validate(l, today)}</p>
          ) : priced(l) ? (
            <RateTable l={l} today={today} />
          ) : (
            <div className="basis">
              <small>کل بازپرداخت {money(total)} تومان</small>
              <small>
                {l.term > 1
                  ? fa(l.term - 1) + " قسط " + money(regular) + " تومانی و "
                  : ""}
                قسط آخر {money(total - regular * (l.term - 1))} تومان ·{" "}
                {full(shiftMonth(l.firstDue, l.term - 1))}
              </small>
            </div>
          )}
          <p>
            پرداخت‌های زودتر یا دیرتر هزینهٔ واقعی را تغییر می‌دهند. جریمه یا
            تخفیف تسویه فقط با اطلاعات بانک مشخص می‌شود.
          </p>
        </>
      )}
    </div>
  );
}
export function Performance({ loan: l, today, end, at, ratio, basis, manual }) {
  const live = settlement(l, held(l), today, () => 1);
  const s = at && settlement(l, at.value, end, ratio);
  return (
    <>
      <Line label="مانده نقدی وام" value={live.cash} />
      <Line label="ارزش امروز کل سرمایه" value={live.cash + held(l)} />
      <Line
        label="سود ناخالص سرمایه‌گذاری"
        value={held(l) - invested(l)}
        signedValue
      />
      {upfront(l) > 0 && <Line label="هزینه اولیه" value={upfront(l)} />}
      <Line label="مجموع اقساط پرداخت‌شده" value={paid(l)} />
      <Line label="مانده تعهد قراردادی" value={live.remaining} />
      <Line label="سود یا زیان اسمی امروز" value={live.nominal} signedValue />
      <small>
        کل سود و کارمزد اقساط آینده هم کسر شده است. مبلغ تسویهٔ زودهنگام را از
        بانک بگیرید.
      </small>
      <hr />
      {basis(l, at)}
      {s && s.real === null && (
        <p className="amber">
          شاخص یکی از ماه‌های پرداخت موجود نیست. سود واقعی هنوز قابل محاسبه
          نیست.
        </p>
      )}
      {s && s.real !== null && (
        <div className="performance">
          <small>
            {manual ? "سناریوی فرضی" : "تا " + full(end)} · به قدرت خرید ماه
            دریافت وام
          </small>
          <Line label="ارزش واقعی سرمایهٔ باقی‌مانده" value={s.realHoldings} />
          <Line label="هزینه واقعی اقساط پرداخت‌شده" value={s.realPaid} />
          <Line
            label="از این مبلغ، پرداخت از پول شخصی"
            value={s.realExternal}
          />
          <Line label="ارزش واقعی تعهد باقی‌مانده" value={s.realDebt} />
          <Line
            label="بازده واقعی سرمایه‌گذاری پیش از هزینه وام"
            value={s.capitalGain}
            signedValue
          />
          <Line
            label="اثر تأمین مالی بر سود واقعی"
            value={-s.financeCost}
            signedValue
          />
          <div className="outcome">
            <small>
              {s.remaining
                ? "سود یا زیان واقعی با کسر مانده تعهد"
                : "سود یا زیان واقعی پس از بازپرداخت"}
            </small>
            <strong
              dir="ltr"
              className={"money " + (s.real >= 0 ? "green" : "red")}
            >
              {signed(s.real)}
            </strong>{" "}
            تومان
          </div>
          <p>
            از ارزش واقعی دارایی باقی‌مانده، پرداخت‌های شخصی، هزینه اولیه و
            مانده تعهد کم شده‌اند. مبالغ پرداخت‌شده از ذخیرهٔ وام قبلاً از وجه
            نقد کم شده‌اند.{" "}
            {s.remaining > 0
              ? "مانده برابر مجموع اقساط پرداخت‌نشده در پایان دوره است. مبلغ تسویهٔ زودهنگام بانک ممکن است متفاوت باشد."
              : ""}
          </p>
          {paid(l) > paid(l, end) && (
            <p className="amber">
              پرداخت‌های بعد از {full(end)} در نتیجهٔ این دوره منظور نشده‌اند.
            </p>
          )}
        </div>
      )}
    </>
  );
}
export function Payments({ loan: l, today, ratio, onSave, manual }) {
  const [edit, set] = useState(null),
    [error, warn] = useState(""),
    [showAll, more] = useState(false);
  const rows = schedule(l, today, ratio),
    payments = l.payments || [],
    next = rows.find((x) => x.remaining),
    done = rows.filter((x) => !x.remaining).length;
  const overdue = rows.filter((x) => x.remaining && x.due < today);
  function begin(i = -1) {
    warn("");
    set({
      i,
      p:
        i < 0
          ? { amount: next?.remaining || 0, date: today, source: "personal" }
          : payments[i],
    });
  }
  function save(remove = false) {
    const copy = [...payments];
    if (remove) copy.splice(edit.i, 1);
    else if (edit.i === -1) copy.push(edit.p);
    else copy[edit.i] = edit.p;
    const next = { ...l, payments: copy };
    let message = validate(next, today);
    if (message) {
      warn(message);
      return;
    }
    onSave(next);
    set(null);
    warn("");
  }
  const update = (patch) => {
    warn("");
    set({ ...edit, p: { ...edit.p, ...patch } });
  };
  let view = showAll
    ? rows
    : rows.slice(
        Math.max(0, Math.min(done - 1, rows.length - 5)),
        Math.max(0, Math.min(done - 1, rows.length - 5)) + 5,
      );
  return (
    <div className="payments">
      <div className="flex">
        <CalendarDays />
        <h2>اقساط ماهانه</h2>
        <span>
          {fa(done)} از {fa(l.term)}
        </span>
      </div>
      <progress value={paid(l)} max={contract(l)} />
      {next ? (
        <small className={overdue.length ? "amber" : ""}>
          {overdue.length ? fa(overdue.length) + " قسط معوق · " : ""}اولین مانده
          · {full(next.due)} · {money(next.remaining)} تومان
        </small>
      ) : (
        <small className="green">تمام اقساط پرداخت شده‌اند.</small>
      )}
      {!edit && next && (
        <button className="primary" onClick={() => begin()}>
          <Plus />
          ثبت پرداخت قسط
        </button>
      )}
      {edit && (
        <div className="payedit">
          <h2>{edit.i < 0 ? "پرداخت جدید" : "ویرایش پرداخت"}</h2>
          <PersianDate
            label="تاریخ واقعی پرداخت"
            value={edit.p.date}
            today={today}
            minDate={l.date}
            change={(date) => update({ date })}
          />
          <Amount
            label="مبلغ پرداختی"
            value={edit.p.amount}
            change={(amount) => update({ amount })}
          />
          <label>
            محل پرداخت
            <select
              value={edit.p.source}
              onChange={(e) => update({ source: e.target.value })}
            >
              <option value="personal">پول شخصی</option>
              <option value="reserve">ذخیرهٔ نقدی وام</option>
            </select>
          </label>
          {edit.p.amount > 0 && (
            <div className="basis">
              <small>
                {ratio(l.date, edit.p.date)
                  ? "هزینه واقعی " +
                    money(edit.p.amount / ratio(l.date, edit.p.date)) +
                    " تومان" +
                    (manual ? " (فرضی)" : "")
                  : "هزینهٔ واقعی پس از انتشار شاخص ماه پرداخت محاسبه می‌شود."}
              </small>
            </div>
          )}
          <small>
            این پرداخت از موجودی نقدی کم می‌شود. آن را دوباره به‌عنوان هزینه ثبت
            نکنید.
          </small>
          {error && (
            <p role="alert" className="red">
              {error}
            </p>
          )}
          <div className="flex">
            <button className="primary" onClick={() => save()}>
              <Check />
              ذخیره پرداخت
            </button>
            <button onClick={() => set(null)}>انصراف</button>
          </div>
          {edit.i >= 0 && (
            <button
              className="red"
              onClick={() => set({ ...edit, confirm: true })}
            >
              حذف پرداخت
            </button>
          )}
          {edit.confirm && (
            <button className="secondary red" onClick={() => save(true)}>
              تأیید حذف پرداخت
            </button>
          )}
        </div>
      )}
      <details open={payments.length > 0}>
        <summary>
          سوابق پرداخت و هزینهٔ واقعی <ChevronDown />
        </summary>
        <p>
          هر پرداخت به قدرت خرید ماه دریافت وام محاسبه می‌شود.{" "}
          {manual
            ? "محاسبه با نرخ فرضی انجام شده است."
            : "مبلغ پرداخت × شاخص ماه دریافت وام ÷ شاخص ماه پرداخت"}
        </p>
        {payments.length === 0 && <small>هنوز پرداختی ثبت نشده است.</small>}
        {payments
          .map((p, i) => ({ p, i }))
          .sort((a, b) => b.p.date.localeCompare(a.p.date))
          .map(({ p, i }) => {
            let f = ratio(l.date, p.date);
            return (
              <div className="payrow" key={i}>
                <div className="flex">
                  <b>{full(p.date)}</b>
                  <small>{p.source === "reserve" ? "ذخیره وام" : "شخصی"}</small>
                  <button
                    className="link"
                    onClick={(e) => {
                      begin(i);
                      const box = e.currentTarget.closest(".payments");
                      requestAnimationFrame(() =>
                        box
                          .querySelector(".payedit")
                          ?.scrollIntoView({ block: "center" }),
                      );
                    }}
                  >
                    ویرایش پرداخت
                  </button>
                </div>
                <small>
                  پرداخت {money(p.amount)} ·{" "}
                  {f
                    ? "هزینه واقعی " + money(p.amount / f)
                    : "شاخص در دسترس نیست"}
                </small>
              </div>
            );
          })}
      </details>
      <details>
        <summary>
          جدول سررسیدها <ChevronDown />
        </summary>
        <p>
          هر پرداخت به‌ترتیب از قدیمی‌ترین قسط باز کم می‌شود. هزینهٔ واقعی فقط
          برای بخش پرداخت‌شده محاسبه می‌شود.
        </p>
        {view.map((row) => (
          <div className="payrow" key={row.due}>
            <div className="flex">
              <b>
                {fa(rows.indexOf(row) + 1)} · {full(row.due)}
              </b>
              <span
                className={
                  !row.remaining ? "green" : row.due < today ? "amber" : ""
                }
              >
                {!row.remaining
                  ? "تسویه"
                  : row.due < today
                    ? "معوق"
                    : row.remaining < row.amount
                      ? "ناقص"
                      : "پرداخت‌نشده"}
              </span>
            </div>
            <small>
              قسط {money(row.amount)} · مانده {money(row.remaining)}
            </small>
            {row.principal != null && (
              <small>
                اصل {money(row.principal)} · سود {money(row.interest)} · مانده
                اصل طبق برنامه {money(row.balance)}
              </small>
            )}
            {row.parts.length > 0 && (
              <small>
                {row.parts.map((x) => full(x.date)).join("، ")} ·{" "}
                {row.real === null
                  ? "در انتظار شاخص"
                  : "هزینه واقعی " + money(row.real)}
              </small>
            )}
          </div>
        ))}
        {rows.length > 5 && (
          <button className="link" onClick={() => more(!showAll)}>
            {showAll ? "نمایش کمتر" : "نمایش همهٔ اقساط"}
          </button>
        )}
      </details>
    </div>
  );
}
