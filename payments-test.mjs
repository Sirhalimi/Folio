import assert from "node:assert/strict";
import {
  shiftMonth,
  validate,
  schedule,
  settlement,
  contract,
  paid,
} from "./payments.mjs";
import { indexRatio } from "./real.mjs";
import fs from "node:fs";
const { cpi } = JSON.parse(fs.readFileSync("snapshot.json")),
  ratio = (a, b) => indexRatio(cpi, a, b);
let date = "2026-07-01",
  today = "2026-12-28",
  end = "2026-11-21";
let l = {
  date,
  term: 12,
  firstDue: shiftMonth(date, 1),
  principal: 100e6,
  fees: 8e6,
  gold: 50e6,
  payments: [],
};
const post = (date, amount, source = "personal") => ({ date, amount, source });
const value = 68841000;
const calc = () => settlement(l, value, end, ratio);
const near = (a, b) => assert(Math.abs(a - b) < 0.001);
const f = 797.52 / 676.9;
assert.equal(shiftMonth("2026-09-22", 1), "2026-10-22");
assert.equal(shiftMonth("2026-09-22", 6), "2027-03-20");
assert.equal(shiftMonth("2026-09-22", 7), "2027-04-20");
assert.equal(validate(l, today), "");
assert.equal(
  schedule({ ...l, term: 7 }, today, ratio).reduce((s, x) => s + x.amount, 0),
  108e6,
);
near(calc().real, 10841000 / f);
l.payments = [1, 2, 3].map((i) => post(shiftMonth(date, i), 9e6));
let s = calc();
near(s.realPaid, 9e6 * 676.9 * (1 / 700.13 + 1 / 729.84 + 1 / 761.79));
near(s.real, 37841000 / f - s.realPaid);
assert.equal(s.remaining, 81e6);
l.payments = [post("2026-08-03", 4e6), post("2026-09-01", 7e6)];
let rows = schedule(l, today, ratio);
near(rows[0].real, (4e6 * 676.9) / 700.13 + (5e6 * 676.9) / 729.84);
assert.equal(rows[1].remaining, 7e6);
l.payments = [post("2026-08-03", 9e6, "reserve")];
near(calc().real, 10841000 / f);
assert.equal(calc().cash, 41e6);
l.payments.push(post("2026-12-24", 9e6));
assert.equal(calc().remaining, 99e6);
assert.equal(schedule(l, today, ratio)[1].real, null);
assert.equal(contract(l) - paid(l), 90e6);
l.payments = [post(end, 108e6)];
assert.equal(calc().remaining, 0);
near(calc().real, 10841000 / f);
for (const payment of [
  post(end, 109e6),
  post(end, 51e6, "reserve"),
  post("2026-06-01", 1),
  post("2027-01-01", 1),
  post(end, 0),
])
  assert(validate({ ...l, payments: [payment] }, today));
assert(validate({ ...l, term: 601 }, today));
assert(validate({ ...l, regular: 10000000 }, today));
console.log(
  "Installments, partial payments, multiple months, source, cutoff, full payoff, and validation passed",
);
