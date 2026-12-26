import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseHops, hopRatings, hopTargets } from "./hop.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake front-on video: the athlete stands 1 s, dips 0.6 s, jumps 0.25 m, and then does the hops: [contact s, height m].
// The hips go 6 cm down in each contact and the left knee comes 5 cm in. After the last landing the athlete stands.
// The phone is 0.9 m high and 3.5 m away, and the athlete moves 2 cm nearer in each hop. walk: the athlete first walks
// back from the phone, for 1.5 s. The joints shake by up to 2 px. In the air the
// toes point down, so the toe joints are 1.5 cm higher than the toe tips.
const G = 9.81;
const airTime = (height) => 2 * Math.sqrt((2 * height) / G);
function fake({ hops, fps = 240, slowMo = 1, sets = 1, walk = false }) {
  let seed = 1;
  const shake = () => 2 * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const parts = []; // { from, to, height (a jump), bend (on the floor) }
  let end = 0;
  const add = (seconds, part) => parts.push({ from: end, to: (end += seconds), ...part });
  if (walk) add(1.5, { bend: 0, walk: true });
  for (let k = 0; k < sets; k++) {
    add(1, { bend: 0 });
    add(0.6, { bend: 0.3 });
    add(airTime(0.25), { height: 0.25 });
    for (const [contact, height] of hops) {
      add(contact, { bend: 0.06, knee: 0.05 });
      add(airTime(height), { height });
    }
    add(0.4, { bend: 0.1 });
    add(1, { bend: 0 });
  }
  return Array.from({ length: Math.floor(end * fps) }, (_, i) => {
    const time = i / fps;
    const k = parts.findIndex((q) => time < q.to);
    const { from, to, height, bend = 0, knee = 0 } = parts[k];
    const u = time - from;
    const feet = height ? Math.sqrt(2 * G * height) * u - (G * u * u) / 2 : 0;
    const down = Math.sin((Math.PI * u) / (to - from));
    const away = parts[k].walk ? 1.5 + (2 * u) / (to - from) : 3.5 - 0.01 * k;
    const at = (x, y) => ({
      x: 540 + (1000 * x) / away + shake() / 2,
      y: 900 + (1000 * (0.9 - y)) / away + shake() / 2,
    });
    const p = Array.from({ length: 33 }, () => at(0, feet + 1.4 - bend * down));
    for (const [j, x] of [
      [0, 0.1],
      [1, -0.1],
    ]) {
      p[23 + j] = at(x, feet + 0.9 - bend * down); // hips
      p[25 + j] = at(j === 0 ? x - knee * down : x, feet + 0.48 - (bend * down) / 2); // knees
      p[27 + j] = at(x, feet + 0.08); // ankles
      p[29 + j] = at(x, feet + 0.02); // heels
      p[31 + j] = at(x, feet + (height ? 0.015 : 0)); // toes
    }
    return { t: time * slowMo, p };
  });
}
const TEN = Array.from({ length: 10 }, (_, i) => [0.24 - 0.008 * i, 0.16 + 0.01 * i]); // each hop is a little better
const score = (hops) =>
  hops
    .map(([c, h]) => h / c)
    .sort((a, b) => b - a)
    .slice(0, 5)
    .reduce((s, x) => s + x / 5, 0);

test("hops: all 10, their numbers and the score, at each video speed", () => {
  for (const [fps, slowMo, tol] of [
    [240, 8, 10],
    [120, 4, 12],
    [60, 1, 20],
    [30, 1, 35],
  ]) {
    const r = analyseHops(fake({ hops: TEN, fps, slowMo }), { slowMo });
    const name = `${fps} fps`;
    assert.equal(r?.jumps.length, 10, name);
    TEN.forEach(([contact, height], i) => {
      near(r.jumps[i].contactMs, 1000 * contact, tol, `${name} contact ${i + 1}`);
      near(r.jumps[i].heightCm, 100 * height, fps < 60 ? 4 : 2, `${name} height ${i + 1}`);
    });
    near(r.rsi, score(TEN), 0.1, `${name} score`);
    assert.deepEqual(r.jumps.filter((h) => h.counts).length, 5, `${name} the best 5`);
    near(r.kneesIn.left, 5, 2, `${name} left knee`);
    near(r.kneesIn.right, 0, 2, `${name} right knee`);
    near(r.pxPerM, 1000 / 3.45, 20, `${name} scale`);
    assert.ok(r.times.touch < r.times.low && r.times.low < r.times.takeOff && r.times.takeOff < r.times.top, name);
  }
});

test("hops: a small set counts its hops, 12 hops use the first 10, and under 5 is no test", () => {
  assert.equal(analyseHops(fake({ hops: TEN.slice(0, 7) })).jumps.length, 7);
  assert.equal(analyseHops(fake({ hops: [...TEN, ...TEN.slice(0, 2)] })).jumps.length, 10);
  assert.equal(analyseHops(fake({ hops: TEN.slice(0, 4) })), null);
  assert.equal(analyseHops(fake({ hops: [] })), null, "one jump is no hop");
});

test("hops: a stop ends the set, and the longest set counts", () => {
  const hops = [...TEN.slice(0, 3), [0.9, 0.2], ...TEN.slice(0, 6)];
  assert.equal(analyseHops(fake({ hops })).jumps.length, 6);
  const two = fake({ hops: TEN, sets: 2 });
  assert.equal(analyseHops(two).jumps.length, 10, "two sets in one video");
});

test("hop targets: from the age, the sex and the level", () => {
  const when = new Date("2026-12-22");
  const rsi = (p) => [hopTargets(p, when).rsi.lo, hopTargets(p, when).rsi.hi];
  assert.deepEqual(rsi({ sex: "Male", level: "Representative" }), [1.4, 2.1]);
  assert.deepEqual(rsi({ sex: "Female", dateOfBirth: "2010-01-01" }), [0.8, 1.3]);
  assert.deepEqual(rsi({ sex: "Female", dateOfBirth: "2012-06-01" }), [0.72, 1.17], "14 years: lower than at 16");
  assert.equal(hopTargets({ hopTargets: { rsi: { lo: 1.5, hi: null } } }, when).rsi.lo, 1.5, "an own target");
  const { metrics } = hopRatings({ rsi: 3, contactMs: 170, kneesIn: { left: 1, right: 6 } }, hopTargets({}, when));
  assert.equal(metrics.rsi.score, 100);
  assert.equal(metrics.kneesIn.value, 6, "the worse knee");
});

test("hops: the athlete can walk back from the phone first, and the video can end soon", () => {
  assert.equal(analyseHops(fake({ hops: TEN, walk: true })).jumps.length, 10);
  const whole = fake({ hops: TEN });
  assert.equal(analyseHops(whole.slice(0, -260)).jumps.length, 10, "0.3 s after the last landing");
  assert.equal(analyseHops(whole.slice(0, -400)).jumps.length, 9, "ends in the air");
});
