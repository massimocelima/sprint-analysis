import assert from "node:assert";
import test from "node:test";
import { repeatTargets } from "./repeat.js";
import { bridgeTargets } from "./bridge.js";
import { dropTargets } from "./drop.js";
import { flyingTargets } from "./flying.js";
import { hopTargets } from "./hop.js";
import { oneLegTargets } from "./oneLeg.js";
import { longJumpTargets } from "./longJump.js";
import { shotTargets } from "./shot.js";
import { jumpRatings, jumpTargets } from "./jump.js";
import { rateSprint, sprintTargets } from "./sprintTargets.js";
import { ageOf, asOf } from "./targets.js";
import { timeTargets } from "./times.js";
import { turnRatings, turnTargets } from "./turn.js";

test("the numbers with only one limit", () => {
  const list = (targets) => [
    Object.keys(targets).filter((k) => targets[k]?.noMin),
    Object.keys(targets).filter((k) => targets[k]?.noMax),
  ];
  assert.deepStrictEqual(list(sprintTargets({ heightCm: 180 })), [
    ["verticalOsc", "symmetry"],
    ["hipExt", "kneeExt"],
  ]);
  assert.deepStrictEqual(list(flyingTargets({ heightCm: 180 })), [["seconds", "symmetry", "bounceCm", "recovery"], []]);
  assert.deepStrictEqual(list(jumpTargets()), [
    ["kneesInDip", "kneesInLanding"],
    ["heightCm", "rsiMod"],
  ]);
  assert.deepStrictEqual(list(dropTargets()), [
    ["contactMs", "kneesIn"],
    ["rsi", "heightCm"],
  ]);
  assert.deepStrictEqual(list(hopTargets()), list(dropTargets()));
  assert.deepStrictEqual(list(oneLegTargets()), [
    ["diffPct", "kneeInDip", "kneeInLanding", "hipDrop", "lean"],
    ["heightCm", "holdSeconds"],
  ]);
  assert.deepStrictEqual(list(shotTargets()), [[], ["ballKmh", "backswing"]]);
  assert.deepStrictEqual(list(longJumpTargets()), [["kneeAngle"], ["distanceCm", "hipExt", "kneeExt"]]);
  assert.deepStrictEqual(list(repeatTargets()), [["meanSeconds", "dropPct"], []]);
  assert.deepStrictEqual(list(bridgeTargets()), [[], ["reps", "topAngle"]]);
  assert.deepStrictEqual(list(turnTargets()), [["seconds", "stopSeconds"], ["exitStepRate"]]);
});

test("a very good number keeps 100 points, also with an own target", () => {
  const jump = jumpRatings({ rsiMod: 2, kneesIn: { dip: { left: -20, right: -20 } } }, jumpTargets());
  assert.deepStrictEqual([jump.metrics.rsiMod.score, jump.metrics.kneesInDip.score], [100, 100]);
  const own = turnTargets({ turnTargets: { seconds: { lo: 2.4, hi: 2.6 } } });
  const turn = turnRatings({ seconds: 1.9, stopSeconds: 0, exit: { stepRate: 9 } }, own);
  assert.deepStrictEqual(
    ["seconds", "stopSeconds", "exitStepRate"].map((k) => turn.metrics[k].score),
    [100, 100, 100],
  );
});

test("a saved sprint gets the targets and the scores of the profile now", () => {
  const saved = {
    heightCm: 180,
    result: {
      overall: 1,
      steps: [],
      metrics: {
        hipExt: { lo: 150, hi: 190, value: 200, score: 1, sides: { left: 199, right: 201 } }, // from before noMax
        contactTime: { value: 200, score: 1 },
        stepLength: { value: 1.05, score: 1 },
      },
    },
  };
  const rated = (profile) => rateSprint(saved, profile).result;
  const { metrics: m, categories, overall, steps } = rated({ level: "Beginner", heightCm: 150 });
  assert.deepStrictEqual([m.hipExt.score, m.contactTime.score, m.stepLength.score, overall], [100, 100, 100, 100]);
  assert.deepStrictEqual([m.hipExt.sides.left, steps, m.pelvis.score, m.torso.value], [199, [], null, null]);
  assert.strictEqual(m.stepLength.lo, 0.99, "the height of the recording, not of the profile");
  assert.strictEqual(categories.find((c) => c.name === "Arm mechanics").score, null);
  assert.strictEqual(rated({ level: "Elite" }).metrics.contactTime.score, 40);
  const own = rated({ level: "Elite", sprintTargets: { contactTime: { lo: null, hi: 220 } } }).metrics.contactTime;
  assert.deepStrictEqual([own.lo, own.hi, own.own, own.score], [120, 220, true, 100]);
  assert.strictEqual(saved.result.overall, 1, "the saved recording does not change");
  assert.strictEqual(rateSprint(null, {}), null);
  assert.strictEqual(sprintTargets().stepLength, null, "no height, no step length target");
});

test("the targets fit the body: lengths follow the height, and the RSI of a child is lower", () => {
  for (const [name, targets, key] of [
    ["sprint", sprintTargets, "footPlacement"],
    ["sprint", sprintTargets, "verticalOsc"],
    ["top speed", flyingTargets, "footPlacementCm"],
    ["top speed", flyingTargets, "bounceCm"],
    ["505", turnTargets, "placementCm"],
  ]) {
    const hi = (heightCm) => targets({ heightCm })[key].hi;
    assert.ok(hi(140) < hi(175) && hi(175) < hi(200), `${name}: ${key}`);
    assert.strictEqual(hi(undefined), hi(175), `${name}: ${key} without a height`);
  }
  const born = (years) => new Date(Date.now() - years * 365.25 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  for (const targets of [dropTargets, hopTargets])
    for (const sex of ["Male", "Female", undefined])
      for (const level of ["Beginner", "Representative", "Elite"]) {
        const all = [10, 12.5, 14.5, 16.5, 25].map((y) => targets({ sex, level, dateOfBirth: born(y) }));
        const rsi = all.map((t) => t.rsi.lo);
        assert.deepStrictEqual(
          rsi,
          [...new Set(rsi)].sort((a, b) => a - b),
          `${sex} ${level}: ${rsi}`,
        );
        // the easy end of the RSI is possible with the best jump height and the shortest contact in the target
        for (const t of all) assert.ok((10 * t.heightCm.hi) / t.contactMs.lo > t.rsi.lo, `${sex} ${level}`);
      }
});

test("an old test uses the age on the day of the test", () => {
  const profile = { sex: "Female", heightCm: 170, dateOfBirth: "2000-06-01" };
  const then = asOf(profile, { createdAt: new Date("2012-06-01") });
  assert.strictEqual(Math.round(ageOf(then)), 12);
  assert.strictEqual(asOf(undefined, { createdAt: new Date() }), undefined);
  for (const [targets, key] of [
    [jumpTargets, "heightCm"],
    [oneLegTargets, "heightCm"],
    [dropTargets, "rsi"],
    [hopTargets, "rsi"],
    [flyingTargets, "seconds"],
    [turnTargets, "seconds"],
    [shotTargets, "ballKmh"],
    [bridgeTargets, "reps"],
    [longJumpTargets, "distanceCm"],
    [timeTargets, "m10"],
  ]) {
    assert.notDeepStrictEqual(targets(then)[key], targets(profile)[key], targets.name);
    assert.deepStrictEqual(targets(then), targets(profile, new Date("2012-06-01")), targets.name);
  }
});

test("a test keeps its height and level, and one without them gets the ones of the profile now", () => {
  const profile = { sex: "Male", heightCm: 180, level: "Elite" };
  const createdAt = new Date("2026-01-01");
  const kept = asOf(profile, { createdAt, heightCm: 150, level: "Beginner" });
  assert.deepStrictEqual([kept.heightCm, kept.level], [150, "Beginner"]);
  for (const test of [{ createdAt }, { createdAt, heightCm: null, level: null }]) {
    const now = asOf(profile, test);
    assert.deepStrictEqual([now.heightCm, now.level], [180, "Elite"]);
  }
  const sprint = { heightCm: 180, result: { steps: [], metrics: { contactTime: { value: 200 } } } };
  const score = (level) => rateSprint({ ...sprint, level }, profile).result.metrics.contactTime.score;
  assert.deepStrictEqual([score("Beginner"), score(undefined)], [100, 40]);
});
