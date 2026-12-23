import assert from "node:assert/strict";
import { test } from "node:test";
import { correctPose, posesOf } from "./correctPose.js";
import { shotMoments } from "./moments.js";
import { jointAngle, SIDES } from "./sprint.js";
import { analyseShot, findKicks, footDifference, shotRatings, shotTargets, TAP_SECS } from "./shot.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);
const rad = (d) => (d * Math.PI) / 180;

// Fake side-on video, 200 px a metre, the ground at y 900, the ball at x 0 m. kicks: [the contact in s, ball km/h, more].
// more: plant (cm behind the ball), knee (standing knee bend), lean, swing (kicking knee bend), launch (°).
// The athlete walks back between the kicks. mirror: the shot goes to the left. The joints shake by up to 1 px.
function fake(kicks, { fps = 240, slowMo = 8, side = "right", mirror = false, seconds = 8 } = {}) {
  let seed = 1;
  const shake = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const px = ([x, y]) => ({ x: 960 + (mirror ? -1 : 1) * 200 * (x - 1), y: 900 - 200 * y });
  const [kick, stand] = [SIDES[side], SIDES[side === "right" ? "left" : "right"]];
  const TH = 0.44; // m: the thigh and the shin
  const down = ([x, y], angle, long = TH) => [x + long * Math.sin(rad(angle)), y - long * Math.cos(rad(angle))];
  const frames = Array.from({ length: Math.round(seconds * fps) }, (_, i) => {
    const time = i / fps;
    const [at, , more = {}] = kicks.find(([k]) => time < k + 1) ?? kicks.at(-1);
    const { plant = 10, knee = 26, lean = 8, swing = 100 } = more;
    const s = time - at; // 0 = the contact
    const p = Array.from({ length: 33 }, () => [0, 1]);
    // the standing leg: the middle of the foot is plant behind the ball
    const foot = [-plant / 100, 0];
    p[stand.heel] = [foot[0] - 0.12, 0];
    p[stand.toe] = [foot[0] + 0.12, 0];
    p[stand.ankle] = [foot[0] - 0.08, 0.08];
    p[stand.knee] = [p[stand.ankle][0] + TH * Math.sin(rad(knee / 2)), 0.08 + TH * Math.cos(rad(knee / 2))];
    const hip = [p[stand.knee][0] - TH * Math.sin(rad(knee / 2)), p[stand.knee][1] + TH * Math.cos(rad(knee / 2))];
    p[stand.hip] = p[kick.hip] = hip;
    p[stand.shoulder] = p[kick.shoulder] = [hip[0] - 0.5 * Math.sin(rad(lean)), hip[1] + 0.5 * Math.cos(rad(lean))];
    // the kicking leg: the knee opens from the full bend, 0.1 s before the contact, and the foot passes the ball at 0
    const open = Math.min(1, Math.max(0, (s + 0.1) / 0.1));
    const thigh = -20 + 45 * Math.min(1, Math.max(0, (s + 0.15) / 0.15));
    p[kick.knee] = down(hip, thigh);
    p[kick.ankle] = down(p[kick.knee], thigh - swing + (swing - 35) * open);
    p[kick.toe] = [p[kick.ankle][0] + 0.14, p[kick.ankle][1] - 0.08];
    p[kick.heel] = [p[kick.ankle][0] - 0.05, p[kick.ankle][1] - 0.08];
    // so that the middle of the foot is 11 cm behind the ball at the contact, and then goes on at 15 m/s
    const end = down(down(hip, 25), 25 - 35);
    const shift = -0.11 - (end[0] + 0.07);
    for (const part of ["ankle", "toe", "heel"]) p[kick[part]][0] += shift * open + (s > 0 ? Math.min(0.8, 15 * s) : 0);
    // back to the start, slowly: the whole body is behind the ball
    const away = s > 0.5 || s < -0.5 ? 1.5 : 0;
    return {
      t: time * slowMo,
      p: p.map(([x, y]) => px([x - away, y])).map((q) => ({ x: q.x + shake(), y: q.y + shake() })),
    };
  });
  const cones = [px([0, 0]), px([3, 0])];
  // What the user taps: the ball in 2 pictures after each kick.
  const tap = (found) =>
    Object.fromEntries(
      found.map(({ at }, i) => {
        const [contact, kmh, { launch = 10 } = {}] = kicks[i];
        return [
          at,
          TAP_SECS.map((secs) => {
            const t = (contact + secs) * slowMo;
            const far = (kmh / 3.6) * secs;
            return { t, ...px([far * Math.cos(rad(launch)), 0.11 + far * Math.sin(rad(launch))]) };
          }),
        ];
      }),
    );
  return { frames, cones, tap };
}

for (const mirror of [false, true])
  for (const side of ["left", "right"])
    test(`3 shots with the ${side} foot, to the ${mirror ? "left" : "right"}`, () => {
      const kicks = [
        [1.5, 80],
        [4, 92, { launch: 14 }],
        [6.5, 85],
      ];
      const { frames, cones, tap } = fake(kicks, { side, mirror });
      const options = { slowMo: 8, cones, side };
      const found = findKicks(frames, options);
      assert.strictEqual(found.length, 3);
      found.forEach(({ at }, i) => near(at / 8, kicks[i][0], 0.006, "contact"));
      assert.strictEqual(analyseShot(frames, options), null); // no ball yet

      const r = analyseShot(frames, { ...options, balls: tap(found) });
      assert.strictEqual(r.count, 3);
      near(r.ballKmh, 92, 0.5, "ball speed of the fastest shot");
      near(r.launch, 14, 0.5, "launch");
      near(r.plantCm, 10, 1.5, "standing foot");
      near(r.plantKnee, 26, 3, "standing knee");
      near(r.lean, 8, 1.5, "lean");
      near(r.backswing, 100, 4, "swing back");
      assert.strictEqual(r.at, found[1].at);
      assert.ok(r.times.backswing < r.times.contact);
      assert.ok(r.fits);

      // one shot is not tapped: it does not count
      const one = analyseShot(frames, { ...options, balls: { [found[0].at]: tap(found)[found[0].at] } });
      assert.strictEqual(one.count, 1);
      near(one.ballKmh, 80, 0.5, "one shot");
    });

// Each wrong number of the picture must be at the near end of its target in the green lines.
for (const mirror of [false, true])
  for (const [name, more, aim] of [
    ["low and stiff", { plant: 45, knee: 4, lean: 34, swing: 60 }, { plant: 20, knee: 15, lean: 20, swing: 85 }],
    ["over the ball", { plant: -20, knee: 65, lean: -14 }, { plant: 0, knee: 45, lean: 0 }],
  ])
    test(`the lines on the pictures of a shot, ${name}, to the ${mirror ? "left" : "right"}`, () => {
      const { frames, cones, tap } = fake([[1.5, 80, more]], { mirror, seconds: 3 });
      const options = { slowMo: 8, cones, side: "right" };
      const r = analyseShot(frames, { ...options, balls: tap(findKicks(frames, options)) });
      const moments = shotMoments(r, shotRatings(r, shotTargets()).metrics);
      const poses = JSON.parse(JSON.stringify(posesOf(frames, r, moments))); // as Firestore gives it back
      const lines = Object.fromEntries(moments.map((m) => [m.key, correctPose(poses[m.key], m)]));

      const { points, cm } = poses.contact;
      const { correct } = lines.contact; // the kicking foot does not move, so it has no lines
      const [[shoulder, hip], [, knee], [, ankle]] = correct;
      const [[hip2, knee2], [, ankle2], [, heel2], [, toe2]] = correct.slice(-5);
      const dir = mirror ? -1 : 1;
      const plant = more.plant - dir * cm * ((heel2.x + toe2.x - points.heel2.x - points.toe2.x) / 2);
      near(plant, aim.plant, 1.5, "standing foot");
      near(180 - jointAngle(hip2, knee2, ankle2), aim.knee, 1.5, "standing knee");
      assert.ok(dir * (knee2.x - (hip2.x + ankle2.x) / 2) > 0, "the standing knee points forward");
      near((Math.atan2(-dir * (shoulder.x - hip.x), hip.y - shoulder.y) * 180) / Math.PI, aim.lean, 1.5, "lean");
      const long = (a, b) => cm * Math.hypot(a.x - b.x, a.y - b.y);
      near(long(hip, knee), long(points.hip, points.knee), 0.5, "the thigh keeps its length");
      near(long(knee, ankle), long(points.knee, points.ankle), 0.5, "the shin keeps its length");
      near(long(ankle, points.ankle), 0, 12, "the kicking foot is at the ball, or the leg is straight");
      if (aim.swing) {
        const [[k, a]] = lines.backswing.correct.filter(([from]) => from.x === poses.backswing.points.knee.x);
        near(180 - jointAngle(poses.backswing.points.hip, k, a), aim.swing, 1.5, "swing back");
      } else assert.strictEqual(lines.backswing, null, "a good swing back has no lines");
    });

test("a wrong tap gives a speed that does not fit", () => {
  const { frames, cones, tap } = fake([[1.5, 400]], { seconds: 3 });
  const options = { slowMo: 8, cones, side: "right" };
  assert.strictEqual(analyseShot(frames, { ...options, balls: tap(findKicks(frames, options)) }).fits, false);
  assert.deepStrictEqual(findKicks(frames, { ...options, cones: cones.slice(1) }), []);
});

test("the targets come from the age, the sex and the level, or are the profile's own", () => {
  const when = new Date("2026-12-23");
  const boy = { sex: "Male", dateOfBirth: "2012-06-01" };
  assert.deepStrictEqual(shotTargets(boy, when).ballKmh, { lo: 65, hi: 82, noMax: true, own: false });
  assert.ok(shotTargets({ ...boy, level: "Elite" }, when).ballKmh.lo > 65);
  assert.ok(shotTargets({ ...boy, sex: "Female" }, when).ballKmh.hi < 82);
  assert.strictEqual(shotTargets({ shotTargets: { ballKmh: { lo: 80 } } }).ballKmh.lo, 80);

  const good = { ballKmh: 120, plantCm: 10, plantKnee: 26, lean: 8, backswing: 130 };
  assert.strictEqual(shotRatings(good, shotTargets(boy, when)).overall, 100); // no upper limit for speed and swing
  assert.ok(shotRatings({ ...good, plantCm: -15 }, shotTargets(boy, when)).overall < 100);
});

test("the slower foot, against the fastest shot of the other foot", () => {
  const shot = (side, ballKmh) => ({ side, result: { ballKmh } });
  const d = footDifference([shot("left", 60), shot("right", 80), shot("left", 68)]);
  assert.strictEqual(d.slower, "left");
  near(d.diffPct, 15, 0.01, "difference");
  assert.strictEqual(footDifference([shot("left", 60)]).diffPct, null);
});
