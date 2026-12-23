import assert from "node:assert";
import test from "node:test";
import { correctPose, posesOf } from "./correctPose.js";
import { jointAngle, SIDES } from "./sprint.js";

const deg = (r) => (r * 180) / Math.PI;
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.6, `${why}: ${a}, not ${b}`);
const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// The body after the correction, from its lines: [shoulder-hip, hip-knee, knee-ankle, ankle-heel, heel-toe, toe-ankle].
const bodyOf = ({ correct: l }) => ({ shoulder: l[0][0], hip: l[0][1], knee: l[1][1], ankle: l[2][1], toe: l[4][1] });
const mirror = (points) => Object.fromEntries(Object.entries(points).map(([k, p]) => [k, { x: 1 - p.x, y: p.y }]));

// running to the right: the foot lands ahead of the hips, the shin and the trunk are too upright
const touchdown = {
  shoulder: { x: 0.5, y: 0.2 },
  hip: { x: 0.45, y: 0.48 },
  knee: { x: 0.58, y: 0.65 },
  ankle: { x: 0.56, y: 0.88 },
  heel: { x: 0.53, y: 0.92 },
  toe: { x: 0.63, y: 0.92 },
};
const lean = (a, b) => deg(Math.atan2(b.x - a.x, a.y - b.y)); // from a up to b, + = forward

test("touchdown: the foot, the shin and the trunk move as much as they are wrong, with the same lengths", () => {
  const off = { shin: 30, torso: 25, footPlacement: -36 };
  for (const runsLeft of [false, true]) {
    const points = runsLeft ? mirror(touchdown) : touchdown;
    const lines = correctPose({ points, cm: 200, runsLeft }, { key: "touchdown", off });
    const c = runsLeft ? mirror(bodyOf(lines)) : bodyOf(lines);
    near(lean(c.ankle, c.knee) - lean(touchdown.ankle, touchdown.knee), 30, "shin");
    near(lean(c.hip, c.shoulder) - lean(touchdown.hip, touchdown.shoulder), 25, "torso");
    near(200 * (c.toe.x - c.hip.x - (touchdown.toe.x - touchdown.hip.x)), -36, "foot, in cm from the hips");
    near(c.toe.y, touchdown.toe.y, "the foot stays on the ground");
    for (const [a, b] of [
      ["shoulder", "hip"],
      ["hip", "knee"],
      ["knee", "ankle"],
    ])
      near(100 * length(c[a], c[b]), 100 * length(touchdown[a], touchdown[b]), `${a} to ${b}`);
    assert.strictEqual(lines.wrong.length, 5, "the shin, the trunk and 3 lines of the foot are red");
  }
});

test("later touchdown: the whole leg turns back under the hips, with the same bend in the knee", () => {
  const off = { torso: 11, footPlacement: -36 };
  for (const runsLeft of [false, true]) {
    const points = runsLeft ? mirror(touchdown) : touchdown;
    const lines = correctPose({ points, cm: 200, runsLeft }, { key: "late", off });
    const c = runsLeft ? mirror(bodyOf(lines)) : bodyOf(lines);
    near(lean(c.hip, c.shoulder) - lean(touchdown.hip, touchdown.shoulder), 11, "torso");
    near(200 * (c.toe.x - c.hip.x - (touchdown.toe.x - touchdown.hip.x)), -36, "foot, in cm from the hips");
    near(100 * c.toe.y, 100 * touchdown.toe.y, "the foot stays on the ground");
    const knee = (p) => jointAngle(p.hip, p.knee, p.ankle);
    near(knee(c), knee(touchdown), "knee");
    assert.ok(c.knee.x > c.hip.x && c.knee.x > c.ankle.x, "the knee is ahead of the hips and of the foot");
  }
});

test("toe-off: the hip, the knee and the ankle open, and the toe stays on the ground", () => {
  const p = {
    shoulder: { x: 0.7, y: 0.2 },
    hip: { x: 0.55, y: 0.45 },
    knee: { x: 0.5, y: 0.66 },
    ankle: { x: 0.32, y: 0.8 },
    heel: { x: 0.27, y: 0.8 },
    toe: { x: 0.36, y: 0.9 },
  };
  const c = bodyOf(
    correctPose(
      { points: p, cm: 200, runsLeft: false },
      { key: "toeOff", off: { hipExt: 12, kneeExt: 15, ankleExt: 10 } },
    ),
  );
  const change = (a, b, d) => jointAngle(c[a], c[b], c[d]) - jointAngle(p[a], p[b], p[d]);
  near(change("shoulder", "hip", "knee"), 12, "hip");
  near(change("hip", "knee", "ankle"), 15, "knee");
  near(change("knee", "ankle", "toe"), 10, "ankle");
  near(100 * length(c.toe, p.toe), 0, "toe");
});

test("arms: the arm that swings less goes further, and each elbow gets its angle", () => {
  // running to the right, the trunk leans 45°: the front arm hangs 25° in front of straight down, the back arm 25° behind it
  const at = (a, degrees, r) => {
    const g = (degrees * Math.PI) / 180;
    return { x: a.x + r * Math.sin(g), y: a.y + r * Math.cos(g) };
  };
  const arm = (shoulder, upper, elbow) => {
    const e = at(shoulder, upper, 0.12);
    return { shoulder, elbow: e, wrist: at(e, upper + 180 - elbow, 0.1) };
  };
  const [front, back] = [arm({ x: 0.6, y: 0.3 }, 25, 120), arm({ x: 0.62, y: 0.3 }, -25, 60)];
  const legs = (dx) =>
    Object.fromEntries(["hip", "knee", "ankle", "heel", "toe"].map((k) => [k, { x: 0.4 + dx, y: 0.5 }]));
  const second = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`${k}2`, v]));
  const p = { ...legs(0), ...front, ...second({ ...legs(0.02), ...back }) };
  const upper = ([a, b]) => deg(Math.atan2(b.x - a.x, b.y - a.y)); // + = in front of straight down
  const fix = (off, runsLeft = false) =>
    correctPose({ points: runsLeft ? mirror(p) : p, cm: 200, runsLeft }, { key: "arms", off });
  for (const runsLeft of [false, true]) {
    const { wrong, correct } = fix({ armSplit: 30, frontElbow: -30, backElbow: 30 }, runsLeft);
    const lines = runsLeft ? correct.map((l) => l.map(({ x, y }) => ({ x: 1 - x, y }))) : correct;
    const [forearm, upper2, forearm2] = lines;
    assert.deepStrictEqual([wrong.length, lines.length], [3, 3], "the upper part of the front arm is good");
    near(jointAngle(front.shoulder, ...forearm), 90, "front elbow");
    near(upper(upper2), -55, "only the back arm swings further: it was nearer to the trunk");
    near(jointAngle(...upper2, forearm2[1]), 90, "back elbow");
    near(100 * length(...forearm2), 10, "the arm keeps its length");
  }
  const small = fix({ armSplit: -20 });
  assert.deepStrictEqual(
    [small.wrong.length, small.correct.length],
    [1, 2],
    "a swing that is too big: the front arm, with its hand",
  );
  near(upper(small.correct[0]), 5, "the front arm goes down");
});

test("heel recovery: a heel that is too high goes down, and only the shin and the foot move", () => {
  const p = {
    shoulder: { x: 0.6, y: 0.2 },
    hip: { x: 0.5, y: 0.45 },
    knee: { x: 0.52, y: 0.66 },
    ankle: { x: 0.36, y: 0.55 },
    heel: { x: 0.33, y: 0.52 },
    toe: { x: 0.32, y: 0.62 },
  };
  const { correct } = correctPose({ points: p, cm: 200, runsLeft: false }, { key: "recovery", off: { recovery: 20 } });
  assert.strictEqual(correct.length, 4);
  const [knee, ankle] = correct[0];
  near(jointAngle(p.hip, knee, ankle) - jointAngle(p.hip, p.knee, p.ankle), 20, "knee");
  assert.ok(ankle.y > p.ankle.y, "the heel is lower");
});

test("knee drive: only the thigh, the shin and the foot move", () => {
  const p = {
    shoulder: { x: 0.55, y: 0.2 },
    hip: { x: 0.45, y: 0.45 },
    knee: { x: 0.6, y: 0.62 },
    ankle: { x: 0.5, y: 0.8 },
    heel: { x: 0.46, y: 0.83 },
    toe: { x: 0.56, y: 0.88 },
  };
  const { correct } = correctPose(
    { points: p, cm: 200, runsLeft: false },
    { key: "kneeDrive", off: { kneeDrive: 20, toesUp: -15 } },
  );
  assert.strictEqual(correct.length, 5, "no line for the trunk");
  const [[hip, knee], [, ankle], , [, toe]] = correct;
  near(deg(Math.atan2(knee.x - hip.x, knee.y - hip.y)) - deg(Math.atan2(0.15, 0.17)), 20, "thigh");
  near(jointAngle(knee, ankle, toe) - jointAngle(p.knee, p.ankle, p.toe), -15, "toes");
  assert.strictEqual(
    correctPose({ points: p, cm: 200, runsLeft: false }, { key: "kneeDrive", off: {} }),
    null,
    "nothing to draw when all is good",
  );
});

test("first push: the trunk, the direction of the push, the knee and the front thigh, with the toe on the ground", () => {
  const p = {
    shoulder: { x: 0.62, y: 0.15 },
    hip: { x: 0.5, y: 0.44 },
    knee: { x: 0.44, y: 0.63 },
    ankle: { x: 0.29, y: 0.82 },
    heel: { x: 0.24, y: 0.84 },
    toe: { x: 0.31, y: 0.88 },
    hip2: { x: 0.52, y: 0.44 },
    knee2: { x: 0.63, y: 0.6 },
    ankle2: { x: 0.6, y: 0.8 },
    heel2: { x: 0.58, y: 0.84 },
    toe2: { x: 0.68, y: 0.85 },
  };
  const off = { torso: 15, pushAngle: -14, kneeExt: 8, thighSplit: 25 };
  const { correct } = correctPose({ points: p, cm: 200, runsLeft: false }, { key: "push", off });
  const c = bodyOf({ correct });
  const [hip2, knee2] = correct[6];
  const up = (a, b) => deg(Math.atan2(a.y - b.y, b.x - a.x)); // the line from a to b, from the ground
  near(lean(c.hip, c.shoulder) - lean(p.hip, p.shoulder), 15, "torso");
  near(up(c.toe, c.hip) - up(p.toe, p.hip), -14, "push angle");
  near(jointAngle(c.hip, c.knee, c.ankle) - jointAngle(p.hip, p.knee, p.ankle), 8, "knee");
  near(100 * length(c.toe, p.toe), 0, "toe");
  const split = (h, k, h2, k2) => up(h2, k2) - up(h, k);
  near(split(c.hip, c.knee, hip2, knee2) - split(p.hip, p.knee, p.hip2, p.knee2), 25, "thigh split");
});

test("the saved points are from 0 to 1 over the picture", () => {
  const p = Array.from({ length: 33 }, () => ({ x: 500, y: 300 }));
  for (const s of Object.values(SIDES))
    [p[s.shoulder], p[s.toe]] = [
      { x: 500, y: 200 },
      { x: 520, y: 400 },
    ];
  const frames = [0, 0.1, 0.2].map((t) => ({ t, p }));
  const { push } = posesOf(frames, { pxPerM: 100, runsLeft: false }, [{ key: "push", time: 0.1, side: "left" }]);
  assert.strictEqual(push.cm, 260); // 1.3 × 200 px
  assert.deepStrictEqual([push.points.shoulder.y, push.points.toe.y], [0.1154, 0.8846]);
});

test("a jump from the front: the hips go to the right height, and only the knee that falls in goes out", () => {
  const p = {
    ...{
      shoulder: { x: 0.6, y: 0.2 },
      hip: { x: 0.56, y: 0.5 },
      knee: { x: 0.54, y: 0.68 },
      ankle: { x: 0.6, y: 0.86 },
    },
    ...{
      shoulder2: { x: 0.4, y: 0.2 },
      hip2: { x: 0.44, y: 0.5 },
      knee2: { x: 0.4, y: 0.68 },
      ankle2: { x: 0.4, y: 0.86 },
    },
    ...{ heel: { x: 0.6, y: 0.88 }, toe: { x: 0.62, y: 0.9 }, heel2: { x: 0.4, y: 0.88 }, toe2: { x: 0.38, y: 0.9 } },
  };
  const pose = { points: p, cm: 200 };
  // 10 cm deeper = 0.05 of the picture. The left knee is 12 cm inside its ankle, and 3 cm is the most.
  const dip = correctPose(pose, {
    key: "dip",
    off: { depthCm: 10, kneesInDip: -9 },
    aim: { depthCm: 26, kneesInDip: 3 },
  });
  const [shoulders, hips, , thigh, shin, , thigh2] = dip.correct;
  near(100 * shoulders[0].y, 25, "shoulders");
  near(100 * hips[0].y, 55, "hips");
  near(200 * (shin[1].x - shin[0].x), 3, "left knee, inside its ankle");
  near(100 * thigh2[1].x, 40, "the right knee stays");
  near(100 * thigh[1].y, 86 - (18 * 31) / 36, "the knee goes down with the hips");
  assert.deepStrictEqual(dip.wrong, [
    [p.hip, p.hip2],
    [p.hip, p.knee],
    [p.knee, p.ankle],
  ]);
  const landing = correctPose(pose, { key: "landing", off: { landingDropCm: -6 }, aim: { landingDropCm: 3 } });
  near(100 * landing.correct[1][0].y, 47, "straighter legs: the hips are higher");
  const top = correctPose(pose, { key: "top", off: { heightCm: 8 }, aim: { heightCm: 40 } });
  near(100 * (top.wrong[0][0].y - top.correct[0][0].y), 4, "8 cm higher");
  const good = { key: "squat", off: { kneesInLanding: -2 }, aim: { kneesInLanding: 14 } };
  assert.strictEqual(correctPose(pose, good), null, "the knee is good in this picture");
});
