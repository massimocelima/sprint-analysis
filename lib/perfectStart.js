// A model athlete for the "What a good start looks like" animation: the set position for each start,
// the push, then 6 drive steps that follow the targets in sprint.js (torso leaning in line with the shin,
// rising ~3° a step, full extension at toe-off, 4.5 steps/s, ~150 ms contacts).
// Hand-tuned angles; perfectStart.test.js checks the run against analyse().
// Units: body heights. x forward, y up, ground at y = 0. Points in MediaPipe's 33-point order.

import { analyse } from "./sprint.js";

export const STARTS = {
  standing: "Standing start",
  "3-point": "3-point start",
  "4-point": "4-point start",
};

const LEN = { thigh: 0.245, shin: 0.246, trunk: 0.29, upperArm: 0.17, forearm: 0.16, neck: 0.12 };
const CYCLE = 2 / 4.5; // s per stride (2 steps) at 4.5 steps/s
const STANCE = 0.34; // share of a stride each foot is on the ground: ~150 ms contacts
const HOLD = 0.6; // s in the set position
const PUSH = 0.3; // s from the set position into the running stride
const START_PHASE = 0.17; // where the stride picks up after the push (front foot still pushing)
const END_PHASE = 3.2; // just after step 6 lands
const DT = 1 / 240;

// Torso lean from vertical: 50° at step 1 (phase 0.5), rising 3° a step.
const leanAt = (phase) => 50 - 3 * 2 * (phase - 0.5);

// One leg through one stride at a 45° lean: [phase, thigh, shin, foot] in degrees from straight down, + = forward.
// Other leans turn the leg half as far as the torso, so the shin stays close to in line with it
// and the foot still lands just under the hips.
const LEG = [
  [0, 20, -45, 70], // touchdown just under the hips, shin in line with the trunk, on the ball of the foot
  [0.17, -8, -50, 80],
  [0.26, -22, -60, 40], // knee stays a little bent so the hips do not bob up
  [0.34, -35, -55, -15], // toe-off: hip, knee and ankle extended
  [0.5, 5, -100, 10], // heel stays low behind the knee
  [0.62, 40, -75, 30], // foot passes high enough to clear the ground
  [0.75, 80, -10, 70], // knee drive, toes up
  [0.84, 55, -55, 75],
  [0.92, 35, -60, 75], // knee still folded, then the foot comes down and back to the next touchdown
];

// Set positions. The left leg is in front. Hands that are down are placed on the ground by setPose.
// twist: how far the shoulders are turned (+1 = left shoulder forward); the hips turn the other way.
const SET = {
  standing: { lean: 40, twist: -0.7, legs: { left: [25, -25, 80], right: [-20, -40, 60] }, arms: { left: [-40, 0], right: [40, 120] } },
  "3-point": { lean: 92, twist: -0.4, legs: { left: [60, -35, 70], right: [0, -70, 70] }, arms: { left: [-60, -10] }, hands: ["right"] },
  "4-point": { lean: 95, twist: 0, legs: { left: [55, -35, 70], right: [0, -68, 68] }, hands: ["left", "right"] },
};
const TWIST = { shoulders: 0.025, hips: 0.015 }; // body heights each side moves forward or back at a full turn

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const add = (p, a, len) => ({ x: p.x + Math.sin(rad(a)) * len, y: p.y - Math.cos(rad(a)) * len });
const angleOf = (from, to) => deg(Math.atan2(to.x - from.x, from.y - to.y));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lerp = (a, b, u) => a + (b - a) * u;
const frac = (x) => x - Math.floor(x);

// Cubic Hermite weights for a value and its rate at each end of a span.
const hermite = (u) => [2 * u ** 3 - 3 * u ** 2 + 1, u ** 3 - 2 * u ** 2 + u, -2 * u ** 3 + 3 * u ** 2, u ** 3 - u ** 2];

// Smooth through the keys in time: each joint's speed changes gradually, with no jolt at a key.
function leg(phase, rot) {
  const ph = frac(phase);
  const n = LEG.length;
  const i = LEG.findLastIndex((k) => k[0] <= ph);
  const key = (j) => {
    const k = LEG[((j % n) + n) % n];
    return [k[0] + Math.floor(j / n), k[1], k[2], k[3]]; // keys past the end belong to the next stride
  };
  const [k0, k1, k2, k3] = [i - 1, i, i + 1, i + 2].map(key);
  const span = k2[0] - k1[0];
  const [a, b, c, d] = hermite((ph - k1[0]) / span);
  return [1, 2, 3].map((j) => {
    const m1 = (k2[j] - k0[j]) / (k2[0] - k0[0]);
    const m2 = (k3[j] - k1[j]) / (k3[0] - k1[0]);
    return a * k1[j] + b * span * m1 + c * k2[j] + d * span * m2 + rot;
  });
}

// Arms swing opposite the legs: the left arm is furthest forward when the right knee drives.
// Quick through the middle with a short hang at each end, like a real arm swing.
function arm(phase) {
  const c0 = Math.cos(2 * Math.PI * phase);
  const c = Math.sign(c0) * Math.abs(c0) ** 0.7;
  const upper = 55 * c; // 110° of swing
  const elbow = 95 - 15 * c; // more bent in front
  return [upper, upper + 180 - elbow];
}

function runPose(phase) {
  const lean = leanAt(phase);
  const rot = (45 - lean) / 2;
  return {
    lean: lean + 1.5 * Math.cos(4 * Math.PI * (phase - STANCE)), // the trunk dips a little at each push-off
    gaze: lean, // the head stays steady through that dip
    twist: Math.cos(2 * Math.PI * (phase - 0.25)), // the shoulders turn with the arms
    legs: { left: leg(phase, rot), right: leg(phase + 0.5, rot) },
    arms: { left: arm(phase - 0.25), right: arm(phase - 0.75) },
  };
}

// The 33 points for a pose, with the hips at `hip`.
function points(pose, hip) {
  const p = Array(33);
  const trunk = 180 - pose.lean;
  const sh = add(hip, trunk, LEN.trunk);
  const turn = (q, by) => ({ x: q.x + by * pose.twist, y: q.y });
  [p[11], p[12]] = [turn(sh, TWIST.shoulders), turn(sh, -TWIST.shoulders)];
  [p[23], p[24]] = [turn(hip, -TWIST.hips), turn(hip, TWIST.hips)];
  ["left", "right"].forEach((side, o) => {
    const [t, s, f] = pose.legs[side];
    const knee = add(p[23 + o], t, LEN.thigh);
    const ankle = add(knee, s, LEN.shin);
    p[25 + o] = knee;
    p[27 + o] = ankle;
    p[29 + o] = add(add(ankle, f + 180, 0.05), f - 90, 0.05); // heel: behind the ankle, on the sole side
    p[31 + o] = add(add(ankle, f, 0.13), f - 90, 0.04); // toe
    const [u, fa] = pose.arms[side];
    const elbow = add(p[11 + o], u, LEN.upperArm);
    const wrist = add(elbow, fa, LEN.forearm);
    p[13 + o] = elbow;
    p[15 + o] = wrist;
    p[17 + o] = add(wrist, fa - 10, 0.06); // pinky
    p[19 + o] = add(wrist, fa, 0.07); // index
    p[21 + o] = add(wrist, fa + 25, 0.04); // thumb
  });
  // Head in line with the back, eyes on the ground a few metres ahead (hip-ear-nose ~80°).
  const ear = add(sh, trunk, LEN.neck);
  const face = 180 - (pose.gaze ?? pose.lean) - 100;
  p[0] = add(ear, face, 0.09);
  [0.08, 0.07, 0.06].forEach((k, j) => (p[1 + j] = p[4 + j] = add(add(ear, face, k), face + 90, 0.025)));
  p[7] = p[8] = ear;
  p[9] = p[10] = add(add(ear, face, 0.07), face - 90, 0.02);
  return p;
}

// The set position, with any hands that are down placed on the ground just behind the shoulders.
function setPose(type) {
  const pose = { ...SET[type], arms: { ...SET[type].arms } };
  const rel = points({ ...pose, arms: { left: [0, 0], right: [0, 0] } }, { x: 0, y: 0 });
  const hipY = -rel[31].y; // front toe on the ground
  for (const side of pose.hands ?? []) {
    const sh = { x: rel[side === "left" ? 11 : 12].x, y: rel[side === "left" ? 11 : 12].y + hipY };
    const target = { x: sh.x - 0.02, y: 0.07 }; // wrist: fingers reach the ground
    const d = Math.min(dist(sh, target), LEN.upperArm + LEN.forearm - 1e-6);
    const a = deg(Math.acos((LEN.upperArm ** 2 + d ** 2 - LEN.forearm ** 2) / (2 * LEN.upperArm * d)));
    const upper = angleOf(sh, target) - a; // elbow bends backward
    pose.arms[side] = [upper, angleOf(add(sh, upper, LEN.upperArm), target)];
  }
  return pose;
}

const blend = (a, b, u) => ({
  lean: lerp(a.lean, b.lean, u),
  gaze: lerp(a.gaze ?? a.lean, b.gaze ?? b.lean, u),
  twist: lerp(a.twist, b.twist, u),
  legs: Object.fromEntries(["left", "right"].map((s) => [s, a.legs[s].map((x, j) => lerp(x, b.legs[s][j], u))])),
  arms: Object.fromEntries(["left", "right"].map((s) => [s, a.arms[s].map((x, j) => lerp(x, b.arms[s][j], u))])),
});

// Frames ({ t, p }) of the whole start, every 1/240 s.
export function perfectStart(type) {
  const set = setPose(type);
  const runSecs = (END_PHASE - START_PHASE) * CYCLE;
  const frames = [];
  let hip = { x: 0, y: 0 };
  let vx = 0;
  let last = null; // { contact, toe } from the frame before
  for (let i = 0; i * DT <= HOLD + PUSH + runSecs; i++) {
    const t = i * DT;
    let pose;
    let contact = "left";
    let flightY = null;
    if (t < HOLD) pose = set;
    else if (t < HOLD + PUSH) {
      // The stride starts slowly and is at full speed as the blend ends, so the body never stops between them.
      const u = (t - HOLD) / PUSH;
      pose = blend(set, runPose(START_PHASE * u ** 4), u * u * (3 - 2 * u));
      const lift = Math.sin(Math.PI * u); // the back leg folds as it swings through, so the foot clears the ground
      pose.legs.right = [pose.legs.right[0] + 20 * lift, pose.legs.right[1] - 40 * lift, pose.legs.right[2]];
    } else {
      const phase = START_PHASE + (t - HOLD - PUSH) / CYCLE;
      pose = runPose(phase);
      const f = frac(phase);
      contact = f < STANCE ? "left" : frac(phase + 0.5) < STANCE ? "right" : null;
      if (!contact) {
        // in the air: the hips carry on from take-off in a smooth arc to the landing height
        const off = f < 0.5 ? STANCE : 0.5 + STANCE; // where this flight started, in the stride
        const [from, to] = f < 0.5 ? [31, 32] : [32, 31]; // toe that pushed off, toe that lands
        const a = phase - (f - off);
        const b = a + (0.5 - STANCE);
        const y = (p, j) => -points(runPose(p), { x: 0, y: 0 })[j].y;
        const e = 0.005;
        const [h00, h10, h01, h11] = hermite((phase - a) / (b - a));
        const rate = [(y(a, from) - y(a - e, from)) / e, (y(b + e, to) - y(b, to)) / e]; // hip rise per phase
        flightY = h00 * y(a, from) + h10 * (b - a) * rate[0] + h01 * y(b, to) + h11 * (b - a) * rate[1];
      }
    }
    const rel = points(pose, { x: 0, y: 0 });
    let next;
    if (contact) {
      // the planted toe stays where it is; the body moves over it
      const c = rel[contact === "left" ? 31 : 32];
      next = last?.contact === contact ? { x: last.toe.x - c.x, y: -c.y } : { x: hip.x + vx * DT, y: -c.y };
      last = { contact, toe: { x: next.x + c.x, y: 0 } };
    } else {
      const clear = -Math.min(...[29, 30, 31, 32].map((j) => rel[j].y)); // no foot below the ground
      next = { x: hip.x + vx * DT, y: Math.max(flightY, clear) };
      last = null;
    }
    if (i) vx = (next.x - hip.x) / DT;
    hip = next;
    frames.push({ t, p: rel.map((q) => ({ x: q.x + hip.x, y: q.y + hip.y })) });
  }
  return frames;
}

// The model start measured by analyse(), the same way as a filmed athlete (pixels, y down).
export const analysePerfectStart = (type) =>
  analyse(
    perfectStart(type).map(({ t, p }) => ({ t, p: p.map((q) => ({ x: q.x * 500, y: (2 - q.y) * 500 })) })),
    { heightCm: 175, startAt: HOLD },
  );
