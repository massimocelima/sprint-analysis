import assert from "node:assert/strict";
import { test } from "node:test";
import { analyse, jointAngle, SIDES, score } from "./sprint.js";

// Fake runner, 1.75 m tall: 1.2 m steps, 150 ms contacts, 4 steps/s, torso leaning 40°.
function runner({ fps = 100, secs = 1.5, slowMo = 1 } = {}) {
  const pxPerM = 300 / (0.491 * 1.75); // thigh 150 px + shank 150 px
  const stepPx = 1.2 * pxPerM;
  const hipV = 4.8 * pxPerM; // px per real second
  const [tc, step, ground, hipY] = [0.15, 0.25, 490, 340];
  // foot 0 lands at steps 0, 2, 4…; foot 1 at 1, 3, 5…; step k starts at 0.05 + k * 0.25 s
  const toe = (foot, time) => {
    for (let k = foot - 2; k < 40; k += 2) {
      const s = 0.05 + k * step;
      if (time >= s && time <= s + tc) return { x: k * stepPx, y: ground };
      const u = (time - s - tc) / (2 * step - tc);
      if (u > 0 && u < 1) return { x: (k + 2 * u) * stepPx, y: ground - 60 * Math.sin(Math.PI * u) };
    }
  };
  return Array.from({ length: secs * fps * slowMo }, (_, i) => {
    const time = i / fps / slowMo; // real time
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
    const H = { x: (time - 0.05 - tc / 2) * hipV, y: hipY };
    const lean = (40 * Math.PI) / 180;
    const S = { x: H.x + 200 * Math.sin(lean), y: H.y - 200 * Math.cos(lean) };
    p[0] = { x: S.x + 25, y: S.y - 40 }; // nose
    const E = { x: S.x + 30, y: S.y + 80 };
    const W = { x: E.x + 60, y: E.y - 20 };
    [SIDES.left, SIDES.right].forEach((ids, foot) => {
      const T = toe(foot, time);
      const A = { x: T.x - 20, y: T.y - 10 };
      const d = Math.hypot(A.x - H.x, A.y - H.y);
      const h = Math.sqrt(Math.max(0, 150 ** 2 - (d / 2) ** 2));
      const [ux, uy] = [(A.x - H.x) / d, (A.y - H.y) / d];
      const sign = -uy >= 0 ? 1 : -1; // bend the knee forward
      const K = { x: (H.x + A.x) / 2 - sign * uy * h, y: (H.y + A.y) / 2 + sign * ux * h };
      Object.assign(p, {
        [ids.hip]: H, [ids.knee]: K, [ids.ankle]: A, [ids.toe]: T, [ids.heel]: { x: T.x - 40, y: T.y - 5 },
        [ids.shoulder]: S, [ids.elbow]: E, [ids.wrist]: W,
      });
    });
    return { t: i / fps, p };
  });
}

const mirror = (frames) => frames.map((f) => ({ t: f.t, p: f.p.map((q) => ({ x: 5000 - q.x, y: q.y })) }));
// Camera follows the runner: the hips hardly move in the picture, planted feet slide backwards.
const pan = (frames) =>
  frames.map((f) => ({ t: f.t, p: f.p.map((q) => ({ x: q.x - 0.9 * f.p[23].x, y: q.y })) }));
// Camera swings round to a front view from time `from`: the shoulders spread apart.
const turn = (frames, from) =>
  frames.map((f) => ({
    t: f.t,
    p: f.p.map((q, j) => (f.t < from ? q : j === 11 ? { ...q, x: q.x - 60 } : j === 12 ? { ...q, x: q.x + 60 } : q)),
  }));
const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

test("angles and scores", () => {
  assert.equal(Math.round(jointAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 })), 90);
  assert.equal(score(50, { lo: 40, hi: 60 }), 100);
  assert.equal(score(30, { lo: 40, hi: 60 }), 50);
  assert.equal(score(0, { lo: 40, hi: 60 }), 0);
});

for (const [name, frames, slowMo] of [
  ["running right", runner(), 1],
  ["running left", mirror(runner()), 1],
  ["4x slow-mo", runner({ slowMo: 4 }), 4],
  ["camera following, running left", pan(mirror(runner())), 1],
]) {
  test(`fake runner: ${name}`, () => {
    const r = analyse(frames, { slowMo, heightCm: 175 });
    const m = (k) => r.metrics[k].value;
    assert.equal(r.steps.length, 6, "steps found");
    assert.deepEqual(r.steps.map((s) => s.side), ["left", "right", "left", "right", "left", "right"]);
    near(m("stepFreq"), 4, 0.1, "stride frequency");
    near(m("stepLength"), 1.2, 0.03, "stride length");
    near(m("contactTime"), 150, 25, "contact time");
    near(m("torso"), 40, 1, "torso");
    near(m("footPlacement"), 36, 10, "foot placement");
    near(m("symmetry"), 0, 5, "symmetry");
    near(r.steps[3].flightTime, 100, 25, "flight time"); // 250 ms step - 150 ms contact
    near(r.steps[3].speed, 4.8, 0.1, "speed"); // 1.2 m / 0.25 s
    assert.ok(r.overall >= 0 && r.overall <= 100, "overall score");
  });
}

test("camera turns to a front view: later steps are left out", () => {
  const r = analyse(turn(runner(), 1.0), { heightCm: 175 });
  assert.equal(r.steps.length, 4, "steps before the turn");
  assert.equal(r.skippedSteps, 2, "steps after the turn");
});

test("block start: steps before the athlete leaves the blocks are ignored", () => {
  // back flat (torso 95° from vertical) until 0.4 s, like the "set" position
  const crouch = runner().map((f) =>
    f.t >= 0.4
      ? f
      : { t: f.t, p: f.p.map((q, j) => (j === 11 || j === 12 ? { x: f.p[23].x + 200, y: f.p[23].y + 17 } : q)) },
  );
  const r = analyse(crouch, { heightCm: 175 });
  near(r.startTime, 0.39, 0.02, "start time");
  assert.equal(r.steps.length, 5, "contact ending before 0.4 s is dropped");
  assert.equal(r.steps[0].contactTime, null, "push from the blocks has no contact time");
  near(r.steps[1].contactTime, 150, 25, "first real contact");
});
