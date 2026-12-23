import assert from "node:assert";
import test from "node:test";
import { DISTANCES, groupTimes, limits, sinceFirstDay, timeRating, timeTargets, videoTimes } from "./times.js";

test("times: one group for each distance and way to time, with the best of each day", () => {
  const time = (date, metres, seconds, how = "Stopwatch") => ({ date, metres, seconds, how });
  const groups = groupTimes([
    time("2026-12-10", 10, 1.95),
    time("2026-12-01", 10, 2.1),
    time("2026-12-01", 10, 2.02),
    time("2026-12-17", 10, 1.98),
    time("2026-12-17", 10, 2.2, "Timing gates"),
    time("2026-12-17", 20, 3.3),
  ]);
  assert.deepStrictEqual(
    groups.map((g) => [g.name, g.best.value, g.points.map((p) => p.value)]),
    [
      ["10 m, stopwatch", 1.95, [2.02, 1.95, 1.98]],
      ["10 m, timing gates", 2.2, [2.2]],
      ["20 m, stopwatch", 3.3, [3.3]],
    ],
  );
  assert.strictEqual(sinceFirstDay(groups[0].points), "0.04 s faster than on the first day");
  assert.strictEqual(sinceFirstDay(groups[1].points), null);
  assert.deepStrictEqual(groupTimes([]), []);
});

test("times: only recordings with a time between the cones count", () => {
  const recording = (id, cones) => ({
    id,
    level: "Elite",
    createdAt: new Date(2026, 11, 17, 9),
    result: { cones },
  });
  const found = videoTimes([recording("a", { seconds: 2.04 }), recording("b", { problem: "moved" }), recording("c")]);
  assert.deepStrictEqual(found, [
    { id: "a", recordingId: "a", date: "2026-12-17", metres: 10, seconds: 2.04, how: "Video", level: "Elite" },
  ]);
  assert.strictEqual(groupTimes(found)[0].name, "10 m, video");
  assert.strictEqual(groupTimes(found)[0].best.level, "Elite", "the best time keeps its level");
});

test("times: a typing mistake is outside the limits, a world-class time is not", () => {
  assert.ok(limits(10).min > 0.2 && limits(10).min < 1.6 && limits(10).max < 18);
  assert.ok(limits(60).min < 6.3);
});

test("times: the targets follow the age, the sex and the level, and the profile can set its own", () => {
  const born = (years) => new Date(Date.now() - years * 365.25 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const hi = (p) => timeTargets(p).m30.hi;
  for (const sex of ["Male", "Female", undefined]) {
    const ages = [10, 12.5, 14.5, 16.5, 25].map((y) => hi({ sex, dateOfBirth: born(y) }));
    assert.deepStrictEqual(
      ages,
      [...ages].sort((a, b) => b - a),
      `${sex}: older is faster`,
    );
    assert.ok(hi({ sex, level: "Elite" }) < hi({ sex, level: "Representative" }), `${sex}: elite is faster`);
  }
  for (const metres of [5, ...DISTANCES]) {
    const { lo, hi: slow } = timeTargets()[`m${metres}`];
    assert.ok(lo < slow && lo > limits(metres).min, `${metres} m: ${lo} to ${slow}`);
  }
  const targets = timeTargets({ sex: "Male", timeTargets: { m10: { lo: 1.7, hi: 1.9 } } });
  assert.strictEqual(timeRating({ metres: 10, seconds: 1.5 }, targets).score, 100, "faster than the target is good");
  assert.strictEqual(timeRating({ metres: 10, seconds: 2 }, targets).score, 50);
  assert.deepStrictEqual([targets.m10.own, targets.m30.own], [true, false]);
  assert.strictEqual(timeRating({ metres: 15, seconds: 3 }, targets).score, null, "no target for this distance");
});
