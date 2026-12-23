import assert from "node:assert";
import test from "node:test";
import { jumpMoments, keyMoments } from "./moments.js";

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
    { label: "Torso", text: "70°", score: 0, to: "50°" },
  ]);
  assert.deepStrictEqual(found[1].off, { torso: -20 }, "only the wrong numbers, with what to add");
  assert.deepStrictEqual(found[0].numbers, [], "a recording from before the numbers of the first push");
  const [push] = keyMoments({ steps, firstPush: { torso: 40, thighSplit: 120, pushAngle: 60, kneeExt: null } });
  assert.deepStrictEqual(push.numbers, [
    { label: "Torso", text: "40°", score: 100 },
    { label: "Thigh split", text: "120°", score: 100 },
    { label: "Push angle", text: "60°", score: 67, to: "55°" },
  ]);
  assert.deepStrictEqual(found[2].numbers, [], "a number that is not measured is left out");
  assert.deepStrictEqual(
    keyMoments({ steps: steps.slice(0, 2) }).map((m) => m.key),
    ["push"],
  );
});

test("jump moments: of the best jump, with the numbers that are measured", () => {
  const times = { dip: 2.7, takeOff: 3, top: 3.27, landing: 3.53, squat: 3.7 };
  const r = { at: 3, times, jumps: [{ at: 1 }, { at: 3 }] };
  const metrics = {
    depthCm: { value: 30, unit: "cm", lo: 26, hi: 37, score: 100 },
    kneesInDip: { value: null, unit: "cm", score: null },
    heightCm: { value: 35, unit: "cm", lo: 40, hi: 60, noMax: true, score: 75 },
  };
  const found = jumpMoments(r, metrics);
  assert.deepStrictEqual(
    found.map((m) => [m.key, m.time, m.step]),
    Object.entries(times).map(([key, time]) => [key, time, "Jump 2"]),
  );
  assert.deepStrictEqual(found[0].numbers, [{ label: "Dip", text: "30 cm", score: 100 }]);
  assert.deepStrictEqual(found[2].numbers, [{ label: "Height", text: "35 cm", score: 75, to: "40 cm" }]);
  assert.deepStrictEqual([found[0].off, found[2].off, found[2].aim], [{}, { heightCm: 5 }, { heightCm: 40 }]);
  const landing = (value, score) => jumpMoments(r, { landingDropCm: { value, unit: "cm", lo: -3, hi: 3, score } })[3];
  assert.deepStrictEqual(landing(9, 0).off, { landingDropCm: -6 }, "bent legs");
  assert.deepStrictEqual(landing(4, 83).off, {}, "a good number has no lines");
  assert.deepStrictEqual(landing(-11, 0).off, {}, "higher hips at the landing are no fault");
  assert.equal(landing(-11, 0).numbers[0].to, undefined);
  assert.equal(jumpMoments({ ...r, jumps: [{ at: 3 }] })[0].step, null, "one jump needs no number");
  assert.deepStrictEqual(jumpMoments({ at: 3, jumps: [] }), [], "a test from before the pictures");
});
