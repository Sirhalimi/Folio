import { ledger } from "./ledger.mjs";
import { cashLeft, held, invested, upfront } from "./finance.mjs";
import { charges } from "./payments.mjs";
import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  Check,
  Delete,
  Mic,
  AudioLines,
  ArrowUpLeft,
  ArrowDownLeft,
  ChartNoAxesCombined,
  CalendarDays,
  Eye,
  EyeOff,
  X,
  Pencil,
  ArrowLeftRight,
} from "lucide-react";
import { fa, fmt, full, Amount, PersianDate } from "./locale.jsx";
import { month, lastDay } from "./real.mjs";
import { shiftMonth, paid } from "./payments.mjs";
import "./experience.css";
export const kinds = {
  Salary: ["حقوق", "💵", "#67e5ac"],
  Freelance: ["پروژه", "💻", "#8fb8ff"],
  Yield: ["سود", "📈", "#bd9aff"],
  Extra: ["سایر درآمدها", "💰", "#ffce7d"],
  Groceries: ["خواربار", "🛒", "#65d8ec"],
  Dining: ["رستوران", "🍽️", "#ffb972"],
  Housing: ["مسکن", "🏠", "#b39dfe"],
  Transport: ["رفت‌وآمد", "🚗", "#ff838d"],
  Health: ["سلامت", "💊", "#63dab0"],
  Coffee: ["کافه", "☕", "#deb283"],
  Shopping: ["خرید", "🛍️", "#f394ce"],
  Other: ["سایر", "🧾", "#8faafe"],
};
const incomes = Object.keys(kinds).slice(0, 4),
  expenses = Object.keys(kinds).slice(4);
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const number = (n) => Math.round(n).toLocaleString("fa-IR"),
  short = (n) =>
    Math.abs(n) >= 1e9
      ? fa(+(n / 1e9).toFixed(2)) + " میلیارد"
      : Math.abs(n) >= 1e6
        ? fa(+(n / 1e6).toFixed(2)) + " م"
        : number(n);
const label = (d) => fmt(d, { month: "long" }) + " " + fa(month(d).slice(0, 4));
const byType = (t, inc) =>
  inc
    ? incomes.includes(t.type)
      ? t.type
      : "Extra"
    : expenses.includes(t.type)
      ? t.type
      : "Other";
const total = (tx, key, inc) =>
  sum(
    tx.filter((t) => t.amount > 0 === inc && (!key || byType(t, inc) === key)),
    (t) => Math.abs(t.amount),
  );
const parts = (tx, date) => tx.filter((t) => month(t.date) === month(date));
export function accounts(d, today) {
  const rows = d.assets
    .filter((a) => a.type === "Cash")
    .map((a, i) => ({
      id: a.id || "cash-" + i,
      name: a.name,
      icon: "🏦",
      color: ["#889dff", "#f1bd61", "#73cfde"][i % 3],
      value: a.value,
      asset: a,
    }));
  const wallet = {
    id: "wallet",
    name: "کیف پول",
    icon: "👛",
    color: "#efb871",
    value:
      ledger(d.book).cash -
      sum(d.loans, (l) => paid(l, today, "personal") + upfront(l)),
  };
  const list = [wallet, ...rows];
  for (let t of d.tx)
    (list.find((x) => x.id === t.account) || wallet).value += t.amount;
  for (let t of d.transfers || []) {
    const from = list.find((a) => a.id === t.from) || wallet,
      to = list.find((a) => a.id === t.to) || wallet;
    from.value -= t.amount;
    to.value += t.amount;
  }
  return list;
}
export function MonthSwitch({ date, set, today }) {
  return (
    <div className="monthSwitch">
      <h1>{label(date)}</h1>
      <button aria-label="ماه قبل" onClick={() => set(shiftMonth(date, -1))}>
        <ChevronRight />
      </button>
      <button
        aria-label="ماه بعد"
        disabled={month(date) >= month(today)}
        onClick={() => set(shiftMonth(date, 1))}
      >
        <ChevronLeft />
      </button>
    </div>
  );
}
function Orb({ icon, color, pct = 0, small = false }) {
  return (
    <span
      className={"orb" + (small ? " miniOrb" : "")}
      style={{ "--tone": color, "--arc": Math.min(100, pct * 100) + "%" }}
    >
      <span>{icon}</span>
    </span>
  );
}
function Group({ name, amount, children, plus, add }) {
  const [show, toggle] = useState(true);
  return (
    <div className="cluster">
      <button
        className="clusterTitle"
        aria-expanded={show}
        onClick={() => toggle(!show)}
      >
        <b>{name}</b>
        <ChevronDown />
        <span className="money">{number(amount)}</span>
      </button>
      {show && (
        <div className="orbs">
          {children}
          {add && (
            <button className="orbItem addOrb" aria-label={plus} onClick={add}>
              <span>
                <Plus />
              </span>
              <small>{plus}</small>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
export function Board({
  transfer,
  d,
  tx,
  date,
  today,
  quick,
  inspect,
  accounts,
  nav,
  addCash,
  hide,
  mask,
}) {
  const rows = parts(tx, date),
    income = total(rows, null, true),
    expense = total(rows, null, false),
    reserve = sum(d.loans, (l) => cashLeft(l) - paid(l, today, "reserve"));
  const gesture = useRef(),
    ghost = useRef(),
    block = useRef(false);
  function start(e, info) {
    block.current = false;
    if (
      e.button !== 0 ||
      (!e.target.closest(".orb") && e.pointerType === "touch")
    )
      return;
    block.current = false;
    gesture.current = {
      ...info,
      x: e.clientX,
      y: e.clientY,
      el: e.currentTarget,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    const g = gesture.current;
    if (
      !g ||
      (Math.hypot(g.x - e.clientX, g.y - e.clientY) < 9 && !block.current)
    )
      return;
    block.current = true;
    ghost.current.textContent = g.icon;
    ghost.current.style.cssText =
      "display:grid;left:" + e.clientX + "px;top:" + e.clientY + "px";
    const dest = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-node]");
    if (dest !== g.dest) {
      g.dest?.classList.remove("receive");
      g.dest = dest;
      if (
        dest &&
        (dest.dataset.node !== g.node ||
          (g.node === "acc" && dest.dataset.id !== g.id))
      )
        dest.classList.add("receive");
    }
  }
  function finish(e, cancel = false) {
    let g = gesture.current;
    if (!g) return;
    gesture.current = null;
    ghost.current.style.display = "none";
    g.dest?.classList.remove("receive");
    if (cancel || !block.current || !g.dest) return;
    const other = g.dest.dataset;
    if (other.node === g.node) {
      if (g.node === "acc" && other.id !== g.id) transfer(g.id, other.id);
      return;
    }
    const acc = g.node === "acc" ? g.id : other.id,
      cat = g.node === "acc" ? other.id : g.id;
    quick(cat, acc);
  }
  function node(node, id, name, icon, color, value, pct = 0) {
    return (
      <button
        key={id}
        className="orbItem"
        data-node={node}
        data-id={id}
        onPointerDown={(e) => start(e, { node, id, icon })}
        onPointerMove={move}
        onPointerUp={(e) => finish(e)}
        onPointerCancel={(e) => finish(e, true)}
        onClick={(e) => {
          if (!block.current || e.detail === 0) inspect({ node, id });
          block.current = false;
        }}
      >
        <Orb icon={icon} color={color} pct={pct} />
        <small>{name}</small>
        <b className="money">
          {Math.abs(value) >= 1e9 ? short(value) : number(value)}
        </b>
      </button>
    );
  }
  function category(key, inc) {
    const [name, icon, color] = kinds[key],
      value = total(rows, key, inc),
      budget = d.budgets?.[month(date)]?.[key];
    return node(
      "cat",
      key,
      name,
      icon,
      color,
      value,
      value / (budget || (inc ? income : expense) || 1),
    );
  }
  return (
    <div className="board">
      <div ref={ghost} className="ghost" />
      <div className="boardMeta">
        <small>مبالغ به تومان</small>
        <button
          aria-label="نمایش یا پنهان کردن مبالغ"
          onClick={() => mask(!hide)}
        >
          {hide ? <EyeOff /> : <Eye />}
        </button>
      </div>
      <Group
        name="منابع درآمد"
        amount={income}
        plus="ثبت درآمد"
        add={() => quick("Salary")}
      >
        {incomes
          .filter(
            (k) => ["Salary", "Freelance"].includes(k) || total(rows, k, true),
          )
          .map((k) => category(k, true))}
      </Group>
      <Group
        name="حساب‌ها · امروز"
        amount={sum(accounts, (x) => x.value) + reserve}
        plus="حساب جدید"
        add={addCash}
      >
        {accounts.map((a) =>
          node("acc", a.id, a.name, a.icon, a.color, a.value),
        )}
        {!!reserve && (
          <button className="orbItem" onClick={() => nav(3)}>
            <Orb icon="💰" color="#70ddbc" />
            <small>ذخیره وام</small>
            <b className="money">{number(reserve)}</b>
          </button>
        )}
      </Group>
      <Group name="هزینه‌ها" amount={expense}>
        {expenses.map((k) => category(k, false))}
      </Group>
      <div className="hint">
        <ArrowLeftRight size={15} />
        برای ثبت سریع، حساب را روی دستهٔ هزینه بکشید.
      </div>
    </div>
  );
}
function Bars({ values, tones, labels, onPick, selected }) {
  let max = Math.max(1, ...values);
  return (
    <div className="pillbars" dir="ltr">
      {values.map((v, i) => (
        <button
          key={i}
          type="button"
          disabled={!onPick}
          aria-label={(labels?.[i] || "") + " " + number(v)}
          className={selected === i ? "chosen" : ""}
          style={{ "--tone": tones?.[i] || "#82e1c3" }}
          onClick={() => onPick?.(i)}
        >
          <i style={{ height: Math.max(4, (v / max) * 90) + "%" }} />
          {labels && <small>{labels[i]}</small>}
        </button>
      ))}
    </div>
  );
}
export function CashChart({ tx, today, date, set, nav }) {
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(date, i - 5)),
    rows = parts(tx, date);
  const data = months.map((m) => parts(tx, m));
  return (
    <div className="miniCharts">
      {[true, false].map((inc) => {
        const values = data.map((a) => total(a, null, inc)),
          color = inc ? "#77e4bd" : "#ff959d";
        return (
          <button
            key={String(inc)}
            className="spark"
            style={{ "--tone": color }}
            onClick={() => nav(1, true)}
          >
            <span>
              {inc ? <ArrowDownLeft /> : <ArrowUpLeft />}
              {inc ? "درآمد" : "هزینه"} {fmt(date, { month: "long" })}
            </span>
            <b className="money">{number(total(rows, null, inc))}</b>
            <span className="minibar money" dir="ltr">
              {values.map((v, i) => (
                <i
                  key={i}
                  className={month(months[i]) === month(date) ? "picked" : ""}
                  style={{
                    height:
                      Math.max(7, (100 * v) / Math.max(1, ...values)) + "%",
                  }}
                />
              ))}
            </span>
            <small>شش ماه تا {label(date)}</small>
          </button>
        );
      })}
    </div>
  );
}
export function Breakdown({ d, tx, date, set, today, inspect, save }) {
  const [budget, mode] = useState(false),
    [edit, select] = useState(null),
    [value, change] = useState("");
  const rows = parts(tx, date),
    all = total(rows, null, false),
    limits = d.budgets?.[month(date)] || {};
  const items = expenses
    .map((k) => [k, total(rows, k, false)])
    .sort((a, b) => b[1] - a[1]);
  return (
    <section className="breakdown">
      <MonthSwitch {...{ date, set, today }} />
      <div className="modebar">
        <button className={!budget ? "chosen" : ""} onClick={() => mode(false)}>
          سهم هزینه‌ها
        </button>
        <button className={budget ? "chosen" : ""} onClick={() => mode(true)}>
          بودجه ماهانه
        </button>
      </div>
      <div className="flex">
        <small>{budget ? "بودجه تعیین‌شده" : "کل هزینه‌ها"}</small>
        <b className="money">
          {number(budget ? sum(Object.values(limits), (x) => x) : all)} تومان
        </b>
      </div>
      {items.map(([key, v]) => {
        let [name, icon, color] = kinds[key],
          cap = limits[key],
          pct = v / (budget ? cap : all);
        if (!budget && !v) return null;
        return (
          <div className="catline" key={key}>
            <button
              onClick={() =>
                budget
                  ? (select(edit === key ? null : key), change(cap || ""))
                  : inspect({ node: "cat", id: key })
              }
            >
              <Orb icon={icon} color={color} small />
              <span>
                <b>{name}</b>
                <small className="money">
                  {number(v)}
                  {budget && cap ? " از " + number(cap) : ""}
                </small>
              </span>
              <b className="money">
                {budget && !cap
                  ? "تعیین سقف"
                  : fa(+(pct * 100).toFixed(1)) + "٪"}
              </b>
              {budget ? <Pencil /> : <ChevronLeft />}
            </button>
            <div>
              <i
                style={{
                  width: Math.min(100, (pct || 0) * 100) + "%",
                  background: budget && v > cap ? "#ff838d" : color,
                }}
              />
            </div>
            {budget && edit === key && (
              <div className="cap">
                <Amount
                  label="سقف ماهانه به تومان"
                  value={value}
                  change={change}
                />
                <button
                  className="secondary"
                  onClick={() => {
                    let next = { ...limits };
                    if (value > 0) next[key] = value;
                    else delete next[key];
                    save({
                      ...d,
                      budgets: { ...d.budgets, [month(date)]: next },
                    });
                    select(null);
                  }}
                >
                  {value > 0 ? "ذخیره سقف" : "حذف سقف"}
                </button>
              </div>
            )}
          </div>
        );
      })}
      {!budget && !all && <p>هنوز هزینه‌ای برای این ماه ثبت نشده است.</p>}
    </section>
  );
}
export function Detail({
  transfer,
  info,
  d,
  tx,
  accounts,
  date,
  set,
  today,
  close,
  quick,
  list,
  edit,
}) {
  const { id, node } = info,
    acc = node === "acc" ? accounts.find((x) => x.id === id) : null;
  if (!acc && !kinds[id]) return null;
  const inc = incomes.includes(id),
    [name, icon, color] = acc ? [acc.name, acc.icon, acc.color] : kinds[id];
  const matches = (
    acc
      ? [...d.tx, ...ledger(d.book).movements].sort((a, b) =>
          b.date.localeCompare(a.date),
        )
      : tx
  ).filter((t) =>
    acc
      ? (accounts.some((x) => x.id === t.account) ? t.account : "wallet") === id
      : t.amount > 0 === inc && byType(t, inc) === id,
  );
  const rows = parts(matches, date),
    months = Array.from({ length: 6 }, (_, i) => shiftMonth(date, i - 5));
  const values = months.map((m) =>
    sum(parts(matches, m), (t) => Math.abs(t.amount)),
  );
  let amount = acc ? acc.value : values.at(-1),
    highest = Math.max(0, ...rows.map((x) => Math.abs(x.amount)));
  return (
    <div
      className="overlay detailLayer"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div role="dialog" aria-modal="true" className="detail">
        <div className="flex">
          <button onClick={close} aria-label="بازگشت">
            <ChevronRight />
          </button>
          <Orb icon={icon} color={color} small />
          <h2>{name}</h2>
          {acc?.asset && (
            <button
              onClick={() => {
                close();
                edit("assets", acc.asset);
              }}
            >
              <Pencil />
              ویرایش
            </button>
          )}
        </div>
        <MonthSwitch {...{ date, set, today }} />
        <div className="detailTotal">
          <small>
            {acc ? "موجودی امروز" : inc ? "درآمد ماه" : "هزینه ماه"}
          </small>
          <strong className="money">{number(amount)}</strong> تومان
        </div>
        {acc && <small>مجموع گردش ماهانه · تومان</small>}
        <Bars
          values={values}
          tones={values.map(() => color)}
          labels={months.map((m) => fmt(m, { month: "long" }))}
          onPick={(i) => set(months[i])}
          selected={5}
        />
        <div className="flex">
          {(acc ? ["Salary", "Groceries"] : [id]).map((k) => (
            <button
              className="primary"
              key={k}
              onClick={() => {
                close();
                quick(k, acc?.id);
              }}
            >
              <Plus />
              {incomes.includes(k) ? "ثبت درآمد" : "ثبت هزینه"}
            </button>
          ))}
        </div>
        {acc && accounts.length > 1 && (
          <button
            className="secondary"
            onClick={() => transfer(id, accounts.find((a) => a.id !== id).id)}
          >
            <ArrowLeftRight />
            انتقال بین حساب‌ها
          </button>
        )}
        {acc && (
          <Moves
            d={d}
            accounts={accounts}
            edit={edit}
            account={id}
            date={date}
          />
        )}
        <div className="twoStats">
          <div>
            <small>میانگین تراکنش</small>
            <b className="money">
              {number(values.at(-1) / (rows.length || 1))}
            </b>
          </div>
          <div>
            <small>بزرگ‌ترین تراکنش</small>
            <b className="money">{number(highest)}</b>
          </div>
        </div>
        <h2>تراکنش‌های ماه</h2>
        {list(rows)}
      </div>
    </div>
  );
}
export function Moves({ d, accounts, edit, account, date }) {
  const rows = (d.transfers || [])
    .filter(
      (t) =>
        !account ||
        ((t.from === account || t.to === account) &&
          month(t.date) === month(date)),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const name = (id) => accounts.find((a) => a.id === id)?.name || "کیف پول";
  return rows.length ? (
    <details className="payments">
      <summary>
        انتقال بین حساب‌ها <ChevronDown />
      </summary>
      {rows.map((t, i) => (
        <button
          className="row flex"
          key={i}
          onClick={() => edit("transfers", t)}
        >
          <div>
            {name(t.from)} ← {name(t.to)}
            <small>{full(t.date)}</small>
          </div>
          <b className="money">{number(t.amount)}</b>
        </button>
      ))}
    </details>
  ) : null;
}
export function Entry({ modal, open, accounts, today, error, remove }) {
  const { a, income, index } = modal,
    moving = modal.k === "transfers";
  const set = (patch) => open({ ...modal, a: { ...a, ...patch } });
  const [voice, say] = useState(""),
    rec = useRef();
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  useEffect(() => () => rec.current?.abort(), []);
  function listen() {
    if (rec.current) {
      rec.current.stop();
      return;
    }
    const r = new Speech();
    rec.current = r;
    r.lang = "fa-IR";
    r.interimResults = false;
    r.onstart = () => say("در حال شنیدن… مبلغ را به تومان بگویید.");
    r.onerror = () => say("صدا دریافت نشد. مبلغ را با صفحه‌کلید وارد کنید.");
    r.onend = () => {
      rec.current = null;
    };
    r.onresult = (e) => {
      let phrase = e.results[0][0].transcript;
      let m = phrase
        .replace(/[۰-۹]/g, (n) => "۰۱۲۳۴۵۶۷۸۹".indexOf(n))
        .replace(/[٬,]/g, "")
        .match(/([0-9]+)\s*(هزار|میلیون|میلیارد)?/);
      if (!m || phrase.match(/[۰-۹0-9]+/g)?.length > 1) {
        say("مبلغ تشخیص داده نشد. عدد را وارد کنید.");
        return;
      }
      let v =
        +m[1] *
        ({ هزار: 1000, میلیون: 1000000, میلیارد: 1000000000 }[m[2]] || 1);
      set({ amount: v });
      say("«" + phrase + "» · پیش از ذخیره مبلغ را بررسی کنید.");
    };
    r.start();
  }
  const [name, icon, color] = kinds[a.type] || kinds.Other;
  const account = accounts.find((x) => x.id === a.account) || accounts[0];
  const current = Math.abs(a.amount) || "";
  function tap(n) {
    let t = String(current);
    let v = n === "del" ? t.slice(0, -1) : t + n;
    if (v.length <= 15) set({ amount: +v || "" });
  }
  function picker(key, label) {
    let item = accounts.find((x) => x.id === a[key]) || accounts[0];
    return (
      <label>
        <Orb small icon={item.icon} color={item.color} />
        <span>{item.name}</span>
        <ChevronDown />
        <select
          aria-label={label}
          value={item.id}
          onChange={(e) => set({ [key]: e.target.value })}
        >
          {accounts.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <div className="sheetHeader">
        <button type="button" aria-label="بستن" onClick={() => open(null)}>
          <X />
        </button>
        {moving ? (
          <b>انتقال بین حساب‌ها</b>
        ) : (
          <div className="modebar">
            {["هزینه", "درآمد"].map((title, i) => (
              <button
                key={title}
                type="button"
                className={!!i === income ? "chosen" : ""}
                onClick={() =>
                  open({
                    ...modal,
                    income: !!i,
                    a: { ...a, type: i ? "Salary" : "Groceries" },
                  })
                }
              >
                {title}
              </button>
            ))}
          </div>
        )}
        <button
          type="submit"
          aria-label={moving ? "ذخیره انتقال" : "ذخیره تراکنش"}
          className="primary"
        >
          <Check />
        </button>
      </div>
      {moving ? (
        <div className="route">
          {picker("from", "حساب مبدأ")}
          <ArrowLeft />
          {picker("to", "حساب مقصد")}
        </div>
      ) : (
        <div
          className="route"
          style={{ flexDirection: income ? "row-reverse" : "row" }}
        >
          <label>
            <Orb small icon={account.icon} color={account.color} />
            <span>{account.name}</span>
            <ChevronDown />
            <select
              aria-label="حساب تراکنش"
              value={account.id}
              onChange={(e) => set({ account: e.target.value })}
            >
              {accounts.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <ArrowLeft />
          <label>
            <Orb small icon={icon} color={color} />
            <span>{name}</span>
            <ChevronDown />
            <select
              aria-label="دسته‌بندی"
              value={a.type}
              onChange={(e) => set({ type: e.target.value })}
            >
              {[...new Set([...(income ? incomes : expenses), a.type])].map(
                (k) => (
                  <option key={k} value={k}>
                    {kinds[k]?.[0] || "سایر"}
                  </option>
                ),
              )}
            </select>
          </label>
        </div>
      )}
      <div className="bigAmount">
        <Amount
          label="مبلغ"
          value={current}
          change={(amount) => set({ amount })}
        />
        <span>تومان</span>
        {Speech && (
          <button
            type="button"
            title="ورود صوتی مبلغ با سرویس مرورگر"
            aria-label="ورود صوتی مبلغ"
            onClick={listen}
          >
            <Mic />
          </button>
        )}
      </div>
      {voice && <small>{voice}</small>}
      <div className="entryRows">
        <PersianDate
          label="تاریخ"
          today={today}
          value={a.date}
          change={(date) => set({ date })}
        />
        {!moving && (
          <label>
            نام
            <input
              aria-label="نام"
              placeholder={name + " (اختیاری)"}
              value={a.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </label>
        )}
      </div>
      {error && (
        <p className="red" role="alert">
          {error}
        </p>
      )}
      <div className="keypad" dir="ltr">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, "000", 0, "del"].map((n) => (
          <button key={n} type="button" onClick={() => tap(n)}>
            {n === "del" ? <Delete /> : fa(n)}
          </button>
        ))}
      </div>
      {index >= 0 && (
        <button className="red removeTx" type="button" onClick={remove}>
          {moving ? "حذف انتقال" : "حذف تراکنش"}
        </button>
      )}
    </>
  );
}
export function Holding({ t, market, edit, children, kind }) {
  const symbols = {
    Gold: "🪙",
    Currency: "💵",
    Crypto: "₿",
    Cash: "🏦",
    Stocks: "📊",
    Property: "🏠",
    Other: "💼",
  };
  const values = Object.entries(market.history[t.symbol] || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([, v]) => v);
  const min = Math.min(...values),
    span = Math.max(...values) - min || 1;
  return (
    <details className="holdingRow">
      <summary>
        <Orb small color="#c3b0ff" icon={symbols[t.type]} />
        <div>
          <b>{t.name}</b>
          <small>{kind}</small>
        </div>
        {values.length > 1 && (
          <svg
            className="tinytrend money"
            aria-label="روند سی قیمت پایانی اخیر"
            viewBox="0 0 90 36"
          >
            <polyline
              points={values
                .map(
                  (v, i) =>
                    (i * 88) / (values.length - 1) +
                    1 +
                    "," +
                    (32 - ((v - min) * 28) / span),
                )
                .join(" ")}
              fill="none"
              stroke={values.at(-1) >= values[0] ? "#7be0c1" : "#ff989e"}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        <div className="money">
          <b>{number(t.value)}</b>
          <small dir="ltr" className={t.value >= t.cost ? "green" : "red"}>
            {t.value > t.cost ? "+" : ""}
            {number(t.value - t.cost)}
          </small>
        </div>
        <ChevronDown />
      </summary>
      <div className="flex">
        <small>{full(t.date)}</small>
        <button className="link" onClick={edit}>
          <Pencil />
          ویرایش دارایی
        </button>
      </div>
      {children}
    </details>
  );
}
export function ReturnChart({ l, at, real, end, manual }) {
  const nominal = held(l) - invested(l) - charges(l),
    max = Math.max(1, Math.abs(nominal), Math.abs(real || 0));
  return (
    <div className="returnChart">
      {[
        ["سود اسمی امروز", nominal],
        ["سود واقعی " + (manual ? "فرضی" : "تا " + full(end)), real],
      ].map(([label, n], i) => (
        <div key={i}>
          <div className="flex">
            <small>{label}</small>
            <b className="money" dir="ltr">
              {n == null ? "—" : (n > 0 ? "+" : "") + number(n)}
            </b>
          </div>
          <div className="scale money">
            <i
              style={{
                width: (Math.abs(n || 0) * 100) / max + "%",
                background: n < 0 ? "#ff959b" : i ? "#bea6ff" : "#78e7c3",
              }}
            />
          </div>
        </div>
      ))}
      <small>مبالغ به تومان · سود واقعی به قدرت خرید ماه دریافت وام</small>
    </div>
  );
}
