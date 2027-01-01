import assert from "node:assert/strict";
import { test } from "node:test";
import { METRICS } from "./metrics.js";

const find = (id, key) => METRICS.find((t) => t.id === id).metrics.find((m) => m.key === key);
const slugs = (m) => m.groups.map((g) => [g.when, g.drills.map((d) => d.slug)]);

test("metrics: each test has metrics, and each metric has a name", () => {
  assert.equal(METRICS.length, 11);
  for (const t of METRICS) {
    assert.ok(t.metrics.length, t.name);
    for (const m of t.metrics) assert.ok(m.label && m.issue, `${t.name} ${m.key}`);
  }
});

test("metrics: the drills are the ones of the coaching, and the same drills for low and high show once", () => {
  assert.deepEqual(slugs(find("drop", "rsi")), [["Too low", ["pogo-jumps", "ankle-hops", "rebound-jumps"]]]);
  assert.deepEqual(slugs(find("bridge", "kneeAngle")), [["Too low or too high", ["hamstring-slides"]]]);
  assert.deepEqual(slugs(find("jump", "takeOffSeconds")), [
    ["Too low", ["jump-squat"]],
    ["Too high", ["jump-squat", "snap-down"]],
  ]);
  assert.deepEqual(slugs(find("sprint", "head")), [
    ["Too low or too high", ["wall-lean-knee-drive", "falling-starts", "plank"]],
  ]);
  assert.deepEqual(slugs(find("jump", "landingDropCm")), [["Too high", ["pogo-jumps", "ankle-hops"]]]);
});
