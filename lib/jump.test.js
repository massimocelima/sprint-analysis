import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseJump } from "./jump.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake video: the athlete stands, then jumps 30 cm at 1 s and 35 cm at 3 s. 300 px a metre, the ground at y 900.
// The joints shake by up to 2 px, as pose models do.
const G = 9.81;
const JUMPS = [[1, 0.3], [3, 0.35]]; // [take-off s, height m]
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
    for (const f of [29, 30, 31, 32]) p[f] = { x: 500, y: y(0) }; // heels and toes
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
