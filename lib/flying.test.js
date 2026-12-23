import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseFlying, flyingRatings, flyingTargets } from "./flying.js";
import { runner } from "./testRunner.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake flying sprint: the hips pass cone A at v m/s and speed up by acc m/s². 50 px a metre, cone A at x 300.
function fake({ v = 9, acc = 0, fps = 60, slowMo = 1, mirror = false } = {}) {
  return Array.from({ length: Math.round(2 * fps * slowMo) }, (_, i) => {
    const time = i / fps / slowMo - 0.5; // real time, 0 at cone A
    const x = 300 + 50 * (v * time + (acc * time * time) / 2);
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
    p[23] = p[24] = { x: mirror ? 5000 - x : x, y: 400 };
    return { t: i / fps, p };
  });
}
const cones = [{ x: 300, y: 450 }, { x: 800, y: 450 }];

test("flying 10 m: time, top speed, the two halves", () => {
  const r = analyseFlying(fake(), { cones });
  near(r.seconds, 10 / 9, 0.01, "time");
  near(r.speed, 9, 0.05, "speed");
  near(r.firstHalf, r.secondHalf, 0.01, "even halves");
  assert.equal(r.speedingUp, false);
  assert.equal(r.fits, true);
});

test("flying 10 m: cone order, running left, slow motion and 30 fps do not matter", () => {
  near(analyseFlying(fake(), { cones: [...cones].reverse() }).seconds, 10 / 9, 0.01, "cones the other way round");
  const mirrored = cones.map((c) => ({ ...c, x: 5000 - c.x }));
  near(analyseFlying(fake({ mirror: true }), { cones: mirrored }).seconds, 10 / 9, 0.01, "running left");
  near(analyseFlying(fake({ slowMo: 4 }), { cones, slowMo: 4 }).seconds, 10 / 9, 0.01, "slow motion");
  near(analyseFlying(fake({ fps: 30 }), { cones }).seconds, 10 / 9, 0.02, "30 fps");
});

test("flying 10 m: still speeding up, wrong cones, and no result without both cones", () => {
  assert.equal(analyseFlying(fake({ v: 6, acc: 4 }), { cones }).speedingUp, true, "run-in too short");
  assert.equal(analyseFlying(fake(), { cones: [cones[0], { x: 400, y: 450 }] }).fits, false, "cones 2 m apart");
  assert.equal(analyseFlying(fake().slice(0, 60), { cones }), null, "the clip ends before cone B");
  assert.equal(analyseFlying(fake(), { cones: null }), null, "no cones");
});

test("flying 10 m: the steps and the technique between the cones", () => {
  // runner(): 1.2 m steps, 150 ms contacts, 100 ms in the air, 4 steps/s, torso 40°, 4.8 m/s.
  const pxPerM = 300 / (0.491 * 1.75);
  const at = (m) => ({ x: m * pxPerM, y: 490 });
  for (const [fps, slowMo] of [[120, 1], [240, 4]]) {
    const r = analyseFlying(runner({ secs: 3, fps, slowMo }), { cones: [at(1), at(11)], slowMo });
    const name = `${fps} fps`;
    near(r.speed, 4.8, 0.05, `${name} speed`);
    assert.ok(r.steps.count >= 7, `${name}: ${r.steps.count} steps between the cones`);
    near(r.steps.contactMs, 150, 15, `${name} contact`);
    near(r.steps.flightMs, 100, 15, `${name} flight`);
    near(r.steps.stepFreq, 4, 0.1, `${name} step frequency`);
    near(r.steps.stepLength, 1.2, 0.05, `${name} step length`);
    near(r.steps.sides.contactMs.left, r.steps.sides.contactMs.right, 10, `${name} left and right contact`);
    near(r.technique.torso, 40, 2, `${name} torso`);
    near(r.technique.footPlacementCm, 36, 6, `${name} foot placement`);
    near(r.technique.elbow, 92, 3, `${name} elbow`);
    assert.ok(Number.isFinite(r.technique.kneeTouchdown) && Number.isFinite(r.technique.shinToGround), `${name} knee and shin`);
  }
});

test("flying 10 m: targets and scores", () => {
  const r = { seconds: 1.2, heightCm: 180, steps: { contactMs: 95, stepFreq: 4.2, stepLength: 2.2 }, technique: { torso: 8 } };
  const elite = { level: "Elite", sex: "Male", heightCm: 150 };
  const { metrics: rated, categories, overall } = flyingRatings(r, elite);
  assert.deepEqual([rated.seconds.lo, rated.seconds.hi, rated.seconds.score], [1.03, 1.15, 58], "1.2 s is 0.05 s too slow");
  assert.equal(rated.contactMs.score, 100, "95 ms is inside 80–110");
  assert.equal(rated.stepFreq.score, 67, "4.2 is 0.2 below 4.4, with a range of 0.6");
  assert.equal(rated.stepLength.lo, 1.98, "the height on the day of the test, not the one of the profile");
  assert.equal(rated.stepLength.score, 100);
  assert.equal(rated.bounceCm.score, null, "not measured");
  const short = flyingRatings({ ...r, heightCm: undefined }, { level: "Elite" }).metrics.stepLength;
  assert.deepEqual([short.lo, short.score], [undefined, null], "no height, no target");
  assert.equal(categories[1].score, 89, "Rhythm: the average of 100, 67 and 100; the others are not measured");
  assert.equal(overall, Math.round((58 + 89 + 100) / 3), "the average of the categories that have a score");
});

test("flying 10 m: the targets follow the profile", () => {
  const born = (years) => new Date(Date.now() - years * 365.25 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const hi = (p) => flyingTargets(p).seconds.hi;
  for (const sex of ["Male", "Female", undefined]) {
    const ages = [10, 12.5, 14.5, 16.5, 25].map((y) => hi({ sex, dateOfBirth: born(y) }));
    assert.deepEqual(ages, [...ages].sort((a, b) => b - a), `${sex}: older is faster`);
    assert.ok(hi({ sex, level: "Elite" }) < hi({ sex, level: "Representative" }), `${sex}: elite is faster`);
  }
  assert.ok(flyingTargets({}).contactMs.hi > flyingTargets({ level: "Elite" }).contactMs.hi, "a beginner gets more room");
  const own = flyingTargets({ flyingTargets: { seconds: { lo: null, hi: 1.3 }, torso: { lo: 1, hi: 6 } } });
  assert.deepEqual([own.seconds.hi, own.seconds.own, own.torso.lo, own.elbow.own], [1.3, true, 1, false]);
});
