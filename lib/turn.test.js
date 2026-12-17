import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseTurn } from "./turn.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake 505: in at 6 m/s, an even stop with the hips 4.6 m past cone A, then an even 5 m/s² back out.
// The hips sink 20 cm in the turn. 100 px a metre, cone A at x 200, the ground at y 600, running right.
const [V, STOP, OUT, PX] = [6, 4.6, 5, 100];
const BRAKE = (2 * STOP) / V; // s from cone A to the stop
const BACK = Math.sqrt((2 * STOP) / OUT); // s from the stop back to cone A
function fake({ fps = 60, slowMo = 1, mirror = false } = {}) {
  const start = -0.4; // s before cone A
  return Array.from({ length: Math.round((BRAKE + BACK + 0.8) * fps * slowMo) }, (_, i) => {
    const time = start + i / fps / slowMo; // real time, 0 at cone A on the way in
    const a = V / BRAKE;
    const m =
      time < 0 ? V * time : time < BRAKE ? V * time - (a * time * time) / 2 : STOP - (OUT * (time - BRAKE) ** 2) / 2;
    const x = 200 + m * PX;
    const hip = { x: mirror ? 5000 - x : x, y: 600 - (0.95 - 0.2 * Math.exp(-(((time - BRAKE) / 0.3) ** 2))) * PX };
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
    p[23] = p[24] = hip;
    return { t: i / fps, p };
  });
}
const cones = [{ x: 200, y: 600 }, { x: 700, y: 600 }];

test("505: time, the two halves, entry speed and hip drop", () => {
  const r = analyseTurn(fake(), { cones });
  near(r.seconds, BRAKE + BACK, 0.02, "505 time");
  near(r.inSeconds, BRAKE, 0.03, "in");
  near(r.outSeconds, BACK, 0.03, "out");
  near(r.entrySpeed, V, 0.3, "entry speed");
  near(r.hipDropCm, 20, 2, "hip drop");
  near(r.turnAtM, STOP, 0.05, "turn");
  assert.equal(r.fits, true);
  assert.equal(r.runsLeft, false);
});

test("505: cone order, running left, slow motion and a low frame rate do not matter", () => {
  const seconds = BRAKE + BACK;
  near(analyseTurn(fake(), { cones: [...cones].reverse() }).seconds, seconds, 0.02, "cones the other way round");
  const left = analyseTurn(fake({ mirror: true }), { cones: cones.map((c) => ({ ...c, x: 5000 - c.x })) });
  near(left.seconds, seconds, 0.02, "running left");
  assert.equal(left.runsLeft, true);
  near(analyseTurn(fake({ slowMo: 4 }), { cones, slowMo: 4 }).seconds, seconds, 0.02, "slow motion");
  near(analyseTurn(fake({ fps: 30 }), { cones }).seconds, seconds, 0.04, "30 fps");
});

test("505: no result without both passes of cone A; a turn far from cone B does not fit", () => {
  const frames = fake();
  assert.equal(analyseTurn(frames.slice(0, 60), { cones }), null, "the clip ends before the hips come back");
  assert.equal(analyseTurn(frames, { cones: null }), null, "no cones");
  assert.equal(analyseTurn(frames, { cones: [cones[0], { x: 1200, y: 600 }] }).fits, false, "cones 10 m apart");
});
