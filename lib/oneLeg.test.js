import assert from "node:assert/strict";
import { test } from "node:test";
import { correctPose, posesOf } from "./correctPose.js";
import { oneLegMoments } from "./moments.js";
import { analyseOneLeg, oneLegRatings, oneLegTargets, worseLeg } from "./oneLeg.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);
const G = 9.81;

// Fake front-on video, 300 px a metre, the floor at y 900. The athlete's left is on the right of the picture. jumps: [side,
// take-off s, height m, more]. more: kneeIn (cm) and drop (°, the free hip) for 0.4 s after the landing, lean (°), hold (s,
// then the other foot comes down), behind (m, how much higher in the picture it comes down), tiptoe: the athlete goes up on the
// toes before the take-off. roll: the camera is tilted this many degrees. The joints shake by up to 1 px. In the air the toes
// point down, so the joints of the feet are 1.5 cm higher than the toe tips.
function fake(jumps, { fps = 120, slowMo = 1, seconds = 20, roll = 0 } = {}) {
  let seed = 1;
  const shake = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  return Array.from({ length: Math.round(seconds * fps * slowMo) }, (_, i) => {
    const time = i / fps / slowMo;
    let up = 0;
    let stance = null; // null = on two feet
    let [knee, drop, lean, dip, toes, behind] = [0, 0, 0, 0, 0, 0];
    for (const [side, at, height, more = {}] of jumps) {
      const v = Math.sqrt(2 * G * height);
      const on = at + (2 * v) / G;
      const both = side === "both";
      if (time > at - 1 && time < on + (more.hold ?? 2.2) && !both) stance = side;
      if (more.tiptoe && time > at - 0.3 && time < on)
        toes = 0.035 * Math.min(1, (time - at + 0.3) / 0.1, (on - time) / 0.1);
      if (more.behind && time >= on + more.hold && time < on + 2.2) behind = more.behind;
      if (time > at && time < on) up = v * (time - at) - (G * (time - at) ** 2) / 2;
      if (time > at - 0.5 && time < at) dip = 0.15 * Math.sin((Math.PI * (time - at + 0.5)) / 0.5);
      if (time >= on && time < on + 0.4) {
        dip = 0.1 * Math.sin((Math.PI * (time - on)) / 0.4);
        [knee, drop, lean] = [more.kneeIn ?? 0, more.drop ?? 0, more.lean ?? 0];
      }
    }
    const p = Array.from({ length: 33 }, () => [0, 1]); // metres: [to the right of the picture, up]
    const out = { left: 1, right: -1 }; // the athlete's left is to the right
    for (const [side, [sh, hip, kn, an, he, toe]] of [
      ["left", [11, 23, 25, 27, 29, 31]],
      ["right", [12, 24, 26, 28, 30, 32]],
    ]) {
      const s = out[side];
      const lifted = stance && stance !== side ? 0.2 : 0; // the free foot
      const footX = stance ? s * 0.03 : s * 0.13;
      const hipY = 0.95 - dip - (stance && stance !== side ? 0.26 * Math.tan((drop * Math.PI) / 180) : 0);
      p[hip] = [s * 0.13, hipY];
      p[an] = [footX, 0.08 + lifted];
      p[kn] = [(s * 0.13 + footX) / 2 - (stance === side ? (s * knee) / 100 : 0), (hipY + 0.08 + lifted) / 2];
      p[he] = [footX, lifted + (up > 0 ? 0.015 : 0)];
      p[toe] = [footX, lifted + (up > 0 ? 0.015 : 0)];
      for (const k of [he, toe]) p[k][1] += (stance === side ? toes : 0) + (side === "right" ? behind : 0);
      p[sh] = [s * 0.18 + 0.5 * Math.tan((lean * Math.PI) / 180), 1.45 - dip];
    }
    const a = (roll * Math.PI) / 180;
    return {
      t: i / fps,
      p: p.map(([x, y]) => {
        const [px, py] = [500 + 300 * x, 900 - 300 * (y + up)];
        return {
          x: 500 + (px - 500) * Math.cos(a) - (py - 600) * Math.sin(a) + shake(),
          y: 600 + (px - 500) * Math.sin(a) + (py - 600) * Math.cos(a) + shake(),
        };
      }),
    };
  });
}

const SET = [
  ["left", 2, 0.15, { kneeIn: 2 }],
  ["left", 5.5, 0.18, { kneeIn: 2 }],
  ["right", 9.5, 0.14, { kneeIn: 7, drop: 9, lean: 12, hold: 0.8 }],
  ["right", 13, 0.12, { kneeIn: 7, drop: 9, lean: 12, hold: 0.8 }],
];

test("one-leg jump: finds the leg, the best height, the knee, the hip, the lean and the hold", () => {
  for (const [fps, slowMo, roll] of [
    [60, 1, 0],
    [120, 1, 2],
    [240, 4, 0],
    [30, 8, -2],
  ]) {
    const name = `${fps} fps, slow motion ${slowMo}, roll ${roll}`;
    const r = analyseOneLeg(fake(SET, { fps, slowMo, roll }), { slowMo });
    assert.deepStrictEqual(
      r.jumps.map((j) => j.side),
      ["left", "left", "right", "right"],
      name,
    );
    near(r.left.heightCm, 18, 0.8, `${name} left`);
    near(r.right.heightCm, 14, 0.8, `${name} right`);
    near(r.diffPct, 22, 5, `${name} difference`);
    assert.equal(r.weaker, "right");
    near(r.at / slowMo, 9.5, 0.03, `${name} at: the best jump of the weaker leg`);
    near(r.left.kneeInLanding, 2, 1.2, `${name} left knee`);
    near(r.right.kneeInLanding, 7, 1.2, `${name} right knee`);
    near(r.right.kneeInDip, 0, 1.2, `${name} right knee in the dip`);
    near(r.left.hipDrop, 0, 2, `${name} left hip`);
    near(r.right.hipDrop, 9, 2, `${name} right hip`);
    near(r.right.lean, 12, 2, `${name} lean`);
    assert.equal(r.left.holdSeconds, 2, `${name} hold`);
    near(r.right.holdSeconds, 0.8, 0.1, `${name} short hold`);
  }
});

test("one-leg jump: time on the toes before the take-off is not in the air, and a free foot behind the other one ends the hold", () => {
  const jumps = [
    ["left", 2, 0.07, { tiptoe: true, hold: 0.7, behind: 0.04 }],
    ["left", 5.5, 0.1, { tiptoe: true, hold: 1, behind: 0.04 }],
  ];
  const r = analyseOneLeg(fake(jumps, { fps: 30, slowMo: 8, seconds: 9 }), { slowMo: 8 });
  assert.equal(r.jumps.length, 2);
  jumps.forEach(([, , height, { hold }], i) => {
    near(r.jumps[i].heightCm, 100 * height, 1.5, `height ${i}`);
    near(r.jumps[i].holdSeconds, hold, 0.06, `hold ${i}`);
  });
});

test("one-leg jump: a jump on two legs does not count, one leg gives no difference, and the end of the video no hold", () => {
  assert.equal(analyseOneLeg(fake([["both", 2, 0.3]], { seconds: 6 })), null);
  assert.equal(analyseOneLeg(fake([], { seconds: 3 })), null, "only standing");
  const one = analyseOneLeg(fake([["both", 2, 0.3], SET[1]], { seconds: 6.8 }));
  assert.deepStrictEqual([one.left.count, one.right, one.diffPct, one.weaker], [1, null, null, null]);
  assert.equal(one.left.holdSeconds, null, "the video ends too early");
});

test("one-leg ratings: the worse leg counts, each leg has its own score, and the difference is for the weaker leg", () => {
  const leg = { heightCm: 22, kneeInDip: 0, kneeInLanding: 1, hipDrop: 2, lean: 3, holdSeconds: 2 };
  const r = {
    left: leg,
    right: { ...leg, heightCm: 16, kneeInLanding: 9, holdSeconds: 1 },
    diffPct: 27,
    weaker: "right",
  };
  const targets = oneLegTargets({ sex: "Male" });
  assert.deepStrictEqual([targets.heightCm.lo, targets.heightCm.hi], [18, 27], "a man");
  const all = oneLegRatings(r, targets);
  assert.deepStrictEqual([all.metrics.heightCm.value, all.metrics.kneeInLanding.value], [16, 9]);
  assert.deepStrictEqual(all.metrics.heightCm.sides, { left: 22, right: 16 });
  assert.equal(worseLeg(r, "holdSeconds"), "right");
  assert.equal(oneLegRatings(r, targets, "left").overall, 100);
  assert.equal(oneLegRatings(r, targets, "left").metrics.diffPct.value, null);
  assert.equal(oneLegRatings(r, targets, "right").metrics.diffPct.value, 27);
  assert.ok(oneLegRatings(r, targets, "right").overall < 80);
  assert.equal(oneLegRatings({ ...r, right: null, diffPct: null, weaker: null }, targets, "right").overall, null);
});

test("one-leg jump: the lines on the picture put the knee, the hips and the body at the end of their targets", () => {
  const targets = oneLegTargets({ level: "Beginner" });
  for (const roll of [0, 3, -3])
    for (const [bad, good] of [
      ["left", "right"],
      ["right", "left"],
    ]) {
      const name = `${bad}, roll ${roll}`;
      const frames = fake(
        [
          [good, 2, 0.15],
          [bad, 6, 0.14, { kneeIn: 9, drop: 14, lean: 16 }],
        ],
        { seconds: 10, roll },
      );
      const r = analyseOneLeg(frames);
      const legs = Object.fromEntries(["left", "right"].map((s) => [s, oneLegRatings(r, targets, s)]));
      const moments = Object.fromEntries(oneLegMoments(r, legs).map((m) => [m.key, m]));
      const poses = JSON.parse(JSON.stringify(posesOf(frames, r, Object.values(moments)))); // as Firestore gives it back
      const lines = (key) => correctPose(poses[key], moments[key]);
      assert.equal(lines(`${good}-landing`), null, `${name}: nothing to draw for the good leg`);
      const { wrong, correct } = lines(`${bad}-landing`);
      assert.equal(wrong.length, 5, `${name}: the leg, the hips and both sides of the body`);
      const [[sh, sh2], [hip, hip2], , [, knee], [, ankle]] = correct;
      const deg = (x) => (x * 180) / Math.PI;
      const drop = deg(Math.atan2(hip2.y - hip.y, Math.abs(hip2.x - hip.x)));
      near(drop + (bad === "left" ? -1 : 1) * r.level.tilt, 6, 0.5, `${name} hip drop`);
      const line = hip.x + ((knee.y - hip.y) / (ankle.y - hip.y)) * (ankle.x - hip.x);
      near((knee.x - line) * Math.sign(hip2.x - hip.x) * poses[`${bad}-landing`].cm, 3, 0.5, `${name} knee`);
      const across = (sh.x + sh2.x - hip.x - hip2.x) / 2;
      near(
        Math.abs(deg(Math.atan2(across, (hip.y + hip2.y - sh.y - sh2.y) / 2)) - r.level.side),
        8,
        0.6,
        `${name} lean`,
      );
    }
});
