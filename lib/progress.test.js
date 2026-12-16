import assert from "node:assert";
import test from "node:test";
import { AREAS, axis } from "./progress.js";
import { TARGETS } from "./sprint.js";

test("axis has round ticks that hold all the values", () => {
  for (const values of [
    [35, 50, 11],
    [4.3, 4.9, 2.76],
    [-15, 5, 45.7],
    [0.99, 1.53, 1.18],
    [120, 190, 313.5],
    [7, 7],
    [0, 0],
  ]) {
    const { lo, hi, ticks } = axis(values);
    assert.ok(lo <= Math.min(...values) && hi >= Math.max(...values) && hi > lo, `${values} in ${lo}..${hi}`);
    assert.ok(ticks.length >= 2 && ticks.length <= 6, `${values}: ${ticks}`);
  }
  assert.deepStrictEqual(axis([4.3, 4.9, 2.76]).ticks, [2, 3, 4, 5]);
});

test("every area has an address and only metrics with a target", () => {
  assert.strictEqual(AREAS.length, 6);
  for (const { slug, metrics } of AREAS) {
    assert.match(slug, /^[a-z-]+$/);
    for (const key of metrics) assert.ok(TARGETS[key].lo != null, key);
  }
});
