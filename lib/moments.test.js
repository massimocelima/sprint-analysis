import assert from "node:assert";
import test from "node:test";
import { keyMoments } from "./moments.js";

test("key moments: the first push, then one stride with all its events", () => {
  const step = (side, events, values = {}) => ({ side, events, ...values });
  const steps = [
    step("left", { contact: null, toeOff: 0.3, kneeDrive: 0.5 }),
    step("right", { contact: 0.4, toeOff: 0.55, kneeDrive: null }), // no knee drive: not this stride
    step("left", { contact: 0.65, toeOff: 0.8, kneeDrive: 0.95 }, { shin: 42, torso: 70, hipExt: null }),
  ];
  const found = keyMoments({ steps });
  assert.deepStrictEqual(
    found.map((m) => [m.key, m.time, m.step]),
    [
      ["push", 0.3, "Step 1, left foot"],
      ["touchdown", 0.65, "Step 3, left foot"],
      ["toeOff", 0.8, "Step 3, left foot"],
      ["kneeDrive", 0.95, "Step 3, left foot"],
    ],
  );
  assert.deepStrictEqual(found[1].numbers, [
    { label: "Shin", text: "42°", score: 100 },
    { label: "Torso", text: "70°", score: 0 },
  ]);
  assert.deepStrictEqual(found[2].numbers, [], "a number that is not measured is left out");
  assert.deepStrictEqual(
    keyMoments({ steps: steps.slice(0, 2) }).map((m) => m.key),
    ["push"],
  );
});
