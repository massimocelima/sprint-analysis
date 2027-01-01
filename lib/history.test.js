import assert from "node:assert/strict";
import { test } from "node:test";
import { bridgeCoach, nextDrills, stuckNote } from "./coaching.js";
import { bridgeTargets } from "./bridge.js";
import { toISO, withSessions } from "./planning.js";
import { COACHES, historyOf, trends } from "./history.js";
import { coachedTests, topThree } from "./topThree.js";

const day = (d) => new Date(2026, 9, 1 + d, 17);
// tests: [day, miss], oldest first, all with the same fault
const past = (...tests) =>
  trends(tests.map(([d, miss]) => ({ at: day(d), faults: miss ? [{ key: "reps", side: "low", miss, top: true }] : [] })).reverse())[
    "reps low"
  ];

test("history: a fault that does not get better gets the next drill, and one that gets better keeps its drill", () => {
  assert.equal(past([0, 1]), undefined, "one test");
  assert.equal(past([0, 1], [21, 0.5]), undefined, "better");
  assert.equal(past([0, 1], [7, 1]), undefined, "too soon");
  assert.deepEqual(past([0, 1], [21, 0.95]), { tries: 1, stuckDays: 21, notDone: false }, "a little better can be chance");
  assert.deepEqual(past([0, 1], [7, 1], [14, 1]), { tries: 1, stuckDays: 14, notDone: false }, "2 weeks over 3 tests");
  assert.deepEqual(past([0, 1], [21, 1], [42, 1.2]), { tries: 2, stuckDays: 42, notDone: false });
  assert.deepEqual(past([0, 1], [21, 1], [42, 0.5]), { tries: 1, stuckDays: null, notDone: false }, "the second drill works: keep it");
  assert.equal(past([0, 1], [21, 0], [42, 1]), undefined, "it was good in between: start again");
});

test("history: the drills go round, and the text says when there is no new one", () => {
  assert.deepEqual(nextDrills(["a", "b", "c"], { tries: 1 }), ["b", "c", "a"]);
  assert.deepEqual(nextDrills(["a", "b"], undefined), ["a", "b"]);
  assert.deepEqual(nextDrills([], { tries: 1 }), []);
  assert.match(stuckNote(3, { tries: 1, stuckDays: 21 }), /3 weeks, so here is another drill/);
  assert.match(stuckNote(1, { tries: 1, stuckDays: 21 }), /no new drill/);
  assert.equal(stuckNote(3, { tries: 1, stuckDays: null }), undefined);
});

const bridge = (d, reps, side = "left") => ({
  id: `${side}${d}`,
  side,
  createdAt: day(d),
  result: { reps, topAngle: 172, kneeAngle: 160, repSeconds: 2 },
});
const athlete = { sex: "Male", equipment: ["Kettlebell", "Gym weights"] };

test("history: only older tests of the same leg count, and a test page and the top 3 give the same next drill", () => {
  const list = [bridge(42, 12), bridge(41, 30, "right"), bridge(21, 12), bridge(0, 16, "right"), bridge(0, 12)];
  assert.deepEqual(historyOf("bridges", list, list[0], athlete), { "reps low": { tries: 2, stuckDays: 42, notDone: false } });
  assert.deepEqual(historyOf("bridges", list, list.at(-1), athlete), {}, "the first test has no history");
  assert.deepEqual(historyOf("bridges", list, list[0], undefined), {}, "no profile");

  const first = bridgeCoach(list.at(-1).result, bridgeTargets(athlete), athlete).priorities[0].drills;
  const tests = coachedTests(athlete, { bridges: list });
  assert.deepEqual(tests.map((t) => t.key), ["bridge-left", "bridge-right"]);
  const own = tests[0].coaching.priorities[0];
  const [top] = topThree(tests).priorities;
  assert.equal(own.drills[0], first[2]);
  assert.equal(top.drills[0], first[2]);
  assert.match(own.note, /6 weeks/);
  assert.equal(top.note, own.note);
});

test("history: a drill that was on the calendar but not done is not a try", () => {
  const list = [bridge(21, 12), bridge(0, 12)];
  const session = (d, done, name = "Hamstring slides") => ({ date: toISO(day(d)), done, strength: [{ name }] });
  const past = (...sessions) => historyOf("bridges", list, list[0], { ...athlete, sessions })["reps low"];
  const tried = { tries: 1, stuckDays: 21, notDone: false };
  const notDone = { tries: 0, stuckDays: 21, notDone: true };
  assert.deepEqual(past(), tried, "no sessions: not known");
  assert.deepEqual(past(session(25, false)), tried, "only after the test: not known");
  assert.deepEqual(past(session(5, true), session(9, false)), tried);
  assert.deepEqual(past(session(5, false)), notDone);
  assert.deepEqual(past(session(5, true, "Plank")), notDone, "done, but no drill for this fault");

  const sessions = [session(5, false)];
  const [own] = coachedTests({ ...athlete, sessions }, { bridges: list })[0].coaching.priorities;
  assert.equal(own.drills[0], "Hamstring slides");
  assert.match(own.note, /Do this drill first/);
});

test("history: a hamstring that hurt in a session takes the risky drills out", () => {
  const sessions = [{ date: "2027-01-01", done: true, pain: "little", painWhere: "left hamstring" }];
  const drills = (p) => coachedTests(p, { bridges: [bridge(0, 12)] })[0].coaching.priorities[0]?.drills ?? [];
  assert.ok(drills(athlete).includes("Nordic curl"));
  assert.ok(!drills(withSessions(athlete, sessions, "2027-01-03")).includes("Nordic curl"));
});

test("history: every kind of test has a coach", () => {
  assert.deepEqual(
    Object.keys(COACHES).sort(),
    "bridges drops flying hops jumps longJumps oneLegs recordings repeats shots turns".split(" "),
  );
});
