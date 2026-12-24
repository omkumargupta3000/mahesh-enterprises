import test from "node:test";
import assert from "node:assert/strict";
import {formatRupees,formatPaise,rupeesForCsv,rupeesToPaise} from "../src/lib/money.js";
test("all rupee displays and CSV amounts use at most two decimal places",()=>{
  assert.equal(formatRupees(120000.5),"₹1,20,000.50");
  assert.equal(formatPaise(12345),"₹123.45");
  assert.equal(rupeesForCsv(1200),"12.00");
  assert.equal(formatPaise(null),"—");
  assert.equal(rupeesToPaise("123.45"),12345);
  assert.equal(rupeesToPaise("0.10"),10);
  for(const bad of ["1.005","0","-1","1e2",""])assert.equal(rupeesToPaise(bad),null);
});
