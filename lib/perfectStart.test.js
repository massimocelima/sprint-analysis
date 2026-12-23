import assert from "node:assert/strict";
import { test } from "node:test";
import { keyMoments } from "./moments.js";
import { analysePerfectStart, perfectStart, STARTS } from "./perfectStart.js";

// The model start must score "good" (80+) on every metric the app measures, or it is not a model.
for (const type of Object.keys(STARTS)) {
  test(`perfect ${type} start meets every target`, () => {
    const res = analysePerfectStart(type);
    const low = Object.entries(res.metrics)
      .filter(([, m]) => m.score != null && m.score < 80)
      .map(([k, m]) => `${k} ${m.value?.toFixed(1)}`);
    assert.deepEqual(low, []);
    const push = keyMoments(res)[0].numbers;
    assert.equal(push.length, 6);
    assert.deepEqual(push.filter((x) => x.score < 80), [], "the first push");
    const arms = keyMoments(res).at(-1);
    assert.equal(arms.numbers.length, 3);
    assert.deepEqual(arms.off, {}, "the arms");
    assert.ok(res.curves.both.points.every((c) => c.knee != null && c.hip != null), "the angle chart has no target line");
    assert.ok(Math.min(...perfectStart(type).flatMap((f) => f.p.map((q) => q.y))) > -0.02, "a point goes into the ground");
  });
}
