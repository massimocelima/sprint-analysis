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

test("key moments: a later touchdown, with a torso target that rises from the first one", () => {
  const at = (contact, torso) => ({
    side: "left",
    events: { contact, toeOff: contact + 0.15, recovery: contact + 0.2, kneeDrive: contact + 0.3 },
    torso,
    recovery: 40,
    footPlacement: 0,
  });
  const steps = [at(0, 45), at(0.3, 45), at(0.5, 43), at(0.7, 40), at(0.9, 38)];
  const late = (list) => keyMoments({ steps: list }).find((m) => m.key === "late");
  assert.deepStrictEqual([late(steps).time, late(steps).step], [0.9, "Step 5, left foot"]);
  assert.deepStrictEqual(late(steps).off, {}, "3 steps later, 30° to 45° is good");
  assert.deepStrictEqual(late([...steps.slice(0, 4), at(0.9, 15)]).off, { torso: 15 }, "upright too early");
  assert.deepStrictEqual(late([...steps.slice(0, 4), at(0.9, 60)]).off, { torso: -15 }, "still going down");
  const upright = [at(0, 20), at(0.3, 20), ...steps.slice(2, 4), at(0.9, 15)];
  assert.deepStrictEqual(
    late(upright).off,
    { torso: 5 },
    "a wrong first touchdown does not move the target: 35° less 15°",
  );
  assert.strictEqual(late(steps.slice(0, 3)), undefined, "too near to the first touchdown");
  const heel = keyMoments({ steps }).find((m) => m.key === "recovery");
  assert.deepStrictEqual([heel.time, heel.off], [0.5, { recovery: 15 }], "the heel kicks up too high");
});

test("key moments: the arms, with the target of the arm movement of the profile", () => {
  const armsAt = { step: 2, time: 0.7, front: "left", armSplit: 60, frontElbow: 85, backElbow: null };
  const metrics = { armSwing: { value: 90, unit: "°", lo: 75, hi: 130 } };
  const [arms] = keyMoments({ steps: [], metrics, armsAt });
  assert.deepStrictEqual(
    [arms.key, arms.time, arms.side, arms.step],
    ["arms", 0.7, "left", "Step 3, left arm in front"],
  );
  assert.deepStrictEqual(
    arms.numbers.map((n) => [n.label, n.text, n.to]),
    [
      ["Arm swing", "60°", "75°"],
      ["Front elbow", "85°", undefined],
    ],
  );
  assert.deepStrictEqual(arms.off, { armSplit: 15 }, "an arm that is not seen has no number");
  assert.deepStrictEqual(keyMoments({ steps: [] }), [], "a recording from before the arms");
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
