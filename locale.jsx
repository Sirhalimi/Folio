import React, { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, X } from "lucide-react";
export const fa = (n) =>
  String(n)
    .replace(/\d/g, (x) => "۰۱۲۳۴۵۶۷۸۹"[x])
    .replace(".", "٫");
const ascii = (s) =>
  s
    .replace(/[۰-۹]/g, (x) => "۰۱۲۳۴۵۶۷۸۹".indexOf(x))
    .replace(/[٠-٩]/g, (x) => "٠١٢٣٤٥٦٧٨٩".indexOf(x))
    .replace(/[٬,\s]/g, "")
    .replace("٫", ".")
    .replace("−", "-");
export const fmt = (d, options = { day: "numeric", month: "long" }) =>
  new Date(d + "T12:00").toLocaleDateString("fa-IR-u-ca-persian", options);
export const full = (d) =>
  fmt(d, { year: "numeric", month: "long", day: "numeric" });
const cal = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  timeZone: "UTC",
});
function parts(date) {
  let obj = {};
  for (let p of cal.formatToParts(new Date(date)))
    obj[p.type] = Number(p.value);
  return [obj.year, obj.month, obj.day];
}
function newYear(y) {
  for (let i = 18; i <= 23; i++) {
    let t = Date.UTC(y + 621, 2, i);
    if (parts(t)[0] === y) return t;
  }
}
const months =
  "فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند".split(
    " ",
  );
export function PersianDate({
  label,
  value,
  change,
  today,
  maxDate = today,
  minDate = "0001-01-01",
}) {
  let dialog = useRef(),
    [year, month] = parts(value),
    [pos, set] = useState([year, month]),
    [y, m] = pos,
    [ty, tm] = parts(maxDate);
  let start = newYear(y) + ((m - 1) * 30 + Math.min(m - 1, 6)) * 86400000;
  let count = m <= 6 ? 31 : m < 12 ? 30 : (newYear(y + 1) - start) / 86400000;
  const shift = (n) =>
    set(m + n === 0 ? [y - 1, 12] : m + n === 13 ? [y + 1, 1] : [y, m + n]);
  function choose(v) {
    change(v);
    dialog.current.close();
  }
  return (
    <div className="datefield">
      <span>{label}</span>
      <button
        type="button"
        aria-label={label}
        onClick={() => {
          set([year, month]);
          dialog.current.showModal();
        }}
      >
        <CalendarDays />
        {full(value)}
      </button>
      <dialog
        ref={dialog}
        aria-label="تقویم شمسی"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="calendar">
          <div className="flex">
            <h2>{label}</h2>
            <button
              type="button"
              disabled={today < minDate || today > maxDate}
              onClick={() => choose(today)}
            >
              امروز
            </button>
            <button
              type="button"
              aria-label="بستن تقویم"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
          </div>
          <div className="flex">
            <button
              type="button"
              disabled={y <= 1200 && m === 1}
              aria-label="ماه قبل"
              onClick={() => shift(-1)}
            >
              <ChevronRight />
            </button>
            <select
              aria-label="ماه"
              value={m}
              onChange={(e) => set([y, +e.target.value])}
            >
              {months.map((name, i) => (
                <option key={name} disabled={y === ty && i >= tm} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="سال"
              value={y}
              onChange={(e) =>
                set([
                  +e.target.value,
                  +e.target.value === ty ? Math.min(tm, m) : m,
                ])
              }
            >
              {Array.from({ length: ty - 1199 }, (_, i) => (
                <option key={i} value={ty - i}>
                  {fa(ty - i)}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label="ماه بعد"
              disabled={y === ty && m === tm}
              onClick={() => shift(1)}
            >
              <ChevronLeft />
            </button>
          </div>
          <div className="week">
            {["ش", "ی", "د", "س", "چ", "پ", "ج"].map((w) => (
              <small key={w}>{w}</small>
            ))}
            {Array.from({ length: count }, (_, i) => {
              let date = new Date(start + i * 86400000)
                .toISOString()
                .slice(0, 10);
              return (
                <button
                  type="button"
                  key={date}
                  style={
                    i
                      ? {}
                      : {
                          gridColumnStart:
                            ((new Date(start).getUTCDay() + 1) % 7) + 1,
                        }
                  }
                  aria-label={full(date)}
                  aria-pressed={value === date}
                  disabled={date > maxDate || date < minDate}
                  onClick={() => choose(date)}
                >
                  {fa(i + 1)}
                </button>
              );
            })}
          </div>
        </div>
      </dialog>
    </div>
  );
}
export function Amount({ label, value, change, rate }) {
  let [draft, set] = useState(null),
    ref = useRef();
  let show = (x) =>
    x === "" ? "" : rate ? fa(x) : Number(x).toLocaleString("fa-IR");
  return (
    <label>
      {label}
      <input
        ref={ref}
        dir="ltr"
        required
        inputMode={rate ? "decimal" : "numeric"}
        value={draft ?? show(value)}
        onFocus={(e) => {
          e.target.select();
        }}
        onChange={(e) => {
          let t = ascii(e.target.value);
          if (!(rate ? /^-?\d*(\.\d*)?$/ : /^\d{0,16}$/).test(t)) return;
          set(fa(t));
          change(t === "" || !Number.isFinite(+t) ? "" : +t);
        }}
        onBlur={() => set(null)}
      />
    </label>
  );
}
