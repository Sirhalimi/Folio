import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  plan,
  contract,
  charges,
  example,
  validate,
  shiftMonth,
  settlement,
  schedule,
} from "./payments.mjs";
import { close, indexRatio } from "./real.mjs";
const l = example("2026-12-28"),
  r = 0.23 / 12,
  rows = plan(l);
assert.equal(rows[0].amount, Math.round((50e6 * r) / (1 - (1 + r) ** -12)));
assert.equal(rows.at(-1).amount, 4703818);
assert.equal(rows.at(-1).due, "2026-12-28");
assert.equal(contract(l), 56445794);
assert.equal(contract({ ...l, apr: 0 }), 50e6);
assert.equal(charges({ ...l, monthlyFee: 10000, upfront: 500000 }), 7065794);
assert.equal(contract({ ...l, method: "flat", apr: 24 }), 62e6);
assert.ok(validate({ ...l, usdCost: 26e6 }, "2026-12-28"));
assert.ok(validate({ ...l, apr: "" }, "2026-12-28"));
const today = {
  ...l,
  date: "2026-12-28",
  firstDue: shiftMonth("2026-12-28", 1),
  payments: [],
};
assert.equal(plan(today)[0].due, "2027-01-27");
assert.equal(plan(today).at(-1).due, "2027-12-28");
assert.equal(
  plan({ ...today, firstDue: "2027-02-10", dayBasis: "actual" })[0].interest,
  Math.round((50e6 * 0.23 * 44) / 365),
);
for (const method of ["annuity", "principal", "flat"])
  for (const term of [1, 6, 12, 60])
    for (const dayBasis of ["monthly", "actual"]) {
      const flow = plan({ ...today, method, term, dayBasis, monthlyFee: 120 });
      assert.equal(flow.at(-1).balance, 0);
      assert.equal(
        flow.reduce((s, x) => s + x.principal, 0),
        50e6,
      );
      for (const x of flow)
        assert.equal(x.amount, x.before - x.balance + x.interest + 120);
    }
const history = JSON.parse(readFileSync("closing.json")),
  cpi = JSON.parse(readFileSync("snapshot.json")).cpi,
  end = "2026-11-21";
const ratio = (a, b) => indexRatio(cpi, a, b);
assert.equal(close(l, l.date, history).value, 50e6);
const value = close(l, end, history).value;
assert.equal(value, 83655333);
assert.equal(ratio(l.date, end), 797.52 / 469.36);
const result = settlement(l, value, end, ratio);
assert.equal(Math.round(result.realPaid), 34280540);
assert.equal(result.remaining, 9407634);
assert.equal(Math.round(result.real), 9416045);
assert.equal(result.nominal, 27209539);
assert.equal(schedule(l, "2026-12-28", ratio).length, 12);
console.log("Loan audit passed");
