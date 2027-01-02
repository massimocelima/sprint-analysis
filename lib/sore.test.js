import assert from "node:assert/strict";
import { test } from "node:test";
import { jumpCoach, NO_SAFE_DRILL } from "./coaching.js";
import { ALL } from "./drills.js";
import { jumpTargets } from "./jump.js";
import { withSessions } from "./planning.js";
import { planWeeks } from "./planWeeks.js";
import { safeFor, SORE_PLACES, soreIn } from "./profile.js";
import { progression } from "./progression.js";
import { topThree } from "./topThree.js";

const KEYS = ["hamstring", "groin", "hip", "knee", "calf", "ankle", "shin", "back"];

test("sore: each tick box means one place, and the drills use only these places", () => {
  assert.deepEqual(SORE_PLACES.map((name) => soreIn(withSessions({ sore: [name] }).limits)), KEYS.map((k) => [k]));
  for (const d of ALL) for (const place of d.avoidIfSore ?? []) assert.ok(KEYS.includes(place), `${d.slug}: ${place}`);
  for (const k of KEYS) assert.ok(ALL.filter((d) => safeFor(d, [k])).length > 15, `${k}: enough drills stay`);
});

test("sore: the words in a text", () => {
  assert.deepEqual(soreIn("Hurts a lot: left knee (session of 2027-01-01). Bad ankles"), ["knee", "ankle"]);
  assert.deepEqual(soreIn("pain at the back of my right thigh"), ["hamstring"]);
  assert.deepEqual(soreIn("my back hurts"), ["back"]);
  assert.deepEqual(soreIn("back from holiday, max 3 days"), []);
  assert.deepEqual(soreIn(undefined), []);
});

test("sore: the coaching leaves the drills out, and says so when none stays", () => {
  const r = { heightCm: 15, rsiMod: 0.2, takeOffSeconds: 0.8, depthCm: 30, kneesIn: { dip: { left: 0, right: 0 }, landing: { left: 0, right: 0 } }, landingDropCm: 0 };
  const coached = (limits) => jumpCoach(r, jumpTargets({ sex: "Male" }), { limits, equipment: ["Kettlebell", "Gym weights"] });
  const low = (limits) => coached(limits).priorities.find((p) => p.title === "A low jump" || p.title === "A slow take-off for the height");
  assert.ok(low("").drills.includes("Jump squat"));
  const knee = coached("sore knee").priorities.flatMap((p) => p.drills);
  assert.ok(knee.length && !knee.some((t) => ["Jump squat", "Squat", "Box jump"].includes(t)));
  const all = coached("knee, back and hip");
  assert.deepEqual([all.priorities[0].drills, all.priorities[0].note], [[], NO_SAFE_DRILL]);
  const [top] = topThree([{ key: "jump", name: "Jump", coaching: all }]).priorities;
  assert.deepEqual([top.drills, top.note], [[], NO_SAFE_DRILL]);
});

test("sore: a new plan stops the drill, also when the AI gives it", () => {
  const session = { date: "2027-01-20", done: true, effort: 5, drills: [{ name: "Pogo jumps" }, { name: "Dead bug" }] };
  const moves = progression([session], { limits: "sore shin" }, "2027-01-29").map((p) => p.move);
  assert.deepEqual(moves, ["stop", "more"]);
  const week = { week: 1, goal: "", field: [{ drills: session.drills, strength: [] }] };
  const names = (sore) => planWeeks([week], { days: 1 }, sore)[0].sessions[0].drills.map((d) => d.name);
  assert.deepEqual(names([]), ["Pogo jumps", "Dead bug"]);
  assert.deepEqual(names(["shin"]), ["Dead bug"]);
});
