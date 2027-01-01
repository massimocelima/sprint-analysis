import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseBridge, BRIDGE_FIXES, bridgeTargets, legDifference } from "./bridge.js";
import { bridgeCoach, drillsFor } from "./coaching.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake side-on video: the athlete sits, lies down with the left heel on a box of 60 cm, lifts the hips, and stands up. A lift of
// 1 goes all the way up. lifts: the height of each one. rest: [after this lift, seconds]. Joints that shake by up to 2 px.
const PX = 300;
const LIE = 3; // s
function fake({ lifts = Array(12).fill(1), lift = 2, fps = 15, slowMo = 1, flip = false, swap = false, rest = [99, 0] } = {}) {
  let seed = 1;
  const shake = () => 4 * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  const end = LIE + lifts.length * lift + rest[1];
  return Array.from({ length: Math.round((end + 3) * fps) }, (_, i) => {
    const t = i / fps;
    let u = t - LIE;
    if (u > rest[0] * lift) u = Math.max(rest[0] * lift, u - rest[1]);
    const k = Math.floor(u / lift);
    const high = (lifts[k] ?? 0) * Math.sin(Math.PI * (u / lift - k)) ** 2;
    const on = t >= LIE && t <= end;
    const shoulder = on ? [0, 0.1] : [0.5, 1.4 - (t < LIE ? 0.8 : 0)];
    const ankle = on ? [1.185, 0.6] : [0.9, 0.08];
    const up = 0.63 * high; // how steep the trunk is
    const hip = on ? [0.5 * Math.cos(up), 0.1 + 0.5 * Math.sin(up)] : [0.5, t < LIE ? 0.1 : 0.9];
    const joints = (foot, out) => {
      const [dx, dy] = [foot[0] - hip[0], foot[1] - hip[1]];
      const d = Math.hypot(dx, dy);
      const o = Math.sqrt(Math.max(0, 0.43 ** 2 - (d / 2) ** 2)) * out;
      return [hip[0] + dx / 2 - (o * dy) / d, hip[1] + dy / 2 + (o * dx) / d];
    };
    const at = ([x, y]) => ({ x: 640 + (flip ? -1 : 1) * PX * (x - 0.6) + shake() / 2, y: 600 - PX * y + shake() / 2 });
    const p = Array.from({ length: 33 }, () => at(shoulder));
    const free = [hip[0] + 0.4, hip[1] + 0.45]; // the other leg, with the knee up
    for (const [s, foot] of [[swap ? 1 : 0, ankle], [swap ? 0 : 1, free]]) {
      p[23 + s] = at(hip);
      p[25 + s] = at(joints(foot, 1));
      p[27 + s] = at(foot);
      p[29 + s] = at([foot[0] + 0.03, foot[1] - 0.06]);
      p[31 + s] = at([foot[0] + 0.05, foot[1] + 0.15]);
    }
    return { t: t * slowMo, p };
  });
}

test("bridge: counts the lifts, at each video speed, to both sides, and when left and right are mixed up", () => {
  for (const options of [{}, { fps: 30 }, { fps: 60, slowMo: 4 }, { flip: true }, { swap: true }, { lift: 1.2 }]) {
    const name = JSON.stringify(options);
    const r = analyseBridge(fake(options), { slowMo: options.slowMo, side: "left" });
    assert.deepEqual([r?.reps, r?.partial, r?.side], [12, 0, "left"], name);
    near(r.repSeconds, options.lift ?? 2, 0.1, `${name} time`);
    near(r.topAngle, 176, 6, `${name} hips`);
    near(r.kneeAngle, 160, 10, `${name} knee`);
    assert.ok(r.times.bottom < r.times.top && r.times.top < r.times.last, `${name} order`);
  }
});

test("bridge: a low lift does not count, and a long rest ends the set", () => {
  const tired = analyseBridge(fake({ lifts: [1, 1, 1, 1, 0.55, 1, 0.5] }), { side: "left" });
  assert.deepEqual([tired.reps, tired.partial], [5, 2]);
  assert.deepEqual(tired.lifts.map((l) => l.full), [true, true, true, true, false, true, false]);
  assert.equal(analyseBridge(fake({ rest: [8, 9] }), { side: "left" }).reps, 8, "8 lifts, a rest, and 4 more");
  assert.equal(analyseBridge(fake({ lifts: [0, 0, 0] }), { side: "left" }), null, "only lies down");
});

test("bridge: targets, the difference between the legs, and a drill for each fault", () => {
  assert.deepEqual([bridgeTargets().reps.lo, bridgeTargets({ level: "Elite" }).reps.lo], [25, 30]);
  const t = (side, reps) => ({ side, result: { reps } });
  assert.deepEqual(legDifference([t("left", 20), t("right", 28), t("left", 30)]), { left: 20, right: 28, diff: 8, weaker: "left" });
  assert.equal(legDifference([t("left", 20)]).diff, null);
  for (const [key, sides] of Object.entries(BRIDGE_FIXES))
    for (const [side, text] of Object.entries(sides)) {
      const named = text.split("Drills: ")[1].split(", ").length;
      assert.equal(drillsFor(key, side, BRIDGE_FIXES, false).length, named, `${key} ${side}`);
    }
  const good = { reps: 40, topAngle: 172, kneeAngle: 160, repSeconds: 2 };
  const titles = (r) => bridgeCoach({ ...good, ...r }, bridgeTargets()).priorities.map((p) => p.title);
  assert.deepEqual([titles({}), titles({ reps: 12 })], [[], ["The back of the thigh gets tired early"]]);
});
