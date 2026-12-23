import assert from "node:assert";
import test from "node:test";
import { dropTargets } from "./drop.js";
import { FLYING_TARGETS, flyingTarget } from "./flying.js";
import { hopTargets } from "./hop.js";
import { oneLegTargets } from "./oneLeg.js";
import { shotTargets } from "./shot.js";
import { jumpRatings, jumpTargets } from "./jump.js";
import { TARGETS, withLimits } from "./sprint.js";
import { turnRatings, turnTargets } from "./turn.js";

test("the numbers with only one limit", () => {
  const list = (targets) => [
    Object.keys(targets).filter((k) => targets[k]?.noMin),
    Object.keys(targets).filter((k) => targets[k]?.noMax),
  ];
  assert.deepStrictEqual(list(TARGETS), [
    ["verticalOsc", "symmetry"],
    ["hipExt", "kneeExt"],
  ]);
  const flying = Object.fromEntries(Object.keys(FLYING_TARGETS).map((k) => [k, flyingTarget(k, 180)]));
  assert.deepStrictEqual(list(flying), [["symmetry", "bounceCm", "recovery"], []]);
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

test("a saved sprint gets the limits, and keeps its own target and score", () => {
  const saved = { overall: 80, metrics: { hipExt: { lo: 150, hi: 190, value: 170, score: 100 }, old: { value: 1 } } };
  const { overall, metrics } = withLimits(saved);
  assert.equal(overall, 80);
  assert.deepEqual(metrics.hipExt, { lo: 150, hi: 190, value: 170, score: 100, noMin: undefined, noMax: true });
  assert.equal(metrics.old.value, 1);
});
