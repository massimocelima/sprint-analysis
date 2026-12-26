import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseDrop, dropRatings, dropTargets } from "./drop.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake front-on video: the athlete stands on a box, falls, is on the floor for `contact` s with a 12 cm bend, jumps
// `height` m, and lands `forward` m nearer to the phone. After it the athlete walks back and gets on the box again.
// The phone is 0.9 m high and 3.5 m from the first landing. Real perspective, and joints that shake by up to 2 px.
// In the air the toes point down, so the toe joints are 1.5 cm higher than the toe tips. early: the right foot is on the
// floor this many seconds before the left one.
const G = 9.81;
const LAND = 1.5; // s: the landing from the box, in each drop of 4 s
function fake({
  drops = [{ contact: 0.2, height: 0.25 }],
  fps = 240,
  slowMo = 1,
  forward = 0.15,
  seconds,
  box = 0.3,
  early = 0,
} = {}) {
  const fall = Math.sqrt((2 * box) / G);
  let seed = 1;
  const shake = () => 4 * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  return Array.from({ length: Math.round((seconds ?? 4 * drops.length) * fps) }, (_, i) => {
    const time = i / fps;
    const { contact, height } = drops[Math.min(Math.floor(time / 4), drops.length - 1)];
    const u = (time % 4) - LAND; // s since the landing from the box
    const air = 2 * Math.sqrt((2 * height) / G);
    let [feet, bend, away] = [box, 0, 3.9]; // m: the feet above the floor, the hips down, the distance to the phone
    if (u > -fall) [feet, away] = [box - (G * (u + fall) ** 2) / 2, 3.9 - 0.4 * Math.min(1, (u + fall) / fall)];
    if (u >= 0) [feet, bend] = [0, u < contact ? 0.12 * Math.sin((Math.PI * u) / contact) : 0];
    const j = u - contact;
    if (j > 0) away = 3.5 - forward * Math.min(1, j / air);
    if (j > 0 && j < air) feet = Math.sqrt(2 * G * height) * j - (G * j * j) / 2;
    if (u > 1.6) [feet, away] = [box, 3.9];
    const right = u < 0 && u > -fall - early ? Math.max(0, box - (G * (u + fall + early) ** 2) / 2) : feet;
    const joint = (y) => y + (y > 0 && y !== box ? 0.015 : 0);
    const at = (x, y) => ({
      x: 540 + (1000 * x) / away + shake() / 2,
      y: 900 + (1000 * (0.9 - y)) / away + shake() / 2,
    });
    const p = Array.from({ length: 33 }, () => at(0, feet + 1.4 - bend));
    for (const [k, x] of [
      [0, 0.1],
      [1, -0.1],
    ]) {
      p[23 + k] = at(x, feet + 0.9 - bend); // hips
      p[25 + k] = at(k === 0 && u > 0 && u < contact ? x - 0.06 : x, feet + 0.48 - bend / 2); // the left knee falls in
      p[27 + k] = at(x, feet + 0.08); // ankles
      p[29 + k] = at(x, feet + 0.02); // heels
      p[31 + k] = at(x, joint(k ? right : feet)); // toes
    }
    return { t: (i / fps) * slowMo, p };
  });
}

test("drop jump: the contact, the jump and the RSI, at each video speed", () => {
  for (const [fps, slowMo, tol] of [
    [240, 8, 10],
    [120, 4, 12],
    [60, 1, 20],
  ]) {
    const r = analyseDrop(fake({ fps, slowMo }), { slowMo });
    const name = `${fps} fps`;
    assert.equal(r.jumps.length, 1, name);
    near(r.contactMs, 200, tol, `${name} contact`);
    near(r.heightCm, 25, 2, `${name} height`);
    near(r.rsi, 1.25, 0.15, `${name} RSI`);
    near(r.bendCm, 12, fps < 100 ? 4 : 2, `${name} bend`);
    near(r.kneesIn.left, 6, 2, `${name} left knee`);
    near(r.kneesIn.right, 0, 2, `${name} right knee`);
    near(r.times.touch / slowMo, LAND, 0.015, `${name} landing`);
    near(r.times.takeOff / slowMo, LAND + 0.2, 0.015, `${name} take-off`);
    assert.ok(
      r.times.low >= r.times.touch - 0.02 * slowMo && r.times.low <= r.times.takeOff,
      `${name} the worst knee is on the floor`,
    );
    near(r.pxPerM, 1000 / 3.42, 20, `${name} scale`); // 3.35 to 3.5 m from the phone
    assert.ok(r.times.top > r.times.takeOff && r.times.landing > r.times.top, `${name} order`);
  }
});

test("drop jump: the contact starts with the first foot on the floor, as on a jump mat", () => {
  const r = analyseDrop(fake({ early: 0.05, slowMo: 8 }), { slowMo: 8 });
  near(r.contactMs, 250, 12, "contact");
  near(r.heightCm, 25, 2, "height");
});

test("drop jump: the best RSI of a few drops, not the highest jump", () => {
  const drops = [
    { contact: 0.45, height: 0.35 },
    { contact: 0.18, height: 0.28 },
    { contact: 0.25, height: 0.2 },
  ];
  const r = analyseDrop(fake({ drops }));
  assert.equal(r.jumps.length, 3);
  drops.forEach(({ contact, height }, i) => {
    near(r.jumps[i].contactMs, 1000 * contact, 12, `contact ${i + 1}`);
    near(r.jumps[i].heightCm, 100 * height, 2, `height ${i + 1}`);
  });
  assert.equal(r.at, r.jumps[1].at);
});

test("drop jump: a low box of 15 cm, at each video speed", () => {
  const drops = [0.15, 0.26, 0.4].map((contact) => ({ contact, height: 0.34 }));
  for (const fps of [30, 60, 120, 240]) {
    const r = analyseDrop(fake({ drops, fps, box: 0.15 }));
    assert.equal(r?.jumps.length, 3, `${fps} fps`);
    drops.forEach((d, i) => near(r.jumps[i].contactMs, 1000 * d.contact, 15, `${fps} fps, contact ${i + 1}`));
  }
});

test("drop jump: nothing without a box, without a jump, or when the video ends in the air", () => {
  const whole = fake();
  assert.equal(analyseDrop(whole.slice(0, 300)), null, "only standing on the box");
  assert.equal(analyseDrop(whole.filter((f) => f.t < LAND + 0.3)), null, "ends in the air");
  const flat = whole.map((f) => ({ ...f, p: f.t < LAND ? whole[Math.round(240 * (LAND + 0.1))].p : f.p }));
  assert.equal(analyseDrop(flat), null, "a jump from the floor");
});

test("drop jump targets: from the age, the sex and the level", () => {
  const when = new Date("2026-12-21");
  const kid = { dateOfBirth: "2010-01-01", sex: "Female" };
  const rsi = (p) => [dropTargets(p, when).rsi.lo, dropTargets(p, when).rsi.hi];
  assert.deepEqual(rsi(kid), [0.6, 1]);
  assert.deepEqual(rsi({ ...kid, level: "Elite" }), [1, 1.3]);
  assert.deepEqual(rsi({ ...kid, dateOfBirth: "2012-06-01" }), [0.54, 0.9], "14 years: lower than at 16");
  assert.deepEqual(rsi({ sex: "Male", level: "Representative" }), [1.4, 2.2]);
  assert.deepEqual(rsi({}), [0.7, 1.8], "no sex, no age: all adults");
  assert.equal(dropTargets({ dropTargets: { rsi: { lo: 1.5, hi: null } } }, when).rsi.lo, 1.5, "an own target");
  const r = { rsi: 2.5, heightCm: 40, contactMs: 160, kneesIn: { left: 1, right: 7 } };
  const { metrics } = dropRatings(r, dropTargets({}, when));
  assert.equal(metrics.rsi.score, 100, "an RSI cannot be too high");
  assert.equal(metrics.kneesIn.value, 7, "the worse knee");
  assert.equal(dropRatings({ ...r, contactMs: 300 }, dropTargets({}, when)).metrics.contactMs.score, 50);
});
