import { fmt } from "./coachPayload.js";
import { score, TARGETS } from "./sprint.js";

const GOOD = 80; // a number with this score or more is good: see status() in app/bits.js

// The moments of a sprint that a saved recording keeps a picture of, and the numbers that belong to each.
// first: the first step, the push from the start: its numbers are in firstPush. The others are one stride from step 2 on.
// late: the last landing in the first 10 m, to see how far the body came up since that stride.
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
  { key: "recovery", label: "Heel recovery", event: "recovery", numbers: ["recovery"] },
  { key: "kneeDrive", label: "Knee drive", event: "kneeDrive", numbers: ["kneeDrive", "toesUp"] },
  { key: "late", label: "Later touchdown", event: "contact", late: true, numbers: ["torso", "footPlacement"] },
];
const LATE_STEPS = 2; // the later touchdown is at least this many steps after the first one
// Only for the first push, and not in the score. At the end of the first step after the blocks, world-class men have a thigh
// split of 102° ± 7° and a torso lean of 47° (Walker et al., 60 m, eprints.leedsbeckett.ac.uk/id/eprint/7810). The ends are a
// guess, wider for young athletes, and so is the push angle: tune with your coach. The other numbers have their usual target.
const PUSH_TARGETS = {
  thighSplit: { unit: "°", lo: 80, hi: 110, noMax: true },
  pushAngle: { unit: "°", lo: 40, hi: 55 },
};
// Only for the picture of the arms, and not in the score. Coaches want about 60-90° at the front elbow and 90-120° at the back one.
// The angle between the upper arms has the target of the arm movement.
const ARM_TARGETS = {
  frontElbow: { unit: "°", lo: 60, hi: 90 },
  backElbow: { unit: "°", lo: 90, hi: 120 },
};
const SHORT = {
  armSplit: "Arm swing",
  frontElbow: "Front elbow",
  backElbow: "Back elbow",
  thighSplit: "Thigh split",
  pushAngle: "Push angle",
  shin: "Shin",
  torso: "Torso",
  footPlacement: "Foot vs hip",
  hipExt: "Hip",
  kneeExt: "Knee",
  ankleExt: "Ankle",
  recovery: "Knee",
  kneeDrive: "Knee drive",
  toesUp: "Toes up",
};

// The moments that the video shows, from the result of analyse() or rateSprint(): [{ key, label, time (video s), side, step, numbers, off }].
// A wrong number also has the near end of its target, as a text (to). off: { [number]: how much must be added to it }, for
// correctPose().
export function keyMoments({ steps, metrics, firstPush, armsAt }) {
  const usual = (n) => metrics?.[n] ?? TARGETS[n];
  const k = steps.findIndex((s, i) => i > 0 && ["contact", "toeOff", "kneeDrive"].every((e) => s.events[e] != null));
  const last = steps.findLastIndex((s) => s.events.contact != null);
  const found = MOMENTS.flatMap(({ key, label, event, first, late, numbers }) => {
    if (late && (k < 0 || last < k + LATE_STEPS)) return [];
    const i = first ? (firstPush?.step ?? 0) : late ? last : k;
    const step = steps[i];
    const time = step?.events[event];
    if (time == null) return [];
    const values = first ? (firstPush ?? {}) : step; // none in a recording from before the numbers of the first push
    const target = (n) =>
      late && n === "torso"
        ? risen(steps[k].torso, i - k, usual("torso"), usual("torsoRise"))
        : (PUSH_TARGETS[n] ?? usual(n));
    return [
      {
        key,
        label,
        time,
        side: step.side,
        step: `Step ${i + 1}, ${step.side} foot`,
        ...rated(values, numbers, target),
      },
    ];
  });
  if (!armsAt) return found; // a recording from before the picture of the arms
  const { step, time, front } = armsAt;
  return [
    ...found,
    {
      key: "arms",
      label: "Arms",
      time,
      side: front,
      step: `Step ${step + 1}, ${front} arm in front`,
      ...rated(armsAt, ["armSplit", "frontElbow", "backElbow"], (n) => ARM_TARGETS[n] ?? usual("armSwing")),
    },
  ];
}

// { numbers, off } of a moment, for keyMoments(). A number that is not measured is left out. target(name): its target.
function rated(values, names, target) {
  const seen = names.filter((n) => values[n] != null);
  const wrong = seen.filter((n) => score(values[n], target(n)) < GOOD);
  return {
    numbers: seen.map((n) => numberOf(SHORT[n], values[n], target(n))),
    off: Object.fromEntries(wrong.map((n) => [n, near(values[n], target(n)) - values[n]])),
  };
}

// The target of the torso some steps later. The usual target is only for the first 4 steps; after them the body comes up with
// torsoRise ° in each step. from: the torso at the first touchdown, or the near end of its target when that was wrong.
function risen(from, steps, torso, rise) {
  const start = near(from ?? torso.lo, torso);
  return { unit: torso.unit, lo: Math.max(0, start - rise.hi * steps), hi: start - rise.lo * steps };
}

// The near end of a target.
const near = (v, { lo, hi }) => Math.min(Math.max(v, lo), hi);
// One number under a picture, with its target when it is wrong.
const numberOf = (label, v, target) => {
  const s = score(v, target);
  return { label, text: fmt(v, target.unit), score: s, ...(s < GOOD && { to: fmt(near(v, target), target.unit) }) };
};

// The moments of the best jump, in the order of the video. key: also in times of analyseJump().
// After the landing: where a knee is the most inside its ankle, in the first 0.4 s.
const JUMP_MOMENTS = [
  { key: "dip", label: "Lowest point", numbers: { depthCm: "Dip", kneesInDip: "Knee in" } },
  { key: "takeOff", label: "Take-off", numbers: { takeOffSeconds: "Time", rsiMod: "RSI-mod" } },
  { key: "top", label: "Top", numbers: { heightCm: "Height" } },
  { key: "landing", label: "Landing", numbers: { landingDropCm: "Drop" } },
  { key: "squat", label: "After landing", numbers: { kneesInLanding: "Knee in" } },
];

// The same for a drop jump. key: also in times of analyseDrop(). low: where a knee is the most inside its ankle.
const DROP_MOMENTS = [
  { key: "touch", label: "First landing", numbers: {} },
  { key: "low", label: "On the floor", numbers: { kneesIn: "Knee in" } },
  { key: "takeOff", label: "Take-off", numbers: { contactMs: "Contact", rsi: "RSI" } },
  { key: "top", label: "Top", numbers: { heightCm: "Height" } },
  { key: "landing", label: "Last landing", numbers: {} },
];

// The same for the best hop of a 10-5 hop test. key: also in times of analyseHops().
const HOP_MOMENTS = [
  { key: "touch", label: "Landing", numbers: {} },
  { key: "low", label: "On the floor", numbers: { kneesIn: "Knee in" } },
  { key: "takeOff", label: "Take-off", numbers: { contactMs: "Contact", rsi: "RSI" } },
  { key: "top", label: "Top", numbers: { heightCm: "Height" } },
];

// One stride of a top speed test, in the order of the video. key: also in times of its stride, see strideOf() in flying.js.
const FLYING_MOMENTS = [
  {
    key: "touchdown",
    label: "Touchdown",
    numbers: { footPlacementCm: "Foot vs hip", shinToGround: "Shin", kneeTouchdown: "Knee", torso: "Trunk" },
  },
  { key: "toeOff", label: "Toe-off", numbers: { contactMs: "Contact" } },
  { key: "recovery", label: "Heel recovery", numbers: { recovery: "Knee" } },
  { key: "kneeDrive", label: "Knee drive", numbers: { kneeDrive: "Thigh" } },
];

// The moments of a 505. key: also in times and sides of analyseTurn().
const TURN_MOMENTS = [
  { key: "braking", label: "Braking step", numbers: { placementCm: "Foot vs hip" } },
  { key: "knee", label: "Most knee bend", numbers: { kneeAngle: "Knee" } },
  { key: "turn", label: "The turn", numbers: { lean: "Lean", contactMs: "Contact" } },
  { key: "exit", label: "First step out", numbers: { exitLean: "Lean", exitStepRate: "Step rate" } },
];

// The same for the fastest shot of a shooting test. key: also in times of analyseShot().
const SHOT_MOMENTS = [
  { key: "backswing", label: "Swing back", numbers: { backswing: "Knee bend" } },
  { key: "contact", label: "The kick", numbers: { plantCm: "Foot", plantKnee: "Knee", lean: "Lean" } },
];

// The same for a standing long jump. key: also in times of analyseLongJump(). The landing has the keys of the turn, because the
// correct position is made in the same way: see correctPose().
const LONG_JUMP_MOMENTS = [
  { key: "dip", label: "Lowest point", numbers: {} },
  { key: "toeOff", label: "Take-off", numbers: { angle: "Angle", hipExt: "Hip", kneeExt: "Knee" } },
  { key: "braking", label: "Landing", numbers: { distanceCm: "Distance", placementCm: "Heels vs hips" } },
  { key: "knee", label: "After landing", numbers: { kneeAngle: "Knee" } },
];

// The same for a one-leg bridge. key: also in times of analyseBridge(). The numbers are averages of the set.
const BRIDGE_MOMENTS = [
  { key: "bottom", label: "Start", numbers: { kneeAngle: "Knee" } },
  { key: "top", label: "First lift", numbers: { topAngle: "Hips" } },
  { key: "last", label: "Last lift", numbers: { reps: "Lifts" } },
];

// The same as keyMoments, for a jump. result: from analyseJump(). metrics: from jumpRatings(), for the numbers.
// None for a test from before the pictures. step: which jump it is, when the video has more than one.
// off: as in keyMoments(). aim: { [number]: the near end of its target }, for the wrong numbers.
export const jumpMoments = (result, metrics) => ofBest(JUMP_MOMENTS, "Jump", result, metrics);
export const dropMoments = (result, metrics) => ofBest(DROP_MOMENTS, "Drop", result, metrics);
// side: the leg that is nearest to the camera, which the numbers are of.
export const longJumpMoments = (result, metrics) =>
  ofBest(LONG_JUMP_MOMENTS, "Jump", result, metrics).map((m) => ({ ...m, side: result.runsLeft ? "left" : "right" }));
export const bridgeMoments = (result, metrics) => ofBest(BRIDGE_MOMENTS, "", { ...result, jumps: [] }, metrics);
export const hopMoments = (result, metrics) => ofBest(HOP_MOMENTS, "Hop", result, metrics);

// The numbers are the average of the shots, but the pictures are of the fastest one. So off is for that shot alone, and a
// number that is good in it is not in off. side: the kicking foot.
export const shotMoments = (result, metrics) => {
  const shot = result.shots.find((s) => s.at === result.at);
  return ofBest(SHOT_MOMENTS, "Shot", { ...result, jumps: result.shots }, metrics).map((m) => ({
    ...m,
    side: result.side,
    off: Object.fromEntries(
      Object.keys(m.off)
        .map((n) => [n, near(shot[n], metrics[n]) - shot[n]])
        .filter(([, by]) => by),
    ),
  }));
};

// For a one-leg jump: two pictures of the best jump of each leg. result: from analyseOneLeg(). legs: { left, right } from
// oneLegRatings(), for the numbers.
export const oneLegMoments = (result, legs) =>
  ["left", "right"].flatMap((side) =>
    [
      ["dip", "In the dip", { kneeInDip: "Knee in" }],
      ["landing", "After landing", { kneeInLanding: "Knee in", hipDrop: "Hip drop", lean: "Side lean" }],
    ]
      .filter(([key]) => result[side]?.times?.[key] != null)
      .map(([key, label, numbers]) => ({
        key: `${side}-${key}`,
        label,
        time: result[side].times[key],
        side,
        step: `${side} leg`,
        ...judge(numbers, legs?.[side].metrics),
      })),
  );

// A number of the ratings with another value: the one in the picture, not the average.
const withValue = (metric, value) => ({
  ...metric,
  value,
  score: metric?.lo == null || value == null ? null : score(value, metric),
});

// For a 505, in the order of the video. result: from analyseTurn(). metrics: from turnRatings(). The lean out is of the first step
// out, not the average of 2 steps.
export const turnMoments = ({ times, sides, exit }, metrics = {}) =>
  TURN_MOMENTS.filter(({ key }) => times?.[key] != null)
    .map(({ key, label, numbers }) => ({
      key,
      label,
      time: times[key],
      side: sides[key],
      step: `${sides[key]} foot`,
      ...judge(numbers, { ...metrics, exitLean: withValue(metrics.exitLean, exit?.firstLean) }),
    }))
    .sort((a, b) => a.time - b.time);

// For a top speed test. result: from analyseFlying(). metrics: from flyingRatings(), for the targets: the numbers are of the
// stride in the pictures, not the averages. fit (touchdown): { [number]: { value, lo, hi } } of the leg, where each number can be
// in the correct position: in its target, or as it is when it is good.
export const flyingMoments = ({ stride }, metrics = {}) =>
  (stride ? FLYING_MOMENTS : []).map(({ key, label, numbers }) => {
    const own = Object.fromEntries(Object.keys(numbers).map((n) => [n, withValue(metrics[n], stride[n])]));
    const judged = judge(numbers, own);
    const fit = ["footPlacementCm", "shinToGround", "kneeTouchdown"].map((n) => {
      const { value, lo = value, hi = value } = own[n] ?? {};
      return [n, n in judged.off ? { value, lo, hi } : { value, lo: Math.min(lo, value), hi: Math.max(hi, value) }];
    });
    return {
      key,
      label,
      time: stride.times[key],
      side: stride.side,
      step: `${stride.side} foot`,
      ...judged,
      ...(key === "touchdown" && { fit: Object.fromEntries(fit) }),
    };
  });

function ofBest(moments, name, { times, at, jumps }, metrics = {}) {
  const step = jumps.length > 1 ? `${name} ${jumps.findIndex((j) => j.at === at) + 1}` : null;
  return moments
    .filter(({ key }) => times?.[key] != null)
    .map(({ key, label, numbers }) => ({ key, label, time: times[key], step, ...judge(numbers, metrics) }));
}

// { numbers, off, aim } of a moment, see above. labels: { [number]: its short name }. metrics: from the ratings of the test.
function judge(labels, metrics = {}) {
  const seen = Object.keys(labels).filter((n) => metrics[n]?.value != null && metrics[n].score != null);
  // hips that are higher at the landing than at the take-off are no fault: the camera moved, or the legs are straight
  const wrong = seen.filter(
    (n) => metrics[n].score < GOOD && !(n === "landingDropCm" && metrics[n].value < metrics[n].lo),
  );
  const aim = Object.fromEntries(wrong.map((n) => [n, near(metrics[n].value, metrics[n])]));
  return {
    numbers: seen.map((n) => {
      const { to, ...number } = numberOf(labels[n], metrics[n].value, metrics[n]);
      return wrong.includes(n) ? { ...number, to } : number;
    }),
    off: Object.fromEntries(wrong.map((n) => [n, aim[n] - metrics[n].value])),
    aim,
  };
}
