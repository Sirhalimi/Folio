import React, { useState as state } from "react";
import {
  Plus,
  X,
  Users,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
  Pencil,
} from "lucide-react";
import { Amount, PersianDate, full, fa } from "./locale.jsx";
import { ledger, shares, lines, problem } from "./ledger.mjs";
import "./ledger.css";
const money = (n) => Number(n).toLocaleString("fa-IR"),
  id = () => crypto.randomUUID();
function blank(split, today) {
  return {
    id: id(),
    split,
    date: today,
    title: "",
    amount: "",
    people: [
      { name: "من", share: "" },
      { name: "", share: "" },
    ],
    payer: 0,
    direction: -1,
    payments: [],
    category: "Dining",
  };
}
export function Ledger({ entries = [], save, today, start, clear }) {
  const [split, mode] = state(!!entries.find((e) => e.id === start)?.split),
    [draft, set] = state(() => entries.find((e) => e.id === start)),
    [pay, paying] = state(null),
    [error, warn] = state(""),
    [filter, filterBy] = state("باز"),
    [q, search] = state(""),
    [remove, ask] = state(null);
  const { items, due, owed } = ledger(entries);
  const close = () => {
    set(null);
    paying(null);
    ask(null);
    warn("");
    clear();
  };
  const commit = (e) => {
    const err = problem(e, today);
    if (err) return warn(err);
    save(
      entries.some((a) => a.id === e.id)
        ? entries.map((a) => (a.id === e.id ? e : a))
        : [e, ...entries],
    );
    close();
  };
  const patch = (o) => {
    set({ ...draft, ...o });
    warn("");
  };
  const update = (i, o) =>
    patch({
      people: draft.people.map((p, j) => (j === i ? { ...p, ...o } : p)),
    });
  const matches = (e) =>
    (e.title + " " + e.people.map((p) => p.name).join(" ")).includes(q.trim());
  const visible = items.filter(
    (x) =>
      matches(x.entry) &&
      (filter === "تسویه‌شده"
        ? !x.left
        : x.left > 0 &&
          (filter === "باز" ||
            (filter === "طلب‌ها" ? x.value > 0 : x.value < 0))),
  );
  const parts = draft && shares(draft);
  const tools = (e) => (
    <div className="bookTools">
      <button aria-label="ویرایش" onClick={() => set(e)}>
        <Pencil size={17} />
      </button>
      <button aria-label="حذف" onClick={() => ask({ e })}>
        <Trash2 size={17} />
      </button>
    </div>
  );
  const row = (x, inside = false) => {
    const e = x.entry,
      positive = x.value > 0;
    return (
      <div className="bookRow" key={e.id + "-" + x.index}>
        <div className="flex">
          <span className={"bookIcon " + (positive ? "green" : "red")}>
            {positive ? <ArrowDownLeft /> : <ArrowUpRight />}
          </span>
          <div className="bookName">
            <b>{x.name}</b>
            <small>
              {positive ? "طلب از او" : "بدهی به او"} ·{" "}
              {inside
                ? full(e.date)
                : (e.split ? "دنگ · " : "") + (e.title || full(e.date))}
            </small>
          </div>
          <b className={"money " + (positive ? "green" : "red")}>
            {x.left ? money(x.left) : "تسویه شد"}
          </b>
        </div>
        {e.due && !!x.left && (
          <small className={e.due < today ? "red" : ""}>
            {e.due < today ? "گذشته از " : ""}سررسید {full(e.due)}
          </small>
        )}
        {!!x.payments.length && (
          <details>
            <summary>
              سوابق تسویه · مبلغ اولیه{" "}
              <span className="money">{money(Math.abs(x.value))}</span>
            </summary>
            {x.payments.map((p) => (
              <div key={p.id} className="flex">
                <small>{full(p.date)}</small>
                <b className="money">{money(p.amount)}</b>
                <button aria-label="برگشت تسویه" onClick={() => ask({ e, p })}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </details>
        )}
        <div className="flex">
          {!inside && tools(e)}
          {!!x.left && (
            <button
              className="link"
              onClick={() => paying({ x, date: today, amount: x.left })}
            >
              {positive ? "ثبت دریافت" : "ثبت پرداخت"}
            </button>
          )}
        </div>
      </div>
    );
  };
  return (
    <div className="book">
      <div className="bookTabs">
        {[false, true].map((s) => (
          <button
            key={String(s)}
            className={s === split ? "active" : ""}
            onClick={() => {
              mode(s);
              search("");
            }}
          >
            {s ? "دنگ" : "بدهی‌ها و طلب‌ها"}
          </button>
        ))}
      </div>
      <div className="bookGrid">
        <div>
          <section className="bookTotal">
            <small>خالص حساب با دیگران · تومان</small>
            <h2 className={"money " + (due >= owed ? "green" : "red")}>
              {money(Math.abs(due - owed))}{" "}
              {due === owed ? "" : due > owed ? "طلب" : "بدهی"}
            </h2>
            <div className="bookTrack">
              <i
                style={{
                  width: (due + owed ? (100 * due) / (due + owed) : 0) + "%",
                }}
              />
              <i style={{ flex: due + owed ? 1 : 0 }} />
            </div>
            <div className="flex">
              {[due, owed].map((v, i) => (
                <button
                  key={i}
                  onClick={() => {
                    mode(false);
                    filterBy(i ? "بدهی‌ها" : "طلب‌ها");
                    search("");
                  }}
                >
                  <small>{i ? "بدهی من" : "طلب من"}</small>
                  <b className="money">{money(v)}</b>
                </button>
              ))}
            </div>
            <button
              className="primary"
              onClick={() => set(blank(split, today))}
            >
              <Plus />
              {split ? "ثبت دنگ" : "ثبت بدهی یا طلب"}
            </button>
          </section>
          <p>
            سهم شما در هزینه‌ها ثبت می‌شود. تسویه‌ها موجودی کیف پول را تغییر
            می‌دهند. مبالغ به تومان است.
          </p>
        </div>
        <section>
          <input
            type="search"
            placeholder="جست‌وجوی نام یا توضیح"
            aria-label="جست‌وجوی نام یا توضیح"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {!split && (
            <div className="bookFilters">
              {["باز", "طلب‌ها", "بدهی‌ها", "تسویه‌شده"].map((f) => (
                <button
                  key={f}
                  className={filter === f ? "active" : ""}
                  onClick={() => filterBy(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
          {split
            ? entries
                .filter((e) => e.split && matches(e))
                .map((e) => (
                  <article key={e.id}>
                    <div className="flex">
                      <h2>{e.title}</h2>
                      {tools(e)}
                    </div>
                    <small>
                      {full(e.date)} · پرداخت‌کننده {e.people[e.payer].name}
                    </small>
                    <div className="flex">
                      <b className="money">کل {money(e.amount)}</b>
                      <b className="money">سهم من {money(shares(e)[0])}</b>
                    </div>
                    <details>
                      <summary>سهم {fa(e.people.length)} نفر</summary>
                      {shares(e).map((v, i) => (
                        <div className="flex" key={i}>
                          {e.people[i].name}
                          <span className="money">{money(v)}</span>
                        </div>
                      ))}
                    </details>
                    {lines(e).map((x) => row(x, true))}
                  </article>
                ))
            : visible.map((x) => row(x))}
          {!(split
            ? entries.some((e) => e.split && matches(e))
            : visible.length) && (
            <div className="bookEmpty">
              <Users />
              <h2>
                {q
                  ? "نتیجه‌ای پیدا نشد"
                  : split
                    ? "هنوز دنگی ثبت نشده"
                    : "این فهرست خالی است"}
              </h2>
              <p>
                {split
                  ? "هزینه را مساوی یا با سهم دلخواه بین افراد تقسیم کنید."
                  : "بدهی یا طلب شخصی و ماندهٔ دنگ‌ها را اینجا پیگیری کنید."}
              </p>
            </div>
          )}
        </section>
      </div>
      {(draft || pay || remove) && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !document.querySelector("dialog[open]"))
              close();
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            onSubmit={(ev) => {
              ev.preventDefault();
              if (remove) {
                const { e, p } = remove;
                if (p)
                  commit({
                    ...e,
                    payments: e.payments.filter((t) => t.id !== p.id),
                  });
                else {
                  save(entries.filter((t) => t.id !== e.id));
                  close();
                }
                return;
              }
              if (pay) {
                const { x, date, amount } = pay;
                commit({
                  ...x.entry,
                  payments: [
                    ...x.entry.payments,
                    { id: id(), index: x.index, amount, date },
                  ],
                });
                return;
              }
              commit({
                ...draft,
                title: draft.title.trim(),
                people: draft.people.map((p) => ({
                  ...p,
                  name: p.name.trim(),
                })),
              });
            }}
          >
            <div className="flex">
              <h2>
                {remove
                  ? "تأیید حذف"
                  : pay
                    ? (pay.x.value > 0 ? "دریافت از " : "پرداخت به ") +
                      pay.x.name
                    : draft.split
                      ? "دنگ"
                      : "بدهی یا طلب"}
              </h2>
              <button type="button" aria-label="بستن" onClick={close}>
                <X />
              </button>
            </div>
            {remove ? (
              <p>
                {remove.p
                  ? "این تسویه و اثر آن روی کیف پول حذف شود؟"
                  : "این مورد همراه با همهٔ تسویه‌ها و اثر آن روی حساب‌ها حذف شود؟"}
              </p>
            ) : pay ? (
              <>
                <p>
                  مانده {money(pay.x.left)} تومان · تسویهٔ کامل یا بخشی از مبلغ
                </p>
                <Amount
                  label="مبلغ تسویه"
                  value={pay.amount}
                  change={(amount) => paying({ ...pay, amount })}
                />
                <PersianDate
                  label="تاریخ تسویه"
                  value={pay.date}
                  minDate={pay.x.entry.date}
                  today={today}
                  change={(date) => paying({ ...pay, date })}
                />
              </>
            ) : (
              <>
                {!!draft.payments.length && (
                  <p>
                    برای تغییر افراد یا جهت بدهی، ابتدا تسویه‌ها را از سوابق حذف
                    کنید.
                  </p>
                )}
                {!draft.split && (
                  <div className="switch">
                    {[-1, 1].map((v) => (
                      <button
                        type="button"
                        key={v}
                        disabled={!!draft.payments.length}
                        onClick={() => patch({ direction: v })}
                        className={draft.direction === v ? "active" : ""}
                      >
                        {v < 0 ? "بدهکارم" : "طلبکارم"}
                      </button>
                    ))}
                  </div>
                )}
                {!draft.split && (
                  <label>
                    نام شخص
                    <input
                      required
                      disabled={!!draft.payments.length}
                      value={draft.people[1].name}
                      onChange={(e) => update(1, { name: e.target.value })}
                    />
                  </label>
                )}
                <label>
                  {draft.split ? "عنوان هزینه" : "توضیح (اختیاری)"}
                  <input
                    required={draft.split}
                    value={draft.title}
                    onChange={(e) => patch({ title: e.target.value })}
                  />
                </label>
                <Amount
                  label="مبلغ کل (تومان)"
                  value={draft.amount}
                  change={(amount) => patch({ amount })}
                />
                {draft.split ? (
                  <>
                    <div className="switch">
                      {[false, true].map((v) => (
                        <button
                          type="button"
                          key={String(v)}
                          className={!!draft.custom === v ? "active" : ""}
                          onClick={() =>
                            patch({
                              custom: v,
                              people: draft.people.map((p, i) => ({
                                ...p,
                                share: parts[i],
                              })),
                            })
                          }
                        >
                          {v ? "سهم دلخواه" : "تقسیم مساوی"}
                        </button>
                      ))}
                    </div>
                    {draft.people.map((p, i) => (
                      <div className="bookPerson" key={i}>
                        {i ? (
                          <label>
                            نفر {fa(i + 1)}
                            <input
                              required
                              disabled={!!draft.payments.length}
                              value={p.name}
                              onChange={(e) =>
                                update(i, { name: e.target.value })
                              }
                            />
                          </label>
                        ) : (
                          <b>من</b>
                        )}
                        {draft.custom ? (
                          <Amount
                            label={"سهم نفر " + fa(i + 1)}
                            value={p.share}
                            change={(share) => update(i, { share })}
                          />
                        ) : (
                          <b className="money">{money(parts[i])}</b>
                        )}
                        {i > 0 &&
                          draft.people.length > 2 &&
                          !draft.payments.length && (
                            <button
                              type="button"
                              aria-label="حذف نفر"
                              onClick={() =>
                                patch({
                                  people: draft.people.filter(
                                    (_, j) => i !== j,
                                  ),
                                  payer:
                                    draft.payer === i
                                      ? 0
                                      : draft.payer > i
                                        ? draft.payer - 1
                                        : draft.payer,
                                })
                              }
                            >
                              <X size={17} />
                            </button>
                          )}
                      </div>
                    ))}
                    {draft.custom && (
                      <small>
                        باقی‌مانده برای تقسیم{" "}
                        {money(draft.amount - parts.reduce((a, b) => a + b, 0))}{" "}
                        تومان
                      </small>
                    )}
                    {!draft.payments.length && (
                      <button
                        type="button"
                        className="link"
                        onClick={() =>
                          patch({
                            people: [...draft.people, { name: "", share: 0 }],
                          })
                        }
                      >
                        <Plus size={17} />
                        افزودن نفر
                      </button>
                    )}
                    <label>
                      پرداخت‌کننده
                      <select
                        disabled={!!draft.payments.length}
                        value={draft.payer}
                        onChange={(e) => patch({ payer: +e.target.value })}
                      >
                        {draft.people.map((p, i) => (
                          <option key={i} value={i}>
                            {p.name || "نفر " + fa(i + 1)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      دستهٔ هزینه
                      <select
                        value={draft.category}
                        onChange={(e) => patch({ category: e.target.value })}
                      >
                        {Object.entries({
                          Dining: "رستوران",
                          Coffee: "کافه",
                          Transport: "رفت‌وآمد",
                          Groceries: "خواربار",
                          Housing: "مسکن",
                          Other: "سایر",
                        }).map(([k, n]) => (
                          <option key={k} value={k}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p>
                      {draft.payer
                        ? "فقط سهم شما به عنوان بدهی به پرداخت‌کننده ثبت می‌شود."
                        : "کل هزینه از کیف پول کم و سهم دیگران به طلب‌ها اضافه می‌شود."}
                    </p>
                  </>
                ) : (
                  <label className="bookCheck">
                    <input
                      type="checkbox"
                      checked={!!draft.move}
                      onChange={(e) => patch({ move: e.target.checked })}
                    />
                    {draft.direction > 0
                      ? "مبلغ را اکنون از کیف پول قرض دادم"
                      : "مبلغ را اکنون در کیف پول قرض گرفتم"}
                  </label>
                )}
                <PersianDate
                  label="تاریخ ثبت"
                  value={draft.date}
                  today={today}
                  change={(date) => patch({ date })}
                />
                <label className="bookCheck">
                  <input
                    type="checkbox"
                    checked={!!draft.due}
                    onChange={(e) =>
                      patch({ due: e.target.checked ? today : "" })
                    }
                  />
                  تعیین سررسید
                </label>
                {draft.due && (
                  <PersianDate
                    label="سررسید"
                    value={draft.due}
                    today={today}
                    maxDate="2099-12-31"
                    minDate={draft.date}
                    change={(due) => patch({ due })}
                  />
                )}
              </>
            )}
            {error && (
              <p className="red" role="alert">
                {error}
              </p>
            )}
            <button className="primary">
              {remove
                ? "حذف"
                : pay
                  ? "ثبت تسویه"
                  : draft.split
                    ? "ذخیرهٔ دنگ"
                    : "ذخیرهٔ بدهی یا طلب"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
