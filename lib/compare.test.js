import assert from "node:assert";
import test from "node:test";
import { changeOf, compareMetrics } from "./compare.js";
import { TARGETS } from "./sprint.js";

test("compare: the score says better or worse, not the number", () => {
  const result = (contactTime, contactScore, torsoScore) => ({
    categories: [{ name: "Foot placement", score: contactScore }],
    metrics: {
      contactTime: { ...TARGETS.contactTime, value: contactTime, score: contactScore },
      torso: { ...TARGETS.torso, value: 40, score: torsoScore },
      pelvis: { ...TARGETS.pelvis, value: null, score: null },
    },
  });
  const groups = compareMetrics(result(180, 100, null), result(210, 70, 100));
  const foot = groups.find((g) => g.name === "Foot placement");
  assert.deepStrictEqual([foot.before, foot.after], [100, 70]);
  const contact = foot.metrics.find((m) => m.key === "contactTime");
  assert.deepStrictEqual([contact.diff, contact.change], ["+30 ms", "worse"]);
  const body = groups.find((g) => g.name === "Body position");
  // the torso has the same number on the screen: the same. Pelvis is never measured, so it is not in the list.
  assert.deepStrictEqual(
    body.metrics.map((m) => [m.key, m.diff, m.change]),
    [["torso", null, "same"]],
  );
  assert.strictEqual(body.before, null);
  // a change too small to see is the same, even when the score moved
  const tiny = compareMetrics(result(180, 100, 90), result(180.3, 98, 90));
  const c = tiny.find((g) => g.name === "Foot placement").metrics.find((m) => m.key === "contactTime");
  assert.deepStrictEqual([c.diff, c.change], [null, "same"]);
  // the change is from the numbers on the screen: 180.4 ms and 209.6 ms show as 180 and 210
  const shown = compareMetrics(result(180.4, 100, 90), result(209.6, 70, 90));
  assert.strictEqual(
    shown.find((g) => g.name === "Foot placement").metrics.find((m) => m.key === "contactTime").diff,
    "+30 ms",
  );
});

test("the test before: better, worse or same", () => {
  const now = (value, more) => ({ value, unit: "cm", lo: 30, hi: 40, ...more });
  assert.equal(changeOf(25, now(28)), "better", "nearer to the target");
  assert.equal(changeOf(42, now(50)), "worse");
  assert.equal(changeOf(31, now(39)), "same", "both in the target");
  assert.equal(changeOf(25.6, now(26.4)), "same", "both show 26 cm");
  assert.equal(changeOf(0, now(5)), "better", "both far off, with 0 points");
  assert.equal(changeOf(45, now(50, { noMax: true })), "better", "more is always better");
  assert.equal(changeOf(31, now(35, { noMin: true })), "worse", "less is always better");
  assert.equal(changeOf(null, now(35)), null);
  assert.equal(changeOf(35, now(null)), null);
  assert.equal(changeOf(35, now(35, { lo: undefined })), null, "no target");
});
