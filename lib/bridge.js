// The one-leg hamstring bridge: lifts of the hips with one heel on a box, until the athlete cannot do a good one. From a
// side-on video with a still camera, with one leg in each video. It shows how long the back of the thigh can work, not how
// strong it is at its most.
// frames: [{ t, p }] as in sprint.js. No marks are needed: the sizes come from the thigh.
import { floors, median } from "./jump.js";
import { jointAngle, SIDES, smooth, unswapLegs } from "./sprint.js";
import { ageOf, ratings, withOwn } from "./targets.js";

const SMOOTH_SECS = 0.1; // s, real time, each side: the lifts are slow
const LIFT = 0.2; // thighs: the hips go up and down at least this much in a lift. A full one is about half a thigh
const FULL = 160; // °, shoulder-hip-knee: lower at the top = the hips did not come all the way up, so the lift does not count
const STILL = 0.35; // thighs: the heel stays this near to its place on the box
const REST_SECS = 5; // s, real time, from top to top: after a longer rest it is a new set
export const MAX_DIFFERENCE = 5; // lifts: more than this between the legs is too much (POGO Physio)

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { reps, partial, topAngle, kneeAngle, repSeconds, at, times: { bottom, top, last }, lifts: [{ at, angle, full }], side }
// of the longest set. null when no full lift is found.
// reps: the lifts where the hips come all the way up. partial: the others. topAngle: the hips at the top, the average of all
// lifts, 180 = the body is straight. kneeAngle: the knee at the start of a lift, 180 = straight. repSeconds: from top to top.
// times: the video times of the first lift and the top of the last one.
export function analyseBridge(raw, { slowMo = 1, side }) {
  if (raw.length < 10) return null;
  const secs = median(raw.slice(1).map((f, i) => f.t - raw[i].t)) / slowMo;
  const all = smooth(unswapLegs(raw), Math.max(1, Math.round(SMOOTH_SECS / secs)));
  const shoulder = ({ p }) => mid(p[11], p[12]);
  const hip = ({ p }) => mid(p[23], p[24]);
  const lying = all.filter((f) => Math.abs(shoulder(f).x - hip(f).x) > Math.abs(shoulder(f).y - hip(f).y));
  if (lying.length < 10) return null;

  // The leg that works is the one with the heel that stays on the box: the pose model can mix up left and right on a lying body.
  const legs = Object.values(SIDES).map((s) => {
    const box = { x: median(lying.map(({ p }) => p[s.ankle].x)), y: median(lying.map(({ p }) => p[s.ankle].y)) };
    return { s, box, moves: median(lying.map(({ p }) => dist(p[s.ankle], box))) };
  });
  const { s, box } = legs.reduce((a, b) => (b.moves < a.moves ? b : a));
  const thigh = median(lying.map(({ p }) => dist(p[s.hip], p[s.knee])));
  const frames = lying.filter(({ p }) => dist(p[s.ankle], box) < STILL * thigh);
  const ys = frames.map((f) => hip(f).y); // y grows down the picture

  const bottoms = floors(ys, LIFT * thigh);
  const found = bottoms.map((from, i) => {
    let top = from;
    for (let k = from; k < (bottoms[i + 1] ?? ys.length); k++) if (ys[k] < ys[top]) top = k;
    const f = frames[top];
    const start = frames[from].p;
    const [a, h, knee] = [shoulder(f), hip(f), f.p[s.knee]];
    const angle = jointAngle(a, h, knee);
    const over = h.y < a.y + ((knee.y - a.y) * (h.x - a.x)) / (knee.x - a.x); // higher than the line: more than straight
    return {
      at: f.t,
      bottom: frames[from].t,
      down: Math.max(...ys.slice(top, bottoms[i + 1])) > ys[top] + LIFT * thigh,
      angle: over ? 360 - angle : angle,
      knee: jointAngle(start[s.hip], start[s.knee], start[s.ankle]),
    };
  });
  // A low lift that does not come down again is the athlete who gets up.
  const done = found.filter((l) => l.down || l.angle >= FULL);
  const sets = [];
  for (const lift of done) {
    const last = sets.at(-1)?.at(-1);
    if (last && (lift.at - last.at) / slowMo <= REST_SECS) sets.at(-1).push(lift);
    else sets.push([lift]);
  }
  const full = (set) => set.filter((l) => l.angle >= FULL).length;
  const set = sets.reduce((a, b) => (full(b) > full(a) ? b : a), []);
  const reps = full(set);
  if (!reps) return null;
  return {
    reps,
    partial: set.length - reps,
    topAngle: mean(set.map((l) => l.angle)),
    kneeAngle: mean(set.map((l) => l.knee)),
    repSeconds: set.length > 1 ? (set.at(-1).at - set[0].at) / slowMo / (set.length - 1) : null,
    at: set[0].bottom,
    times: { bottom: set[0].bottom, top: set[0].at, last: set.length > 1 ? set.at(-1).at : null },
    lifts: set.map((l) => ({ at: l.at, angle: l.angle, full: l.angle >= FULL })),
    side,
  };
}

// The numbers of a bridge test that have a target.
export const BRIDGE_TARGETS = {
  reps: { label: "Full lifts", unit: "lifts", issue: "The back of the thigh gets tired early" },
  topAngle: { label: "Hips at the top", unit: "°", issue: "The hips do not come all the way up" },
  kneeAngle: { label: "Knee at the start", unit: "°", issue: "The knee is too straight or too bent" },
  repSeconds: { label: "Time for one lift", unit: "s", issue: "The lifts are too fast or too slow" },
};
export const BRIDGE_CATEGORIES = {
  Endurance: ["reps"],
  Form: ["topAngle", "kneeAngle", "repSeconds"],
};
export const BRIDGE_FIXES = {
  reps: {
    low: 'A tired back of the thigh (hamstring) can get hurt in fast sprints. Train it 2 times a week, and do a little more each week. Cue: "push the heel down". Drills: hamstring slides, Romanian deadlifts, one-leg kettlebell deadlifts, Nordic curls.',
  },
  topAngle: {
    low: 'The hips stay low, so the lift is only a part of the way. Lift until the body is one line. Cue: "hips to the sky". Drills: hip thrusts, hamstring slides.',
  },
  kneeAngle: {
    low: "The knee bends a lot, so the bottom does more of the work. Move away from the box, until the knee is only a little bent. Drills: hamstring slides.",
    high: "The knee is locked straight. Move a little nearer to the box, so the knee bends a little. Drills: hamstring slides.",
  },
  repSeconds: {
    low: 'The lifts are very fast, so a swing helps the muscle. Cue: "1 second up, 1 second down". Drills: hamstring slides.',
    high: 'The lifts are slow, or there is a rest between them, so the number is hard to compare. Cue: "1 second up, 1 second down". Drills: hamstring slides.',
  },
};

// Rough numbers of lifts [lo, hi] up to this age, the same for men and women. Physios say: more than 30 is very good, less than 15
// to 20 is weak. Soccer and football players do about 25 to 34. There is little about children, so theirs are a guess.
const BY_AGE = [
  [13, [15, 25]],
  [15, [18, 28]],
  [17, [22, 32]],
  [Infinity, [25, 35]],
];
const BY_LEVEL = { Representative: 1.1, Elite: 1.2 };

// The targets for a profile: the lifts from the age and the level, the rest rough and the same for all; or the profile's own
// (bridgeTargets). when: the date for the age.
export function bridgeTargets(profile = {}, when = new Date()) {
  const [, lifts] = BY_AGE.find(([max]) => (ageOf(profile, when) ?? 99) < max + 1); // no age = an adult
  const [lo, hi] = lifts.map((v) => Math.round(v * (BY_LEVEL[profile.level] ?? 1)));
  return withOwn(
    {
      reps: { lo, hi, noMax: true },
      topAngle: { lo: 165, hi: 180, noMax: true },
      kneeAngle: { lo: 145, hi: 172 }, // the test starts with a bend of about 20° = 160
      repSeconds: { lo: 1.5, hi: 3 }, // 1 s up and 1 s down
    },
    profile.bridgeTargets,
  );
}

// The scores of a bridge test (see ratings in targets.js). targets: from bridgeTargets().
export const bridgeRatings = (r, targets) => ratings(r, BRIDGE_TARGETS, targets, BRIDGE_CATEGORIES);

// The lifts in the newest test of each leg, and the weaker leg: { left, right, diff, weaker }. diff: null without both legs.
// tests: [{ side, result }], newest first.
export function legDifference(tests) {
  const last = (side) => tests.find((t) => t.side === side)?.result.reps ?? null;
  const [left, right] = [last("left"), last("right")];
  if (left == null || right == null) return { left, right, diff: null, weaker: null };
  return { left, right, diff: Math.abs(left - right), weaker: left < right ? "left" : "right" };
}
