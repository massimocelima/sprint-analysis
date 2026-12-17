import { fmt } from "./coachPayload.js";
import { score, TARGETS } from "./sprint.js";

// The moments of a sprint that a saved recording keeps a picture of, and the numbers that belong to each.
// first: the first step, the push from the start. The others are one stride from step 2 on.
export const MOMENTS = [
  { key: "push", label: "First push", event: "toeOff", first: true, numbers: [] },
  { key: "touchdown", label: "Touchdown", event: "contact", numbers: ["shin", "torso", "footPlacement"] },
  { key: "toeOff", label: "Toe-off", event: "toeOff", numbers: ["hipExt", "kneeExt", "ankleExt"] },
  { key: "kneeDrive", label: "Knee drive", event: "kneeDrive", numbers: ["kneeDrive", "toesUp"] },
];
const SHORT = {
  shin: "Shin",
  torso: "Torso",
  footPlacement: "Foot vs hip",
  hipExt: "Hip",
  kneeExt: "Knee",
  ankleExt: "Ankle",
  kneeDrive: "Knee drive",
  toesUp: "Toes up",
};

// The moments that the video shows, from the result of analyse(): [{ key, label, time (video s), step, numbers }].
export function keyMoments({ steps }) {
  const k = steps.findIndex((s, i) => i > 0 && ["contact", "toeOff", "kneeDrive"].every((e) => s.events[e] != null));
  return MOMENTS.flatMap(({ key, label, event, first, numbers }) => {
    const i = first ? 0 : k;
    const step = steps[i];
    const time = step?.events[event];
    if (time == null) return [];
    return [
      {
        key,
        label,
        time,
        step: `Step ${i + 1}, ${step.side} foot`,
        numbers: numbers
          .filter((n) => step[n] != null)
          .map((n) => ({ label: SHORT[n], text: fmt(step[n], TARGETS[n].unit), score: score(step[n], TARGETS[n]) })),
      },
    ];
  });
}
