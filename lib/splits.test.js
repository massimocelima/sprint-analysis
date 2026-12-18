import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseSplits } from "./splits.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake 30 m: the hips start 0.3 m behind the 0 m cone and speed up as v(t) = 9 (1 − e^(−t / 1.2)) m/s.
// 20 px a metre, the 0 m cone at x 100.
const V = 9;
const TAU = 1.2;
const along = (time) => (time <= 0 ? 0 : V * (time - TAU * (1 - Math.exp(-time / TAU)))) - 0.3; // m past 0 m
const when = (m) => { // real time the hips reach m metres
  let [lo, hi] = [0, 10];
  for (let i = 0; i < 60; i++) [lo, hi] = along((lo + hi) / 2) < m ? [(lo + hi) / 2, hi] : [lo, (lo + hi) / 2];
  return lo;
};
function fake({ fps = 60, slowMo = 1, mirror = false, seconds = 6 } = {}) {
  return Array.from({ length: Math.round(seconds * fps * slowMo) }, (_, i) => {
    const time = i / fps / slowMo - 0.5; // real time, 0 at the first movement
    const x = 100 + 20 * along(time);
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
    p[23] = p[24] = { x: mirror ? 2000 - x : x, y: 300 };
    return { t: i / fps, p };
  });
}
const cones = [0, 5, 10, 30].map((m) => ({ x: 100 + 20 * m, y: 340 }));
const expected = [5, 10, 30].map((m) => when(m) - when(0));

test("splits: 5, 10 and 30 m from the hips at the 0 m cone, and the speed from 10 to 30 m", () => {
  const r = analyseSplits(fake(), { cones });
  assert.deepEqual(r.splits.map((s) => s.metres), [5, 10, 30]);
  r.splits.forEach((s, i) => near(s.seconds, expected[i], 0.01, `${s.metres} m`));
  near(r.topSpeed, 20 / (expected[2] - expected[1]), 0.05, "speed 10–30 m");
});

test("splits: running left, slow motion and 30 fps", () => {
  const left = analyseSplits(fake({ mirror: true }), { cones: cones.map((c) => ({ ...c, x: 2000 - c.x })) });
  near(left.splits[2].seconds, expected[2], 0.01, "running left");
  near(analyseSplits(fake({ slowMo: 4 }), { cones, slowMo: 4 }).splits[2].seconds, expected[2], 0.01, "slow motion");
  near(analyseSplits(fake({ fps: 30 }), { cones }).splits[2].seconds, expected[2], 0.03, "30 fps");
});

test("splits: a video that ends before 30 m keeps the splits it has; none without 5 m", () => {
  const short = analyseSplits(fake({ seconds: 3 }), { cones });
  assert.deepEqual(short.splits.map((s) => s.metres), [5, 10]);
  assert.equal(short.topSpeed, null);
  assert.equal(analyseSplits(fake({ seconds: 1 }), { cones }), null, "ends before 5 m");
  assert.equal(analyseSplits(fake(), { cones: cones.slice(0, 2) }), null, "only 2 cones");
});
