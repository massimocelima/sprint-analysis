import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL, DRILLS } from "./drills.js";
import { progression, stepsOf } from "./progression.js";

const TODAY = "2027-01-29";
const A = { name: "A-skips", dose: "3 x 15 m" };
// one session for each [day of January, effort, more]; no effort = not done
const list = (drill, ...all) =>
  all.map(([d, effort, more]) => ({
    date: `2027-01-${String(d).padStart(2, "0")}`,
    done: Boolean(effort),
    effort,
    drills: [drill],
    ...more,
  }));
const move = (sessions, profile = {}) => {
  const [p] = progression(sessions, profile, TODAY);
  return p && [p.move, p.to];
};

test("progression: each drill has its steps, and no drill leads back to itself", () => {
  for (const d of DRILLS) assert.equal(stepsOf(d.slug).length, 2, d.slug);
  for (const d of ALL) {
    const seen = [];
    for (let s = d; s; s = stepsOf(s.slug)[1]) {
      assert.ok(!seen.includes(s.slug), `${[...seen, s.slug].join(" > ")}`);
      seen.push(s.slug);
    }
  }
});

test("progression: a little more when it was fine, the next drill after 3 times", () => {
  assert.deepEqual(move(list(A, [20, 6])), ["more", null]);
  assert.deepEqual(move(list(A, [10, 6], [15, 5], [20, 7])), ["harder", "A-run"]);
  assert.deepEqual(move(list(A, [10, 6], [15, 9], [20, 7])), ["more", null], "one was too hard");
  assert.deepEqual(move(list(A, [10, 6], [15, 5], [20, 8])), ["same", null], "the last was too hard");
  assert.deepEqual(move(list(A, [20, null])), ["same", null], "not done");
  assert.deepEqual(move(list(A, [5, 6], [10, null], [15, null])), ["same", null], "mostly not done");
  assert.deepEqual(move(list(A, [20, undefined, { done: true }])), ["same", null], "no answer");
  assert.equal(move(list(A, [1, 6])), undefined, "too long ago");
  assert.equal(move(list(A, [30, null])), undefined, "still to come");
});

test("progression: pain goes back one step, until a session without pain", () => {
  const hurts = { pain: "little", painWhere: "knee" };
  assert.deepEqual(move(list(A, [10, 6], [20, 6, hurts])), ["easier", "A-march"]);
  assert.deepEqual(move(list(A, [10, 6, hurts], [20, 6])), ["more", null]);
  assert.deepEqual(move(list({ name: "A-march" }, [20, 6, hurts])), ["easier", null], "no easier drill");
});

test("progression: the next drill must fit the equipment and the sore places", () => {
  const three = (name) => list({ name }, [10, 6], [15, 6], [20, 6]);
  assert.deepEqual(move(three("Falling starts")), ["more", null]);
  assert.deepEqual(move(three("Falling starts"), { equipment: ["Resistance bands"] }), ["harder", "Resisted start with band"]);
  assert.deepEqual(move(three("Hamstring slides")), ["harder", "Nordic curl"]);
  assert.deepEqual(move(three("Hamstring slides"), { limits: "sore knee" }), ["more", null], "not the Nordic curl");
  assert.deepEqual(move(three("Hamstring slides"), { limits: "sore left hamstring" }), ["stop", null]);
});

test("progression: the dose is the one of the last time it was done", () => {
  const sessions = [...list(A, [10, 6]), ...list({ name: "A-skip", dose: "4 x 20 m" }, [15, 7]), ...list({ name: "A-skip", dose: "9 x 9" }, [20, null])];
  assert.deepEqual(progression(sessions, {}, TODAY), [
    { drill: "A-skip", planned: 3, done: 2, dose: "4 x 20 m", effort: 7, move: "more", to: null },
  ]);
});
