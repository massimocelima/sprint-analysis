import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL } from "./drills.js";
import { planWeeks, sessionCounts } from "./planWeeks.js";

test("each drill has its places: the field, the gym or both", () => {
  const n = { field: 0, gym: 0, "field,gym": 0 };
  for (const { title, places } of ALL) {
    assert.ok(places?.join() in n, title);
    n[places.join()]++;
  }
  assert.deepEqual(n, { field: 22, gym: 13, "field,gym": 20 });
});

test("with both, each training day has a field session and a gym session", () => {
  assert.deepEqual(sessionCounts({ where: "both", sessionsPerWeek: "3" }), { days: 3, field: 3, gym: 3 });
  assert.deepEqual(sessionCounts({ where: "field", sessionsPerWeek: "9" }), { days: 6, field: 6, gym: 0 });
  assert.deepEqual(sessionCounts({ where: "gym", sessionsPerWeek: "x" }), { days: 3, field: 0, gym: 3 });
});

test("a session keeps only the drills that work in its place, and a day has no drill two times", () => {
  const named = (...names) => names.map((name) => ({ name, dose: "3 × 5", cue: "x" }));
  const [{ sessions }] = planWeeks(
    [
      {
        week: 1,
        goal: "g",
        field: [
          {
            drills: named("A-skip", "Moon walk", "Pogo jumps"),
            sprints: "4 × 20 m",
            strength: named("Plank", "Squat"),
          },
          { drills: named("A-march"), sprints: "None", strength: [] },
        ],
        gym: [
          { drills: named("Snap-down", "A-skip", "Pogo jumps"), strength: named("Squat", "Hip thrust", "Snap-down") },
          { drills: named("Pogo jumps"), strength: named("Squat") },
          { drills: named("Pogo jumps"), strength: named("Squat") }, // one day too many
        ],
      },
    ],
    { days: 2 },
  );
  const names = (list) => list.map((d) => d.name).join();
  assert.deepEqual(
    sessions.map((s) => [s.day, s.place, names(s.drills), s.sprints, names(s.strength)]),
    [
      ["Day 1", "field", "A-skip,Pogo jumps", "4 × 20 m", "Plank"],
      ["Day 1", "gym", "Snap-down", "", "Squat,Hip thrust"],
      ["Day 2", "field", "A-march", "None", ""],
      ["Day 2", "gym", "Pogo jumps", "", "Squat"],
    ],
  );
});
