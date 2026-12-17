import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseFlying } from "./flying.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake flying sprint: the hips pass cone A at v m/s and speed up by acc m/s². 50 px a metre, cone A at x 300.
function fake({ v = 9, acc = 0, fps = 60, slowMo = 1, mirror = false } = {}) {
  return Array.from({ length: Math.round(2 * fps * slowMo) }, (_, i) => {
    const time = i / fps / slowMo - 0.5; // real time, 0 at cone A
    const x = 300 + 50 * (v * time + (acc * time * time) / 2);
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
    p[23] = p[24] = { x: mirror ? 5000 - x : x, y: 400 };
    return { t: i / fps, p };
  });
}
const cones = [{ x: 300, y: 450 }, { x: 800, y: 450 }];

test("flying 10 m: time, top speed, the two halves", () => {
  const r = analyseFlying(fake(), { cones });
  near(r.seconds, 10 / 9, 0.01, "time");
  near(r.speed, 9, 0.05, "speed");
  near(r.firstHalf, r.secondHalf, 0.01, "even halves");
  assert.equal(r.speedingUp, false);
  assert.equal(r.fits, true);
});

test("flying 10 m: cone order, running left, slow motion and 30 fps do not matter", () => {
  near(analyseFlying(fake(), { cones: [...cones].reverse() }).seconds, 10 / 9, 0.01, "cones the other way round");
  const mirrored = cones.map((c) => ({ ...c, x: 5000 - c.x }));
  near(analyseFlying(fake({ mirror: true }), { cones: mirrored }).seconds, 10 / 9, 0.01, "running left");
  near(analyseFlying(fake({ slowMo: 4 }), { cones, slowMo: 4 }).seconds, 10 / 9, 0.01, "slow motion");
  near(analyseFlying(fake({ fps: 30 }), { cones }).seconds, 10 / 9, 0.02, "30 fps");
});

test("flying 10 m: still speeding up, wrong cones, and no result without both cones", () => {
  assert.equal(analyseFlying(fake({ v: 6, acc: 4 }), { cones }).speedingUp, true, "run-in too short");
  assert.equal(analyseFlying(fake(), { cones: [cones[0], { x: 400, y: 450 }] }).fits, false, "cones 2 m apart");
  assert.equal(analyseFlying(fake().slice(0, 60), { cones }), null, "the clip ends before cone B");
  assert.equal(analyseFlying(fake(), { cones: null }), null, "no cones");
});
