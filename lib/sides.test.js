import assert from "node:assert/strict";
import { test } from "node:test";
import { newestRows, rowsBefore, verdict } from "./sides.js";
import { coachedTests, topThree } from "./topThree.js";

const day = (d) => new Date(2026, 9, 1 + d);
const jump = (left, right, d = 0) => ({ key: "one-leg", test: { createdAt: day(d), result: { left: { heightCm: left }, right: { heightCm: right } } } });
const one = (key, field) => (left, right, d = 0) => [
  { key: `${key}-left`, test: { side: "left", createdAt: day(0), result: { [field]: left } } },
  { key: `${key}-right`, test: { side: "right", createdAt: day(d), result: { [field]: right } } },
];
const [bridge, turn, shot] = [one("bridge", "reps"), one("turn", "seconds"), one("shot", "ballKmh")];
const row = (tests, key) => newestRows(tests).find((r) => r.key === key);
const say = (...tests) => verdict(newestRows(tests.flat()));

test("sides: the weaker leg has the lower number, or the slower time", () => {
  assert.equal(row([jump(14, 17)], "one-leg").weaker, "left");
  assert.equal(row(turn(2.6, 2.4), "turn").weaker, "left");
  assert.equal(row(turn(2.4, 2.6), "turn").weaker, "right");
  assert.equal(Math.round(row(bridge(18, 24), "bridge").pct), 25);
  assert.equal(row([jump(17, 17.2)], "one-leg").weaker, null, "even");
  assert.equal(row(bridge(0, 0), "bridge").pct, null);
  assert.equal(row(bridge(18, 24, 29), "bridge").apart, true, "the two tests are 29 days apart");
  assert.equal(row([bridge(18, 24)[0]], "bridge").pct, null, "one leg only");
});

test("sides: two tests must agree, and the kicking foot does not count", () => {
  assert.deepEqual(say(jump(14, 17), bridge(18, 24), turn(2.6, 2.5)), { side: "left", clear: true, text: "The left leg is weaker in 3 of 3 tests." });
  assert.equal(say(jump(14, 17)).clear, false, "one test");
  assert.equal(say(jump(14, 17), shot(60, 90)).clear, false);
  assert.equal(say(jump(16, 17), turn(2.6, 2.5)).clear, false, "small differences");
  assert.match(say(jump(14, 17), bridge(24, 18)).text, /do not agree/);
  assert.match(say(jump(17, 17), bridge(20, 20)).text, /about the same/);
  assert.match(say().text, /Test both legs/);
});

test("sides: the test before the newest one of each leg", () => {
  const t = (side, reps, d) => ({ side, createdAt: day(d), result: { reps } });
  const [, r] = rowsBefore({ bridge: [t("left", 24, 30), t("right", 24, 30), t("right", 24, 0), t("left", 12, 0)] });
  assert.deepEqual([r.left, r.right, r.weaker], [12, 24, "left"]);
  const noRight = { ...jump(15, 15, 20).test, result: { left: { heightCm: 15 }, right: null } };
  const [j] = rowsBefore({ "one-leg": [jump(17, 16, 30).test, noRight, jump(17, 15, 0).test] });
  assert.deepEqual([j.left, j.right], [17, 15], "not the test with one leg");
});

test("sides: a clear weaker leg is one point in the top 3, with the numbers of each test", () => {
  const leg = (heightCm) => ({ heightCm, kneeInDip: 0, kneeInLanding: 0, hipDrop: 0, lean: 2, holdSeconds: 2 });
  const lists = (right) => ({
    oneLegs: [{ createdAt: day(0), result: { left: leg(20), right: leg(26), diffPct: 23, weaker: "left" } }],
    bridges: [["left", 26], ["right", right]].map(([side, reps]) => ({
      side,
      createdAt: day(0),
      result: { reps, topAngle: 172, kneeAngle: 160, repSeconds: 2 },
    })),
  });
  const profile = { sex: "Male", equipment: [] };
  const find = (l) => topThree(coachedTests(profile, l), profile).priorities.filter((p) => /leg (is weaker|does more)/.test(p.title));
  const [p, ...more] = find(lists(34));
  assert.equal(more.length, 0);
  assert.equal(p.title, "The left leg is weaker");
  assert.match(p.numbers, /One-leg jump: .*left 20 cm.*\nOne-leg bridge: .*right 34 lifts/);
  assert.equal(p.drills[0], "Bulgarian split squat");
  assert.ok(!p.drills.includes("One-leg kettlebell deadlift"), "no kettlebell");
  assert.deepEqual(find(lists(26)).map((x) => x.title), ["One leg does more work"], "only the one-leg jump shows it");
});
