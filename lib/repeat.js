// The repeat sprint test: 6 sprints of 30 m, a new one each 30 s. It shows how much speed the athlete loses when tired.
// From one side-on video with a still camera. Each sprint goes from one cone to the other, in either direction.
// frames: [{ t, p }] as in sprint.js. cones: two { x, y } in pixels, at the bottom of the cones, 30 m apart.
import { median } from "./jump.js";
import { ratings, withOwn } from "./targets.js";
import { limits, timeTargets } from "./times.js";

export const REPEAT_METRES = 30;
export const SPRINTS = 6;
export const EVERY = 30; // s, from the start of one sprint to the start of the next
const SMOOTH_SECS = 0.04; // s, real time, each side: calms pose jitter in the hips
const SLOW = 1.35; // a run that takes this many times the best is a jog back, not a sprint
const SAVED = 3; // %: the first sprint this much slower than the best = the athlete saved energy
const OFF = 5; // s: the starts this far from EVERY make the numbers hard to compare

const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { sprints: [{ at, seconds, slowerPct }], count, bestSeconds, meanSeconds, dropPct, firstPct, everySeconds }, or null with
// fewer than 3 sprints. at: the video time of the start. slowerPct: % slower than the best. dropPct: how much slower all
// sprints together are than the best one each time, in %. firstPct: the first sprint against the best. everySeconds: from
// start to start.
export function analyseRepeat(raw, { slowMo = 1, cones }) {
  if (raw.length < 10 || cones?.length !== 2 || cones[0].x === cones[1].x) return null;
  const t = raw.map((f) => f.t);
  const k = Math.max(1, Math.round((SMOOTH_SECS * slowMo) / median(t.slice(1).map((x, i) => x - t[i]))));
  const seen = raw.map(({ p }) => (p[23].x + p[24].x) / 2);
  const hip = seen.map((_, i) => mean(seen.slice(Math.max(0, i - k), i + k + 1)));

  // Every time the hips pass a cone: { cone, dir (1 = to the right), t }.
  const passes = hip.slice(1).flatMap((b, j) => {
    const a = hip[j];
    const dir = Math.sign(b - a);
    return cones
      .flatMap(({ x }, cone) =>
        (a < x && b >= x) || (a > x && b <= x) ? [{ cone, dir, t: t[j] + ((x - a) / (b - a)) * (t[j + 1] - t[j]) }] : [],
      )
      .sort((p, q) => p.t - q.t);
  });
  // A run: from the last pass of one cone to the first pass of the other. The athlete can rock over the start cone.
  const runs = passes.slice(1).flatMap((end, i) => {
    const start = passes[i];
    const seconds = (end.t - start.t) / slowMo;
    return end.cone !== start.cone && seconds >= limits(REPEAT_METRES).min ? [{ at: start.t, seconds }] : [];
  });
  const fastest = Math.min(...runs.map((r) => r.seconds));
  const fast = runs.filter((r) => r.seconds <= SLOW * fastest && r.seconds <= limits(REPEAT_METRES).max);
  return fast.length < 3 ? null : repeatResult(fast, slowMo);
}

// The numbers of the test, from the time of each sprint: [{ at, seconds }].
export function repeatResult(runs, slowMo = 1) {
  const times = runs.map((r) => r.seconds);
  const best = Math.min(...times);
  const slower = (seconds) => 100 * (seconds / best - 1);
  return {
    sprints: runs.map(({ at, seconds }) => ({ at, seconds, slowerPct: slower(seconds) })),
    count: runs.length,
    bestSeconds: best,
    meanSeconds: mean(times),
    dropPct: slower(mean(times)),
    firstPct: slower(times[0]),
    everySeconds: (runs.at(-1).at - runs[0].at) / slowMo / (runs.length - 1),
  };
}

// What makes the speed drop hard to trust or to compare, as texts.
export const repeatWarnings = (r) =>
  [
    r.count !== SPRINTS &&
      `The app found ${r.count} sprints, not ${SPRINTS}. Compare this test only with tests of ${r.count} sprints.`,
    r.firstPct > SAVED &&
      `The first sprint was ${Math.round(r.firstPct)}% slower than the best one. Run each sprint as fast as you can, also the first. If not, the speed drop is too small.`,
    Math.abs(r.everySeconds - EVERY) > OFF &&
      `A new sprint started each ${Math.round(r.everySeconds)} s, not each ${EVERY} s. More rest gives a smaller speed drop.`,
  ].filter(Boolean);

// The numbers of a repeat sprint test that have a target.
export const REPEAT_TARGETS = {
  meanSeconds: { label: "Average 30 m", unit: "s", issue: "The sprints are slow" },
  dropPct: { label: "Speed drop", unit: "%", issue: "The speed goes away when the legs are tired" },
};
export const REPEAT_CATEGORIES = { Speed: ["meanSeconds"], "Staying fast": ["dropPct"] };
export const REPEAT_FIXES = {
  meanSeconds: {
    high: 'The sprints are slow from the start, so train speed first: short sprints with a full rest. Cue: "push the ground away". Drills: falling starts, hill sprints, flying sprints.',
  },
  dropPct: {
    high: 'The legs get tired fast. Once a week, do 2 sets of 5 sprints of 20 m, with 20 s rest, and 4 minutes between the sets. Not on the day before a game. Cue: "first one fast, last one fast". Drills: hill sprints, sprint-and-stop.',
  },
};

// The targets for a profile: the average from the 30 m target of the sprint times, the speed drop rough and the same for
// all; or the profile's own (repeatTargets). when: the date for the age.
// Soccer players lose about 3 to 6 % in tests like this (U19 players: 2.9 and 6.1 %, with other distances).
export function repeatTargets(profile = {}, when = new Date()) {
  const { lo, hi } = timeTargets(profile, when).m30;
  return withOwn(
    {
      meanSeconds: { lo: +(lo * 1.03).toFixed(2), hi: +(hi * 1.05).toFixed(2), noMin: true }, // a little slower than one sprint
      dropPct: { lo: 0, hi: 5, noMin: true },
    },
    profile.repeatTargets,
  );
}

// The scores of a repeat sprint test (see ratings in targets.js). targets: from repeatTargets().
export const repeatRatings = (r, targets) => ratings(r, REPEAT_TARGETS, targets, REPEAT_CATEGORIES);
