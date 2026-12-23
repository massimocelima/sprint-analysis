import { fmt } from "./coachPayload.js";
import { score, TARGETS } from "./sprint.js";

// The moments of a sprint that a saved recording keeps a picture of, and the numbers that belong to each.
// first: the first step, the push from the start: its numbers are in firstPush. The others are one stride from step 2 on.
export const MOMENTS = [
  {
    key: "push",
    label: "First push",
    event: "toeOff",
    first: true,
    numbers: ["torso", "thighSplit", "pushAngle", "hipExt", "kneeExt", "ankleExt"],
  },
  { key: "touchdown", label: "Touchdown", event: "contact", numbers: ["shin", "torso", "footPlacement"] },
  { key: "toeOff", label: "Toe-off", event: "toeOff", numbers: ["hipExt", "kneeExt", "ankleExt"] },
  { key: "kneeDrive", label: "Knee drive", event: "kneeDrive", numbers: ["kneeDrive", "toesUp"] },
];
// Only for the first push, and not in the score. At the end of the first step after the blocks, world-class men have a thigh
// split of 102° ± 7° and a torso lean of 47° (Walker et al., 60 m, eprints.leedsbeckett.ac.uk/id/eprint/7810). The ends are a
// guess, wider for young athletes, and so is the push angle: tune with your coach. The other numbers have their usual target.
const PUSH_TARGETS = {
  thighSplit: { unit: "°", lo: 80, hi: 110, noMax: true },
  pushAngle: { unit: "°", lo: 40, hi: 55 },
};
const SHORT = {
  thighSplit: "Thigh split",
  pushAngle: "Push angle",
  shin: "Shin",
  torso: "Torso",
  footPlacement: "Foot vs hip",
  hipExt: "Hip",
  kneeExt: "Knee",
  ankleExt: "Ankle",
  kneeDrive: "Knee drive",
  toesUp: "Toes up",
};

// The moments that the video shows, from the result of analyse() or rateSprint(): [{ key, label, time (video s), side, step, numbers, off }].
// A wrong number also has the near end of its target, as a text (to). off: { [number]: how much must be added to it }, for
// correctPose().
export function keyMoments({ steps, metrics, firstPush }) {
  const k = steps.findIndex((s, i) => i > 0 && ["contact", "toeOff", "kneeDrive"].every((e) => s.events[e] != null));
  return MOMENTS.flatMap(({ key, label, event, first, numbers }) => {
    const i = first ? (firstPush?.step ?? 0) : k;
    const step = steps[i];
    const time = step?.events[event];
    if (time == null) return [];
    const values = first ? (firstPush ?? {}) : step; // none in a recording from before the numbers of the first push
    const seen = numbers.filter((n) => values[n] != null);
    const target = (n) => PUSH_TARGETS[n] ?? metrics?.[n] ?? TARGETS[n];
    const near = (n) => Math.min(Math.max(values[n], target(n).lo), target(n).hi);
    const wrong = seen.filter((n) => score(values[n], target(n)) < 100);
    return [
      {
        key,
        label,
        time,
        side: step.side,
        step: `Step ${i + 1}, ${step.side} foot`,
        numbers: seen.map((n) => ({
          label: SHORT[n],
          text: fmt(values[n], target(n).unit),
          score: score(values[n], target(n)),
          ...(wrong.includes(n) && { to: fmt(near(n), target(n).unit) }),
        })),
        off: Object.fromEntries(wrong.map((n) => [n, near(n) - values[n]])),
      },
    ];
  });
}

// The moments of the best jump, in the order of the video. key: also in times of analyseJump().
// The knees are the worst in the first 0.4 s after the landing, so they are with the lowest point there.
const JUMP_MOMENTS = [
  { key: "dip", label: "Lowest point", numbers: { depthCm: "Dip", kneesInDip: "Knee in" } },
  { key: "takeOff", label: "Take-off", numbers: { takeOffSeconds: "Time", rsiMod: "RSI-mod" } },
  { key: "top", label: "Top", numbers: { heightCm: "Height" } },
  { key: "landing", label: "Landing", numbers: { landingDropCm: "Drop" } },
  { key: "squat", label: "After landing", numbers: { kneesInLanding: "Knee in" } },
];

// The same for a drop jump. key: also in times of analyseDrop().
const DROP_MOMENTS = [
  { key: "touch", label: "First landing", numbers: {} },
  { key: "low", label: "Lowest point", numbers: { kneesIn: "Knee in" } },
  { key: "takeOff", label: "Take-off", numbers: { contactMs: "Contact", rsi: "RSI" } },
  { key: "top", label: "Top", numbers: { heightCm: "Height" } },
  { key: "landing", label: "Last landing", numbers: {} },
];

// The same for the best hop of a 10-5 hop test. key: also in times of analyseHops().
const HOP_MOMENTS = [
  { key: "touch", label: "Landing", numbers: {} },
  { key: "low", label: "Lowest point", numbers: { kneesIn: "Knee in" } },
  { key: "takeOff", label: "Take-off", numbers: { contactMs: "Contact", rsi: "RSI" } },
  { key: "top", label: "Top", numbers: { heightCm: "Height" } },
];

// The same for the fastest shot of a shooting test. key: also in times of analyseShot().
const SHOT_MOMENTS = [
  { key: "backswing", label: "Swing back", numbers: { backswing: "Knee bend" } },
  { key: "contact", label: "The kick", numbers: { plantCm: "Foot", plantKnee: "Knee", lean: "Lean" } },
];

// The same as keyMoments, for a jump. result: from analyseJump(). metrics: from jumpRatings(), for the numbers.
// None for a test from before the pictures. step: which jump it is, when the video has more than one.
export const jumpMoments = (result, metrics) => ofBest(JUMP_MOMENTS, "Jump", result, metrics);
export const dropMoments = (result, metrics) => ofBest(DROP_MOMENTS, "Drop", result, metrics);
export const hopMoments = (result, metrics) => ofBest(HOP_MOMENTS, "Hop", result, metrics);

export const shotMoments = (result, metrics) =>
  ofBest(SHOT_MOMENTS, "Shot", { ...result, jumps: result.shots }, metrics);

// For a one-leg jump: two pictures of the best jump of each leg. result: from analyseOneLeg(). legs: { left, right } from
// oneLegRatings(), for the numbers.
export const oneLegMoments = (result, legs) =>
  ["left", "right"].flatMap((side) =>
    [
      ["dip", "Lowest point", ["kneeInDip"]],
      ["landing", "After landing", ["kneeInLanding", "hipDrop", "lean"]],
    ]
      .filter(([key]) => result[side]?.times?.[key] != null)
      .map(([key, label, numbers]) => ({
        key: `${side}-${key}`,
        label,
        time: result[side].times[key],
        step: `${side} leg`,
        numbers: numbers
          .map((n) => legs?.[side].metrics[n])
          .filter((x) => x?.value != null && x.score != null)
          .map((x) => ({ label: x.label.replace(/,.*/, ""), text: fmt(x.value, x.unit), score: x.score })),
      })),
  );

function ofBest(moments, name, { times, at, jumps }, metrics = {}) {
  const step = jumps.length > 1 ? `${name} ${jumps.findIndex((j) => j.at === at) + 1}` : null;
  return moments
    .filter(({ key }) => times?.[key] != null)
    .map(({ key, label, numbers }) => ({
      key,
      label,
      time: times[key],
      step,
      numbers: Object.entries(numbers)
        .filter(([n]) => metrics[n]?.value != null && metrics[n].score != null)
        .map(([n, short]) => ({ label: short, text: fmt(metrics[n].value, metrics[n].unit), score: metrics[n].score })),
    }));
}
