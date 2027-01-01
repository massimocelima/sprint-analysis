import assert from "node:assert";
import test from "node:test";
import { BRIDGE_FIXES } from "./bridge.js";
import { REPEAT_FIXES } from "./repeat.js";
import { dropCoach, hopCoach, turnCoach } from "./coaching.js";
import { DROP_FIXES, dropTargets } from "./drop.js";
import { FLYING_FIXES } from "./flying.js";
import { HOP_FIXES, hopTargets } from "./hop.js";
import { JUMP_FIXES } from "./jump.js";
import { LONG_JUMP_FIXES } from "./longJump.js";
import { ONE_LEG_FIXES } from "./oneLeg.js";
import { SHOT_FIXES } from "./shot.js";
import { FIXES } from "./sprint.js";
import { CAUSES, coachedTests, topThree } from "./topThree.js";
import { TURN_FIXES, turnTargets } from "./turn.js";

const man = { sex: "Male" };
const knees = (cm) => ({ left: 0, right: cm });
const spring = (r) => ({ rsi: r.heightCm / 100 / (r.contactMs / 1000), kneesIn: knees(0), ...r });
const drop = (r) => ({ key: "drop", name: "Drop jump", coaching: dropCoach(spring(r), dropTargets(man)) });
const hop = (r) => ({ key: "hop", name: "10-5 hop test", coaching: hopCoach(spring(r), hopTargets(man)) });
const titles = (tests) => topThree(tests).priorities.map((p) => p.title);

test("each fault of a cause is real, and is in one cause only", () => {
  const fixes = {
    sprint: FIXES,
    jump: JUMP_FIXES,
    "one-leg": ONE_LEG_FIXES,
    drop: DROP_FIXES,
    hop: HOP_FIXES,
    flying: FLYING_FIXES,
    turn: TURN_FIXES,
    "long-jump": LONG_JUMP_FIXES,
    shot: SHOT_FIXES,
    bridge: BRIDGE_FIXES,
    repeat: REPEAT_FIXES,
  };
  const all = CAUSES.flatMap((c) => c.faults);
  assert.strictEqual(new Set(all).size, all.length);
  for (const f of all) {
    const [kind, key, side] = f.split(" ");
    assert.ok(fixes[kind]?.[key]?.[side], f);
  }
});

test("the same fault in two tests is one priority, with the numbers of both", () => {
  const long = { heightCm: 45, contactMs: 400 };
  const { priorities } = topThree([drop(long), hop(long)]);
  const springs = priorities.filter((p) => p.title === "Little spring in the feet");
  assert.strictEqual(springs.length, 1);
  assert.match(springs[0].numbers, /^Drop jump: .*\n10-5 hop test: /);
});

test("a cause that two tests show goes before one that a single test shows a bit more", () => {
  const fault = (key, side, cost) => ({ key, side, cost, miss: cost, title: key, fix: "", numbers: "", drills: [] });
  const t = (key, ...faults) => ({ key, name: key, coaching: { faults } });
  const turn = fault("stopSeconds", "high", 0.6);
  assert.deepStrictEqual(
    titles([t("turn-left", turn), t("drop", fault("rsi", "low", 0.5)), t("hop", fault("rsi", "low", 0.5))]),
    ["Little spring in the feet", "Slow braking and turning"],
  );
  // the left and the right foot of one test are not two proofs
  assert.deepStrictEqual(titles([t("turn-left", turn), t("turn-right", turn), t("drop", fault("rsi", "low", 0.7))]), [
    "Little spring in the feet",
    "Slow braking and turning",
  ]);
});

test("knees that fall in come first, and then no priority has a hard jump", () => {
  const low = { heightCm: 12, contactMs: 180 };
  const power = (tests) => topThree(tests).priorities.find((p) => p.title === "The legs need more power").drills;
  assert.strictEqual(power([drop(low)])[0], "Jump squat");
  const tests = [drop(low), hop({ ...low, kneesIn: knees(5) })]; // the knees are only a little off
  assert.strictEqual(titles(tests)[0], "Knees fall in");
  assert.ok(power(tests).length);
  for (const d of ["Jump squat", "Box jump", "Rebound jumps"]) assert.ok(!power(tests).includes(d), d);
});

test("a fault without a cause stands alone, and nothing to work on gives no priorities", () => {
  const coaching = turnCoach({ exit: { lean: 75 } }, turnTargets(man));
  assert.deepStrictEqual(titles([{ key: "turn-left", name: "505", coaching }]), ["A very big lean out"]);
  assert.deepStrictEqual(topThree([]).priorities, []);
});

test("the latest test of each kind counts, and not one that is off in the profile", () => {
  const result = spring({ heightCm: 12, contactMs: 180 });
  const day = (d) => ({ id: d, createdAt: new Date(d), result });
  const lists = { drops: [day("2026-12-20"), day("2026-12-01")], hops: [day("2026-12-20")] };
  const keys = (p) => coachedTests({ ...man, ...p }, lists).map((t) => `${t.key} ${t.test.id}`);
  assert.deepStrictEqual(keys({}), ["drop 2026-12-20", "hop 2026-12-20"]);
  assert.deepStrictEqual(keys({ hiddenTests: ["/hops"] }), ["drop 2026-12-20"]);
});
