import assert from "node:assert/strict";
import { test } from "node:test";
import { drillsFor, longJumpCoach } from "./coaching.js";
import { correctPose, posesOf } from "./correctPose.js";
import { analyseLongJump, LONG_JUMP_FIXES, longJumpRatings, longJumpTargets } from "./longJump.js";
import { longJumpMoments } from "./moments.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake side-on video: the athlete walks to the start line, dips, jumps `metres` to the front, lands in a squat, stands up
// and walks back. Each jump takes 6 s. Joints that shake by up to 2 px. 250 px a metre.
const PX = 250;
const WALK = 1.5; // s
const DIP = 0.8; // s from the start of the dip to the take-off
const OFF = WALK + 1 + DIP;
const mix = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
const AIR = 0.45; // s
function fake({ jumps = [2.2], fps = 240, slowMo = 1, left = false, walkOnly = false } = {}) {
  let seed = 1;
  const shake = () => 4 * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  return Array.from({ length: Math.round(6 * jumps.length * fps) }, (_, i) => {
    const time = i / fps;
    const metres = jumps[Math.floor(time / 6)];
    const u = time % 6;
    // m: the toes and the height of the feet, left and right; the hips; the trunk lean
    let [toes, up, hip, lean] = [[0, 0], [0, 0], [-0.1, 0.9], 0];
    const step = (s, from, to, k) => {
      // one foot at a time, 4 steps
      const phase = mix(0, 4, k);
      const done = (s + Math.max(0, Math.floor((phase - s) / 2)) * 2 - s) / 2;
      const inStep = Math.max(0, phase - s - done * 2);
      return mix(from, to, (done + Math.min(1, inStep)) / 2);
    };
    const land = metres + 0.25; // the toes are 25 cm ahead of the heel
    const w = u - OFF;
    if (u < WALK) {
      toes = [0, 1].map((s) => step(s, -1.5, 0, u / WALK));
      hip = [mix(-1.6, -0.1, u / WALK), 0.9];
    } else if (walkOnly) {
      // stands still
    } else if (w < 0 && w > -DIP) {
      const k = (w + DIP) / DIP;
      hip = k < 0.6 ? [-0.1, mix(0.9, 0.6, k / 0.6)] : [mix(-0.1, 0.45, (k - 0.6) / 0.4), mix(0.6, 0.85, (k - 0.6) / 0.4)];
      lean = 40;
    } else if (w >= 0 && w <= AIR) {
      const k = w / AIR;
      toes = [0, 1].map(() => mix(0, land, k));
      up = [0.3, 0.3].map((h) => h * Math.sin(Math.PI * k));
      hip = [0.45 + 3 * w, 0.85 + 1.75 * w - (9.81 * w * w) / 2]; // 30° up
      lean = 30;
    } else if (w > AIR) {
      toes = [land, land];
      const k = (w - AIR) / 0.3;
      hip = k < 1 ? [mix(0.45 + 3 * AIR, metres, k), mix(0.64, 0.45, k)] : [metres + 0.1, mix(0.45, 0.9, k - 1)];
      lean = 30;
    }
    const at = (x, y) => ({ x: (left ? 1000 - PX * x : 300 + PX * x) + shake() / 2, y: 900 - PX * y + shake() / 2 });
    const chest = [hip[0] + 0.5 * Math.sin((lean * Math.PI) / 180), hip[1] + 0.5 * Math.cos((lean * Math.PI) / 180)];
    const p = Array.from({ length: 33 }, () => at(...chest));
    for (const s of [0, 1]) {
      const heel = toes[s] - 0.25;
      const ankle = [heel + 0.05, up[s] + 0.08];
      // two parts of 43 cm, with the knee in front
      const [dx, dy] = [hip[0] - ankle[0], hip[1] - ankle[1]];
      const d = Math.min(0.859, Math.hypot(dx, dy));
      const out = Math.sqrt(0.43 ** 2 - (d / 2) ** 2);
      p[23 + s] = at(...hip);
      p[25 + s] = at(ankle[0] + dx / 2 + (out * dy) / d, ankle[1] + dy / 2 - (out * dx) / d);
      p[27 + s] = at(...ankle);
      p[29 + s] = at(heel, up[s] + 0.02);
      p[31 + s] = at(toes[s], up[s]);
    }
    return { t: (i / fps) * slowMo, p };
  });
}
const marks = (left) => [0, 3].map((m) => ({ x: left ? 1000 - PX * m : 300 + PX * m, y: 900 }));

test("standing long jump: the distance and the angle, at each video speed and to both sides", () => {
  for (const [fps, slowMo, left] of [
    [240, 8, false],
    [240, 8, true],
    [120, 4, true],
    [60, 1, false],
    [30, 1, false],
  ]) {
    const name = `${fps} fps, ${left ? "left" : "right"}`;
    const r = analyseLongJump(fake({ fps, slowMo, left }), { slowMo, cones: marks(left) });
    assert.equal(r?.jumps.length, 1, name);
    near(r.distanceCm, 217, 4, `${name} distance`); // 220 to the tip of the toes, less SHOE
    near(r.angle, 30, 5, `${name} angle`);
    near(r.times.toeOff / slowMo, OFF, 0.05, `${name} take-off`);
    near(r.times.braking / slowMo, OFF + AIR, 0.05, `${name} landing`);
    assert.ok(r.times.dip < r.times.toeOff && r.times.knee >= r.times.braking, `${name} order`);
    assert.deepEqual([r.fits, r.runsLeft], [true, left], name);
  }
});

test("standing long jump: the longest of a few jumps, and no jump in a walk", () => {
  const r = analyseLongJump(fake({ jumps: [1.9, 2.3, 2.1] }), { cones: marks() });
  assert.deepEqual(r.jumps.map((j) => Math.round((j.distanceCm + 3) / 10)), [19, 23, 21]);
  assert.equal(r.at, r.jumps[1].at);
  near(r.spreadCm, 40, 5, "spread");
  assert.equal(analyseLongJump(fake({ walkOnly: true }), { cones: marks() }), null, "a walk");
  assert.equal(analyseLongJump(fake(), { cones: [] }), null, "no marks");
  const ends = fake().filter((f) => f.t < OFF + 0.2);
  assert.equal(analyseLongJump(ends, { cones: marks() }), null, "ends in the air");
  const wrong = [marks()[0], { x: 300 + PX * 1.5, y: 900 }];
  assert.equal(analyseLongJump(fake(), { cones: wrong })?.fits, false, "marks that are not 3 m apart");
});

test("standing long jump targets and coaching: a drill for each fault, and nothing to fix in a good jump", () => {
  const when = new Date("2026-12-21");
  const of = (p) => longJumpTargets(p, when).distanceCm;
  assert.deepEqual([of({ sex: "Male" }).lo, of({ sex: "Male", level: "Elite" }).lo], [210, 252]);
  for (const sex of ["Male", "Female", undefined]) {
    const lows = [10, 13, 15, 17, 25].map((y) => of({ sex, dateOfBirth: `${2026 - y}-06-01` }).lo);
    assert.deepEqual(lows, lows.toSorted((a, b) => a - b), `${sex}: older is not shorter`);
  }
  assert.equal(of({ longJumpTargets: { distanceCm: { lo: 200, hi: null } } }).lo, 200, "an own target");
  for (const [key, sides] of Object.entries(LONG_JUMP_FIXES))
    for (const [side, text] of Object.entries(sides)) {
      const named = text.split("Drills: ")[1].split(", ").length;
      assert.equal(drillsFor(key, side, LONG_JUMP_FIXES, false).length, named, `${key} ${side}`);
    }
  const good = { distanceCm: 300, angle: 32, hipExt: 175, kneeExt: 165, placementCm: 40, kneeAngle: 90 };
  const coached = (r) => longJumpCoach({ ...good, ...r }, longJumpTargets({ sex: "Male" })).priorities.map((p) => p.title);
  assert.deepEqual(coached({}), []);
  assert.deepEqual(coached({ angle: 60 }), ["The jump goes up, not forward"]);
});

test("standing long jump: the wrong numbers give a correct position on the pictures", () => {
  const frames = fake();
  const r = analyseLongJump(frames, { cones: marks() });
  const { metrics } = longJumpRatings({ ...r, kneeExt: 120, placementCm: -10, kneeAngle: 170 }, longJumpTargets());
  const moments = longJumpMoments(r, metrics);
  assert.deepEqual(moments.map((m) => m.key), ["dip", "toeOff", "braking", "knee"]);
  const poses = posesOf(frames, r, moments);
  for (const m of moments.slice(1)) assert.ok(correctPose(poses[m.key], m).correct.length, m.key);
});
