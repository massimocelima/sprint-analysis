import assert from "node:assert";
import test from "node:test";
import {
  addDays,
  addMonths,
  daysNeeded,
  monthDays,
  nextMonday,
  planSessions,
  spreadDays,
  twoWeeks,
  weekday,
  weekly,
} from "./planning.js";

const session = (focus, i) => ({ day: `Day ${i + 1}`, focus, warmup: "w", drills: [], sprints: "s", cooldown: "c" });
const plan = {
  retest: "film it",
  weeks: [{ sessions: ["a", "b", "c"].map(session) }, { sessions: ["d", "e", "f"].map(session) }],
};

test("days and months", () => {
  assert.strictEqual(weekday("2026-12-17"), "Thu");
  assert.strictEqual(addDays("2026-12-31", 1), "2027-01-01");
  assert.strictEqual(addDays("2026-10-03", 2), "2026-10-05"); // over a clock change in Australia
  assert.strictEqual(nextMonday("2026-12-17"), "2026-12-21");
  assert.strictEqual(nextMonday("2026-12-21"), "2026-12-21");
  assert.strictEqual(addMonths("2026-12", 1), "2027-01");
  assert.strictEqual(addMonths("2027-01", -1), "2026-12");
});

test("a weekly session repeats on the same day until the end day", () => {
  assert.deepStrictEqual(weekly("2026-12-22", "2027-01-12"), ["2026-12-22", "2026-12-29", "2027-01-05", "2027-01-12"]);
  assert.deepStrictEqual(weekly("2026-12-22", "2027-01-11"), ["2026-12-22", "2026-12-29", "2027-01-05"]);
  assert.deepStrictEqual(weekly("2026-12-22", "2026-12-01"), []);
  assert.strictEqual(weekly("2026-12-22", "2030-01-01").length, 53);
});

test("a month shows whole weeks", () => {
  for (const month of ["2026-12", "2027-02", "2026-11", "2028-02"]) {
    const days = monthDays(month);
    assert.strictEqual(days.length % 7, 0);
    assert.strictEqual(weekday(days[0]), "Mon");
    assert.ok(days[0] <= `${month}-01` && days.at(-1).slice(0, 7) >= month);
    assert.ok(days.length <= 42);
  }
  assert.strictEqual(monthDays("2027-02").length, 28); // starts on a Monday, 28 days
});

test("two weeks start on the Monday of the day", () => {
  for (const day of ["2026-12-21", "2026-12-24", "2026-12-27"]) {
    const days = twoWeeks(day);
    assert.deepStrictEqual([days.length, days[0], days.at(-1)], [14, "2026-12-21", "2027-01-03"]);
  }
});

test("a plan goes on the training days, in order", () => {
  const got = planSessions(plan, "2026-12-21", ["Mon", "Wed", "Fri"]).map((s) => `${s.focus} ${s.date}`);
  assert.deepStrictEqual(got, [
    "a 2026-12-21",
    "b 2026-12-23",
    "c 2026-12-25",
    "d 2026-12-28",
    "e 2026-12-30",
    "f 2027-01-01",
  ]);
  // a start in the middle of the week: each plan week still has all its sessions
  const thu = planSessions(plan, "2026-12-17", ["Mon", "Wed", "Fri"]);
  assert.deepStrictEqual(thu.map((s) => s.date).slice(0, 3), ["2026-12-18", "2026-12-21", "2026-12-23"]);
  assert.strictEqual(thu.at(-1).retest, "film it");
  assert.deepStrictEqual([thu[0].strength, thu[0].place], [[], ""]); // the store does not take undefined
  assert.strictEqual(daysNeeded(plan), 3);
  // a field session and a gym session on one day
  const both = {
    retest: "",
    weeks: [{ sessions: ["a", "b"].flatMap((f, i) => [session(f, i), session(`${f} gym`, i)]) }],
  };
  assert.strictEqual(daysNeeded(both), 2);
  assert.deepStrictEqual(
    planSessions(both, "2026-12-21", ["Mon", "Thu"]).map((s) => `${s.focus} ${s.date}`),
    ["a 2026-12-21", "a gym 2026-12-21", "b 2026-12-24", "b gym 2026-12-24"],
  );
  for (let n = 1; n <= 7; n++) assert.strictEqual(spreadDays(n).length, n);
});
