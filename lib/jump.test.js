import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseJump, jumpRatings, jumpTargets } from "./jump.js";
import { jumpCoach } from "./coaching.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake video: the athlete stands, then jumps 30 cm at 1 s and 35 cm at 3 s. 300 px a metre, the ground at y 900.
// The joints shake by up to 2 px, as pose models do. In the air the toes point down, so the joints of the feet are 1.5 cm
// higher than the toe tips.
const G = 9.81;
const JUMPS = [
  [1, 0.3],
  [3, 0.35],
]; // [take-off s, height m]
function fake({ fps = 60, slowMo = 1, seconds = 4.5 } = {}) {
  return Array.from({ length: Math.round(seconds * fps * slowMo) }, (_, i) => {
    const time = i / fps / slowMo; // real time
    let up = 0; // m the feet are off the ground
    for (const [at, height] of JUMPS) {
      const v = Math.sqrt(2 * G * height);
      const air = time - at;
      if (air > 0 && air < (2 * v) / G) up = v * air - (G * air * air) / 2;
    }
    const y = (m) => 900 - 300 * (m + up) + 2 * Math.sin(i * 1.7);
    const p = Array.from({ length: 33 }, () => ({ x: 500, y: y(1) }));
    p[23] = p[24] = { x: 500, y: y(0.95) }; // hips
    p[27] = p[28] = { x: 500, y: y(0.08) }; // ankles
    for (const f of [29, 30, 31, 32]) p[f] = { x: 500, y: y(up > 0 ? 0.015 : 0) }; // heels and toes
    return { t: i / fps, p };
  });
}

test("jump: height from the time in the air, best of two jumps", () => {
  const r = analyseJump(fake());
  assert.equal(r.jumps.length, 2);
  near(r.jumps[0].heightCm, 30, 1, "first jump");
  near(r.jumps[0].at, 1, 0.01, "take-off");
  near(r.heightCm, 35, 1, "best jump");
  near(r.flight, 2 * Math.sqrt((2 * 0.35) / G), 0.01, "flight time");
});

test("jump: slow motion and 30 fps", () => {
  near(analyseJump(fake({ slowMo: 4 }), { slowMo: 4 }).heightCm, 35, 1, "slow motion");
  near(analyseJump(fake({ fps: 30 })).heightCm, 35, 1.5, "30 fps");
});

test("jump: no jump when the athlete only stands, and a jump cut off by the end of the video does not count", () => {
  assert.equal(analyseJump(fake({ seconds: 0.9 })), null, "only standing");
  const cut = analyseJump(fake({ seconds: 3.2 }));
  assert.equal(cut.jumps.length, 1, "the second jump is still in the air at the end");
  near(cut.heightCm, 30, 1, "the first jump counts");
});

// Fake front-on video: a dip of 30 cm over 0.65 s before each jump, the hips 60 px apart, and the left knee
// 5 cm inside the ankle for 0.3 s after each landing. 300 px a metre, as above.
const DIP = 0.3;
const DIP_SECS = 0.65;
function front({ fps = 60, slowMo = 1 } = {}) {
  return fake({ fps, slowMo }).map((f, i) => {
    const time = i / fps / slowMo;
    let dip = 0;
    let knockKnee = false;
    for (const [at, height] of JUMPS) {
      const u = (time - (at - DIP_SECS)) / DIP_SECS;
      if (u > 0 && u < 1) dip = DIP * Math.sin(Math.PI * u);
      const landing = at + 2 * Math.sqrt((2 * height) / G);
      if (time > landing && time < landing + 0.3) knockKnee = true;
    }
    const p = f.p.map((q) => ({ ...q }));
    for (const j of [11, 12, 23, 24]) p[j].y += 300 * dip; // shoulders and hips go down; feet stay
    p[25] = { x: 0, y: (p[23].y + p[27].y) / 2 };
    p[26] = { x: 0, y: p[25].y };
    for (const [hip, knee, ankle, x] of [
      [23, 25, 27, 530],
      [24, 26, 28, 470],
    ]) {
      p[hip] = { ...p[hip], x };
      p[ankle] = { ...p[ankle], x };
      p[knee].x = x;
    }
    if (knockKnee) p[25].x -= 15; // the athlete's left is on the right of the picture: inside = smaller x
    return { t: f.t, p };
  });
}

test("jump from the front: the dip, its timing, the power and the knees", () => {
  for (const [fps, slowMo] of [
    [60, 1],
    [30, 1],
    [240, 4],
  ]) {
    const r = analyseJump(front({ fps, slowMo }), { slowMo, weightKg: 70 });
    const name = `${fps} fps`;
    near(r.heightCm, 35, 1.5, `${name} height`);
    near(r.depthCm, 30, 1.5, `${name} dip`);
    near(r.takeOffSeconds, DIP_SECS, 0.04, `${name} time to take-off`);
    near(r.downSeconds, DIP_SECS / 2, 0.04, `${name} down`);
    near(r.upSeconds, DIP_SECS / 2, 0.04, `${name} up`);
    near(r.rsiMod, 0.35 / DIP_SECS, 0.04, `${name} RSI-modified`);
    near(r.takeOffCm, 0, 1, `${name} hips at take-off`);
    near(r.landingDropCm, 0, fps === 30 ? 2 : 1, `${name} landing`); // 6 ms, a fifth of a picture at 30 fps, is 1.5 cm
    const air = 2 * Math.sqrt((2 * 0.35) / G);
    near(r.times.dip / slowMo, 3 - DIP_SECS / 2, 0.04, `${name} moment of the dip`);
    near(r.times.top / slowMo, 3 + air / 2, 0.02, `${name} moment of the top`);
    near(r.times.landing / slowMo, 3 + air, 0.02, `${name} moment of the landing`);
    assert.ok(r.times.squat >= r.times.landing, `${name} the landing comes before the bend`);
    near(r.kneesIn.landing.left, 5, 0.5, `${name} left knee in at the landing`);
    near(r.kneesIn.landing.right, 0, 0.5, `${name} right knee at the landing`);
    near(r.kneesIn.dip.left, 0, 0.5, `${name} left knee in the dip`);
    near(r.spreadCm, 5, 1.5, `${name} spread`);
    near(r.powerW, 60.7 * r.heightCm + 45.3 * 70 - 2055, 0.01, `${name} power`);
  }
});

test("jump: an athlete who lands nearer to the phone each time is lower in the picture", () => {
  // from the top of the first jump the whole body is 40 px lower, and from the top of the second one 80 px
  const tops = JUMPS.map(([at, height]) => at + Math.sqrt((2 * height) / G));
  const frames = front().map(({ t, p }) => {
    const nearer = 40 * tops.reduce((sum, top) => sum + Math.min(1, Math.max(0, (t - top) / 0.2 + 0.5)), 0);
    return { t, p: p.map((q) => ({ ...q, y: q.y + nearer })) };
  });
  const [still, moved] = [analyseJump(front()), analyseJump(frames)];
  assert.equal(moved.jumps.length, 2);
  moved.jumps.forEach((j, i) => {
    near(j.at, still.jumps[i].at, 0.02, `take-off ${i + 1}`);
    near(j.depthCm, 30, 1.5, `dip ${i + 1}`);
    near(j.takeOffSeconds, DIP_SECS, 0.05, `time to take-off ${i + 1}`);
  });
});

test("jump: pictures that are missing hide only the numbers that need them", () => {
  const all = analyseJump(front());
  const first = all.jumps[0];
  const without = (from, to) => analyseJump(front().filter(({ t }) => t <= from || t >= to));

  const dip = without(first.at - 0.5, first.at - 0.2).jumps[0];
  near(dip.heightCm, first.heightCm, 0.5, "the height stays");
  assert.deepEqual([dip.depthCm, dip.takeOffSeconds, dip.rsiMod, dip.kneesIn.dip, dip.times.dip], Array(5).fill(null));
  assert.ok(dip.kneesIn.landing);

  const on = first.at + first.flight;
  const landing = without(on + 0.12, on + 0.35).jumps[0];
  near(landing.depthCm, first.depthCm, 0.5, "the dip stays");
  assert.deepEqual([landing.kneesIn.landing, landing.landingDropCm, landing.times.squat], [null, null, null]);

  assert.equal(without(first.at + 0.1, first.at + 0.3).jumps.length, 1, "a gap in the air: no jump");
});

test("jump targets: rough ones from the age and the height, and the profile's own", () => {
  const when = new Date("2026-12-21");
  const adult = jumpTargets({ heightCm: 180 }, when);
  assert.deepStrictEqual(adult.heightCm, { lo: 38, hi: 60, noMax: true, own: false }, "no age = an adult");
  assert.deepStrictEqual(adult.depthCm, { lo: 27, hi: 40, own: false }, "15–22 % of the height");
  assert.equal(jumpTargets({}, when).depthCm, null, "the dip needs a height");
  const kid = jumpTargets({ dateOfBirth: "2014-06-01" }, when);
  assert.equal(kid.heightCm.lo, 25, "12 years old");
  assert.deepStrictEqual(
    jumpTargets({ sex: "Female" }, when).heightCm,
    { lo: 28, hi: 45, noMax: true, own: false },
    "a woman",
  );
  assert.equal(jumpTargets({ sex: "Male", dateOfBirth: "2014-06-01" }, when).heightCm.lo, 26, "a 12-year-old boy");
  const elite = jumpTargets({ sex: "Male", level: "Elite" }, when);
  assert.deepStrictEqual(
    [elite.heightCm.lo, elite.heightCm.hi, elite.rsiMod.lo],
    [48, 72, 0.48],
    "an elite man: 20 % more",
  );
  const own = jumpTargets({ jumpTargets: { heightCm: { lo: 45, hi: null }, rsiMod: { lo: 0.9, hi: null } } }, when);
  assert.deepStrictEqual(
    own.heightCm,
    { lo: 45, hi: 60, noMax: true, own: true },
    "an own low end, the rough high end",
  );
  assert.equal(own.rsiMod, null, "an own target that is not a range is left out");

  const r = { heightCm: 30, rsiMod: 0.5, takeOffSeconds: 0.7, depthCm: 30, kneesIn: { dip: { left: 1, right: 6 } } };
  const { metrics, categories } = jumpRatings(r, adult);
  assert.equal(metrics.heightCm.score, 64, "8 cm below 38, with a range of 22");
  assert.equal(jumpRatings({ ...r, heightCm: 95 }, adult).metrics.heightCm.score, 100, "a jump cannot be too high");
  assert.equal(jumpRatings({ ...r, depthCm: 60 }, adult).metrics.depthCm.score, 0, "a dip can be too deep");
  assert.equal(metrics.kneesInDip.value, 6, "the worse knee");
  assert.equal(metrics.kneesInLanding.value, null);
  assert.equal(categories[0].score, Math.round((64 + 100) / 2));
  const { priorities } = jumpCoach(r, adult);
  assert.deepStrictEqual(
    priorities.map((p) => p.title),
    ["Knees fall in on the way down", "A low jump"],
    "the knee is 3/8 of its range out, the height 8/22",
  );
});
