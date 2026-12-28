import assert from "node:assert/strict";
import {
  indexRatio,
  lastDay,
  close,
  loanResult,
  returns,
  portfolio,
} from "./real.mjs";
import fs from "node:fs";
const { cpi } = JSON.parse(fs.readFileSync("snapshot.json")),
  history = JSON.parse(fs.readFileSync("closing.json"));
const start = "2026-07-01",
  end = lastDay("1405-08"),
  ratio = (a, b) => indexRatio(cpi, a, b),
  f = ratio(start, end);
assert.equal(end, "2026-11-21");
assert.equal(lastDay("1403-12"), "2025-03-20");
assert.equal(f, 797.52 / 676.9);
assert.equal(ratio(start, "2026-12-28"), null);
const l = {
  principal: 100e6,
  gold: 50e6,
  fees: 8e6,
  symbol: "geram18",
  quantity: 3,
  date: start,
};
const value = close(l, end, history).value;
assert.equal(value, 68841000);
const s = loanResult(l, value, f);
assert.equal(Math.round(s.real), 9201365);
assert(Math.abs(s.real - s.cashReal - s.goldReal - s.debtReal) < 0.0001);
assert.equal(Math.round(returns(100e6, 100e6, f).real), -15124386);
assert.equal(returns(100, 120, 1.2).real, 0);
assert.equal(close({ ...l, date: "2026-12-01" }, end, history), null);
assert.equal(close({ ...l, symbol: "missing" }, end, history), null);
const d = { assets: [], loans: [l], tx: [{ date: end, amount: 150e6 }] };
assert.equal(portfolio(d, start, end, history, ratio).real, s.real);
d.tx.push({ date: start, amount: 10e6 });
assert(
  Math.abs(
    portfolio(d, start, end, history, ratio).real - s.real - 10e6 * (1 / f - 1),
  ) < 0.01,
);
console.log("CPI, missing observations, loan, cash, dated flows passed");
