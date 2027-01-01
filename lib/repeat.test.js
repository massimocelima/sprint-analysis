import assert from "node:assert/strict";
import { test } from "node:test";
import { drillsFor, repeatCoach } from "./coaching.js";
import { analyseRepeat, REPEAT_FIXES, repeatRatings, repeatResult, repeatTargets, repeatWarnings } from "./repeat.js";

const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

// Fake video, 20 px a metre, cones at 0 and 30 m. Each sprint starts 0.3 m behind a cone and ends 6 m past the other one.
// back: the athlete jogs back and always starts at 0 m. If not, the next sprint goes the other way.
// The athlete rocks over the start cone before the sprint. Joints that shake by up to 2 px.
const TIMES = [4.5, 4.55, 4.65, 4.7, 4.8, 4.85];
function fake({ times = TIMES, fps = 30, slowMo = 1, back = false, every = 30 } = {}) {
  let seed = 1;
  const shake = () => 4 * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  const line = (a, b, u) => a + (b - a) * Math.min(1, Math.max(0, u));
  const at = (time) => {
    const k = Math.min(times.length - 1, Math.floor(time / every));
    const s = time - k * every;
    const right = back || k % 2 === 0;
    let x;
    if (s < 3) x = -0.3 + (s > 1 && s < 1.6 ? 0.5 * Math.sin((Math.PI * (s - 1)) / 0.6) : 0);
    else {
      const past = (s - 3) * (30.3 / times[k]);
      if (past < 36.3) x = past - 0.3;
      else if (back) x = line(36, -0.3, (s - 3 - (36.3 / 30.3) * times[k] - 2) / 12); // a jog of 3 m/s
      else x = line(36, 30.3, (s - 15) / 5); // walks back to the cone, for the other way
    }
    return right ? x : 30 - x;
  };
  return Array.from({ length: Math.round(every * times.length * fps * slowMo) }, (_, i) => {
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
    p[23] = p[24] = { x: 100 + 20 * at(i / fps / slowMo) + shake() / 2, y: 300 };
    return { t: i / fps, p };
  });
}
const cones = [{ x: 100, y: 340 }, { x: 700, y: 340 }];

test("repeat sprints: times each sprint, back and forth or always the same way, and leaves out the jog back", () => {
  for (const options of [{}, { back: true }, { fps: 15 }, { fps: 60, slowMo: 4 }]) {
    const name = JSON.stringify(options);
    for (const marks of [cones, cones.toReversed()]) {
      const r = analyseRepeat(fake(options), { slowMo: options.slowMo, cones: marks });
      assert.equal(r?.count, 6, name);
      r.sprints.forEach((s, i) => near(s.seconds, (TIMES[i] * 30) / 30.3, 0.03, `${name} sprint ${i + 1}`));
      near(r.dropPct, 100 * (28.05 / 6 / 4.5 - 1), 0.5, `${name} drop`);
      near(r.everySeconds, 30, 0.1, `${name} every`);
      assert.deepEqual(repeatWarnings(r), [], name);
    }
  }
  assert.equal(analyseRepeat(fake({ times: [4.5, 4.6] }), { cones }), null, "2 sprints are too few");
  assert.equal(analyseRepeat(fake(), { cones: [cones[0]] }), null, "one cone");
});

test("repeat sprints: warns about a slow first sprint, other rests and a missing sprint", () => {
  const runs = (times, every) => times.map((seconds, i) => ({ at: i * every, seconds }));
  assert.match(repeatWarnings(repeatResult(runs([5, 4.5, 4.6, 4.6, 4.7, 4.7], 30)))[0], /11% slower/);
  const two = repeatWarnings(repeatResult(runs([4.5, 4.5, 4.6, 4.6, 4.7], 60)));
  assert.match(two[0], /found 5 sprints/);
  assert.match(two[1], /each 60 s/);
});

test("repeat sprints: targets, scores and a drill for each fault", () => {
  const targets = repeatTargets();
  const r = (meanSeconds, dropPct) => ({ meanSeconds, dropPct });
  assert.equal(repeatRatings(r(4.4, 3), targets).overall, 100);
  const titles = (x) => repeatCoach(x, targets).priorities.map((p) => p.title);
  assert.deepEqual([titles(r(4.4, 3)), titles(r(4.4, 12))], [[], ["The speed goes away when tired"]]);
  for (const [key, { high }] of Object.entries(REPEAT_FIXES))
    assert.equal(drillsFor(key, "high", REPEAT_FIXES, false).length, high.split("Drills: ")[1].split(", ").length, key);
});
