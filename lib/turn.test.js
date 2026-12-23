import assert from "node:assert/strict";
import { test } from "node:test";
import { correctPose, posesOf } from "./correctPose.js";
import { turnMoments } from "./moments.js";
import { jointAngle } from "./sprint.js";
import { analyseTurn, turnRatings, turnTargets } from "./turn.js";
import { turnCoach } from "./coaching.js";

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
const cones = [
  { x: 200, y: 600 },
  { x: 700, y: 600 },
];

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

// Fake 505 with feet, knees and shoulders, running right, on top of the hips of fake().
// Each contact: [side, from, to] in real s from cone A on the way in, and where the toe lands, in m past cone A.
// The braking step (right) lands 0.5 m ahead of the hips; the turn foot (left) is down for 0.3 s with the knee at 110°;
// the body leans 25° towards the way out at the turn and 35° in the steps out.
const along = (time) => {
  // m past cone A, as in fake()
  const a = V / BRAKE;
  return time < 0 ? V * time : time < BRAKE ? V * time - (a * time * time) / 2 : STOP - (OUT * (time - BRAKE) ** 2) / 2;
};
const PLANT = [BRAKE - 0.15, BRAKE + 0.15];
const STEPS = [
  ["right", -0.05, 0.07, along(0.01)],
  ["left", 0.45, 0.57, along(0.51)],
  ["right", BRAKE - 0.55, BRAKE - 0.25, along(BRAKE - 0.55) + 0.5],
  ["left", ...PLANT, STOP + 0.3],
  ["right", BRAKE + 0.25, BRAKE + 0.37, along(BRAKE + 0.31)],
  ["left", BRAKE + 0.5, BRAKE + 0.62, along(BRAKE + 0.56)],
];
const IDS = { left: { knee: 25, ankle: 27, heel: 29, toe: 31 }, right: { knee: 26, ankle: 28, heel: 30, toe: 32 } };
function fakeBody({ fps = 120 } = {}) {
  return fake({ fps }).map(({ t, p }) => {
    const time = t - 0.4; // real time, 0 at cone A on the way in
    const q = p.map((x) => ({ ...x }));
    const hip = p[23];
    const px = (m) => 200 + m * PX;
    for (const side of ["left", "right"]) {
      const step = STEPS.find(([s, from, to]) => s === side && time >= from && time <= to);
      const toe = step ? { x: px(step[3]), y: 600 } : { x: hip.x, y: 600 - 0.25 * PX }; // in the air: under the hips, lifted
      const ankle = { x: toe.x - 0.15 * PX, y: toe.y - 0.08 * PX };
      const bend = step && side === "left" && time >= PLANT[0] ? 110 : 160; // knee angle
      // the knee where the hip-knee-ankle angle is `bend`
      const d = Math.hypot(ankle.x - hip.x, ankle.y - hip.y);
      const leg = d / 2 / Math.sin((bend * Math.PI) / 360);
      const out = Math.sqrt(leg * leg - (d / 2) ** 2);
      const [mx, my] = [(hip.x + ankle.x) / 2, (hip.y + ankle.y) / 2];
      const [ux, uy] = [(ankle.y - hip.y) / d, -(ankle.x - hip.x) / d]; // at right angles to hip-ankle
      Object.assign(q, {
        [IDS[side].knee]: { x: mx - ux * out, y: my - uy * out },
        [IDS[side].ankle]: ankle,
        [IDS[side].heel]: ankle,
        [IDS[side].toe]: toe,
      });
    }
    const lean = time < PLANT[0] ? -15 : time <= PLANT[1] ? 25 : 35; // ° towards the way out
    const r = (lean * Math.PI) / 180;
    q[11] = q[12] = { x: hip.x - Math.sin(r) * 0.5 * PX, y: hip.y - Math.cos(r) * 0.5 * PX };
    return { t, p: q };
  });
}

test("505: exit speed, braking power and the time stopped, from the hips", () => {
  const r = analyseTurn(fake(), { cones });
  near(r.exitSpeed, OUT * BACK, 0.3, "exit speed");
  near(r.brakeRate, V / BRAKE, 0.3, "braking power");
  near(r.stopSeconds, 1 / (V / BRAKE) + 1 / OUT, 0.06, "time below 1 m/s");
});

test("505: the turn foot, the braking step and the steps out", () => {
  for (const fps of [120, 60]) {
    const r = analyseTurn(fakeBody({ fps }), { cones });
    assert.equal(r.plant.side, "left", `${fps} fps: turn foot`);
    near(r.plant.contactMs, 300, 2000 / fps + 1, `${fps} fps: turn contact`);
    near(r.plant.kneeAngle, 110, 3, `${fps} fps: knee`);
    near(r.plant.lean, 25, 2, `${fps} fps: lean at the turn`);
    near(r.braking.placementCm, 50, 8, `${fps} fps: braking step`);
    near(r.exit.lean, 35, 2, `${fps} fps: lean out`);
    near(r.exit.stepRate, 2 / (BRAKE + 0.5 - PLANT[0]), 0.2, `${fps} fps: steps out`);
  }
});

test("505: the lines on the pictures put each wrong number at the near end of its target", () => {
  // the body of fakeBody() is good, so these targets are not
  const wrong = {
    placementCm: { lo: 70, hi: 90 },
    kneeAngle: { lo: 125, hi: 140 },
    lean: { lo: 40, hi: 50 },
    exitLean: { lo: 50, hi: 60 },
  };
  for (const mirror of [false, true]) {
    const flip = (q) => (mirror ? { ...q, x: 5000 - q.x } : q);
    const frames = fakeBody().map((f) => ({ ...f, p: f.p.map(flip) }));
    const r = analyseTurn(frames, { cones: cones.map(flip) });
    assert.equal(r.runsLeft, mirror);
    const of = (targets) => turnMoments(r, turnRatings(r, turnTargets({ turnTargets: targets })).metrics);
    const poses = JSON.parse(JSON.stringify(posesOf(frames, r, of(wrong)))); // as Firestore gives it back
    assert.deepEqual(
      of(wrong).map((m) => m.side),
      ["right", "left", "left", "right"],
    );
    assert.ok(
      of({}).every((m) => correctPose(poses[m.key], m) === null),
      "a good turn has no lines",
    );
    const dir = mirror ? -1 : 1;
    for (const m of of(wrong)) {
      const { points: p, cm } = poses[m.key];
      const { correct } = correctPose(poses[m.key], m);
      const [shoulder, hip] = correct[0];
      const name = `${m.key}, ${mirror ? "to the left" : "to the right"}`;
      if (m.key === "turn" || m.key === "exit") {
        assert.equal(correct.length, 1, `${name}: only the trunk`);
        const lean = (Math.atan2(-dir * (shoulder.x - hip.x), hip.y - shoulder.y) * 180) / Math.PI;
        near(lean, m.key === "turn" ? 40 : 50, 2, name);
        continue;
      }
      const [, [, knee], [, ankle]] = correct;
      const long = (a, b) => cm * Math.hypot(a.x - b.x, a.y - b.y);
      near(long(hip, knee), long(p.hip, p.knee), 0.5, `${name}: the thigh`);
      near(long(knee, ankle), long(p.knee, p.ankle), 0.5, `${name}: the shin`);
      near(100 * ankle.y, 100 * p.ankle.y, 0.1, `${name}: the foot stays on the ground`);
      if (m.key === "knee") near(jointAngle(hip, knee, ankle), 125, 2, name);
      else {
        near(dir * cm * (ankle.x - p.ankle.x - hip.x + p.hip.x), 70 - r.braking.placementCm, 0.5, name);
        assert.ok(hip.y > p.hip.y, `${name}: the hips are lower`);
      }
    }
  }
  assert.deepEqual(turnMoments({ plant: null }), [], "a test from before the pictures");
});

test("505 targets, scores and coaching", () => {
  const when = new Date("2026-12-21");
  const t = turnTargets({ sex: "Male", level: "Elite" }, when);
  assert.deepEqual([t.seconds.lo, t.seconds.hi], [1.93, 2.39], "an elite man: 8 % faster");
  assert.equal(turnTargets({ turnTargets: { seconds: { lo: null, hi: 2.5 } } }, when).seconds.hi, 2.5, "own target");
  const r = {
    seconds: 2.9,
    stopSeconds: 0.4,
    plant: { contactMs: 520, kneeAngle: 120, lean: 10 },
    braking: { placementCm: 50 },
    exit: { lean: 40, stepRate: 4 },
  };
  const { metrics, categories } = turnRatings(r, turnTargets({}, when));
  assert.equal(metrics.contactMs.score, 40, "120 ms over 400, with a range of 200");
  assert.equal(categories.length, 3);
  const { priorities } = turnCoach(r, turnTargets({}, when));
  assert.equal(priorities[0].title, "The turn foot does all the braking");
  assert.ok(
    priorities.every((p) => p.drills.length),
    "a drill for each",
  );
});
