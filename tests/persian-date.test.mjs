import { test } from "node:test";
import assert from "node:assert/strict";
import { persianParts, persianToISO, persianMonthLength, addDays, iranToday, persianDateLabel, isISODate } from "../shared/lib/persian-date.ts";
test("Nowruz and Persian leap day convert to stable ISO API dates", () => {
  assert.equal(persianToISO(1404, 1, 1), "2025-03-21");
  assert.equal(persianToISO(1403, 12, 30), "2025-03-20");
  assert.equal(persianToISO(1399, 12, 30), "2021-03-20");
  assert.equal(persianMonthLength(1403, 12), 30); assert.equal(persianMonthLength(1404, 12), 29);
});
test("invalid Esfand and invalid month/day are rejected", () => {
  for (const parts of [[1404,12,30],[1405,7,31],[1405,0,1],[1405,13,1],[1405,1,0]]) assert.throws(() => persianToISO(...parts), RangeError);
});
test("all days around leap years round trip without shifting timezone", () => {
  for (const year of [1399,1400,1403,1404,1405]) for (let month = 1; month <= 12; month++) for (let day = 1; day <= persianMonthLength(year,month); day++) assert.deepEqual(persianParts(persianToISO(year,month,day)), { year, month, day });
});
test("Iran today switches at Iran midnight independently of host timezone", () => {
  assert.equal(iranToday(new Date("2026-11-10T20:29:59Z")), "2026-11-10"); assert.equal(iranToday(new Date("2026-11-10T20:30:00Z")), "2026-11-11");
});
test("next-day minimum crosses Nowruz and renders Persian text", () => {
  assert.equal(addDays("2025-03-20",1), "2025-03-21"); assert.match(persianDateLabel("2025-03-21"), /فروردین/); assert.equal(persianDateLabel(""), "");
});
test("invalid dates from URLs do not render as calendar dates", () => {
  assert.equal(isISODate("2026-02-30"), false);
  assert.equal(isISODate("not-a-date"), false);
  assert.equal(persianDateLabel("not-a-date"), "");
  assert.equal(isISODate("2026-11-10"), true);
});
