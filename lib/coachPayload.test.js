import assert from "node:assert";
import test from "node:test";
import { coachPayload } from "./coachPayload.js";

test("the AI gets the numbers rounded as on the screen", () => {
  const p = coachPayload(
    {
      hiddenArms: [],
      hiddenLegs: [],
      metrics: {
        footPlacement: { unit: "cm", value: 45.74, lo: -15, hi: 5 },
        stepFreq: { unit: "steps/s", value: 2.76, lo: 4.3, hi: 4.9 },
        elbow: { unit: "°", value: null, lo: 70, hi: 110 },
        pelvis: { unit: "" },
      },
      symmetryDetail: { contactTime: 12.34, stepLength: null },
      steps: [
        {
          side: "left",
          contactTime: 313.54,
          stepLength: 1.184,
          stepTime: 0.3623,
          speed: 3.268,
          shin: -0.2,
          events: {},
        },
      ],
    },
    180,
    { seen: 98, total: 100 },
  );
  assert.deepStrictEqual(
    Object.values(p.metrics).map((m) => m.value),
    [46, 2.8, null, undefined],
  );
  assert.strictEqual(p.metrics.stepFreq.targetLow, 4.3);
  assert.deepStrictEqual(p.leftRightDifferencePercent, { contactTime: 12, stepLength: null });
  assert.deepStrictEqual(p.steps, [
    { side: "left", contactTime: 314, stepLength: 1.18, stepTime: 0.36, speed: 3.3, shin: 0 },
  ]);
});
