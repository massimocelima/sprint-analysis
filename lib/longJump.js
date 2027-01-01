// The standing long jump: a jump to the front from two feet, from a side-on video with a still camera.
// Two marks lie on the jump line, 3 m apart: the first one at the toes. One video can hold a few jumps: the longest counts.
// frames: [{ t, p }] as in sprint.js. cones: [start, 3 m]: { x, y } in pixels, at the ground, in this order.
import { fit, median } from "./jump.js";
import { jointAngle, SIDES, smooth, unswapLegs } from "./sprint.js";
import { ageOf, ratings, sized, withOwn } from "./targets.js";

export const LONG_JUMP_METRES = 3;
const SMOOTH_SECS = 1 / 120; // s, real time, each side
const SPEED_SECS = 0.02; // s, real time, each side: for the speed of the feet
const MOVING = 1.5; // m/s: a heel or a toe slower than this is on the ground, as in sprint.js
const GLITCH = 0.06; // s, real time: a shorter stop of the feet in the air is a tracking error
const AIR_SECS = [0.15, 1]; // s, real time: shorter or longer is no jump
const MIN_JUMP = 0.5; // m: shorter is a step or a hop
const TOGETHER = 0.4; // m: the feet are next to each other at the take-off and the landing. In a step or a run they are not
const STAND_SECS = [0.4, 0.05]; // s before the take-off: the toes lie still at the start line
const DIP_SECS = 1.5; // the dip is at most this long before the take-off
const STOP_SECS = 0.1; // s after the landing: where the heels are
const LANDING_SECS = 0.5; // s after the landing: the deepest knee bend
// m: the toe point of the pose model lies this far behind the tip of the shoe, so the jump would look longer. A guess: measure
// a few jumps with a tape and change it.
const SHOE = 0.03;
const LEG_M = [0.5, 1.15]; // m, hip to ankle: outside this, the two marks are wrong

const deg = (r) => (r * 180) / Math.PI;

// { distanceCm, angle, hipExt, kneeExt, placementCm, kneeAngle, at, times (all of the longest jump), spreadCm, fits,
// jumps: [the same numbers of each jump, in video order], pxPerM, runsLeft (the jump goes to the left) }. null when no jump is found.
// distanceCm: from the toes at the start to the heel that lands nearest. angle: how steep the hips go up at the take-off, 0 = flat.
// hipExt, kneeExt: at the take-off, 180 = straight. placementCm: how far that heel lands ahead of the hips. kneeAngle: the
// deepest knee bend after the landing, 180 = straight. The angles are of the leg that is nearest to the camera.
// fits: false when the leg has an impossible length, so the marks are wrong.
export function analyseLongJump(raw, { slowMo = 1, cones }) {
  if (raw.length < 10 || cones?.length !== 2) return null;
  const dir = Math.sign(cones[1].x - cones[0].x);
  const pxPerM = Math.abs(cones[1].x - cones[0].x) / LONG_JUMP_METRES;
  if (!pxPerM) return null;
  const secs = median(raw.slice(1).map((f, i) => f.t - raw[i].t)) / slowMo; // between two frames, real time
  const near = (s) => Math.max(1, Math.round(s / secs)); // frames
  const frames = smooth(unswapLegs(raw), near(SMOOTH_SECS));
  const n = frames.length;
  const side = SIDES[dir < 0 ? "left" : "right"]; // the side that the camera sees best
  const feet = Object.values(SIDES);
  const x = (q) => (dir * q.x) / pxPerM; // m, to the front

  const w = near(SPEED_SECS);
  const moving = frames.map((_, i) => {
    const [a, b] = [frames[Math.max(0, i - w)], frames[Math.min(n - 1, i + w)]];
    const s = (b.t - a.t) / slowMo;
    return feet.every((f) =>
      [f.heel, f.toe].every((j) => Math.hypot(b.p[j].x - a.p[j].x, b.p[j].y - a.p[j].y) / pxPerM / s > MOVING),
    );
  });
  const airs = []; // [the first and the last frame with both feet in the air]
  for (let i = 0; i < n; i++) {
    if (!moving[i]) continue;
    const last = airs.at(-1);
    if (last && (frames[i].t - frames[last[1]].t) / slowMo <= Math.max(GLITCH, 1.5 * secs)) last[1] = i;
    else airs.push([i, i]);
  }

  const jumps = airs.flatMap(([from, to], k) => {
    if (from < 1 || to > n - 2) return []; // the video starts or ends in the air
    const [off, on] = [frames[from - 1].t, frames[to + 1].t];
    const between = (a, b) => frames.filter((f) => f.t >= a && f.t <= b);
    const stand = between(off - STAND_SECS[0] * slowMo, off - STAND_SECS[1] * slowMo);
    const stop = between(on, on + STOP_SECS * slowMo);
    const air = frames.slice(from, to + 1);
    const time = (on - off) / slowMo;
    if (time < AIR_SECS[0] || time > AIR_SECS[1] || !stand.length || air.length < 4) return [];
    const toes = feet.map((f) => median(stand.map(({ p }) => x(p[f.toe]))));
    const heels = feet.map((f) => median(stop.map(({ p }) => x(p[f.heel]))));
    const apart = Math.max(Math.abs(toes[0] - toes[1]), Math.abs(heels[0] - heels[1]));
    const metres = Math.min(...heels) - Math.max(...toes) - SHOE;
    if (apart > TOGETHER || metres < MIN_JUMP) return [];

    const ts = air.map((f) => f.t);
    const hipOf = (axis) => (f) => (f.p[23][axis] + f.p[24][axis]) / 2;
    const speed = (axis) => {
      const { a, b, mid } = fit(ts, air.map(hipOf(axis)));
      return 2 * a * (off - mid) + b; // px/s at the take-off
    };
    const knee = ({ p }) => jointAngle(p[side.hip], p[side.knee], p[side.ankle]);
    const low = (list, of) => list.reduce((a, b) => (of(b) > of(a) ? b : a)); // y grows down the picture
    const push = frames[from - 1];
    const landing = frames[to + 1];
    const landed = airs[k - 1] ? frames[airs[k - 1][1]].t : -Infinity;
    const dip = low(between(Math.max(landed, off - DIP_SECS * slowMo), off), hipOf("y"));
    const deep = low(between(on, on + LANDING_SECS * slowMo), (f) => -knee(f));
    return {
      at: off,
      distanceCm: 100 * metres,
      angle: deg(Math.atan2(-speed("y"), dir * speed("x"))),
      hipExt: jointAngle(push.p[side.shoulder], push.p[side.hip], push.p[side.knee]),
      kneeExt: knee(push),
      placementCm: 100 * (Math.min(...heels) - (dir * hipOf("x")(landing)) / pxPerM),
      kneeAngle: knee(deep),
      times: { dip: dip.t, toeOff: off, braking: on, knee: deep.t },
    };
  });
  if (!jumps.length) return null;
  const best = jumps.reduce((a, b) => (b.distanceCm > a.distanceCm ? b : a));
  const all = jumps.map((j) => j.distanceCm);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const leg = median(frames.map(({ p }) => dist(p[side.hip], p[side.knee]) + dist(p[side.knee], p[side.ankle]))) / pxPerM;
  return {
    ...best,
    spreadCm: jumps.length > 1 ? Math.max(...all) - Math.min(...all) : null,
    fits: leg >= LEG_M[0] && leg <= LEG_M[1],
    jumps: jumps.map(({ times, ...j }) => j),
    pxPerM,
    runsLeft: dir < 0,
  };
}

// The numbers of a standing long jump that have a target.
export const LONG_JUMP_TARGETS = {
  distanceCm: { label: "Jump distance", unit: "cm", issue: "A short jump: little push to the front" },
  angle: { label: "Take-off angle", unit: "°", issue: "The jump goes too high or too flat" },
  hipExt: { label: "Hip at take-off", unit: "°", issue: "The hips stay bent in the push" },
  kneeExt: { label: "Knee at take-off", unit: "°", issue: "The knees stay bent in the push" },
  placementCm: { label: "Heels ahead of the hips", unit: "cm", issue: "The feet do not reach to the front" },
  kneeAngle: { label: "Knee angle, landing", unit: "°", issue: "A stiff landing" },
};
export const LONG_JUMP_CATEGORIES = {
  Distance: ["distanceCm"],
  "The push": ["angle", "hipExt", "kneeExt"],
  "The landing": ["placementCm", "kneeAngle"],
};
export const LONG_JUMP_FIXES = {
  distanceCm: {
    low: 'A short jump for the age: the push to the front needs more power. Swing the arms hard and push the ground back. Cue: "push the ground back". Drills: standing long jump, hip thrusts, kettlebell swings, medicine ball throws, squats.',
  },
  angle: {
    low: 'The jump is very flat, so the feet come down early. Go up a little more. Cue: "jump over a small box". Drills: standing long jump, jump squats.',
    high: 'The jump goes up more than to the front. Lean more before the push. Cue: "fall forward, then push". Drills: standing long jump, falling starts, wall-lean acceleration.',
  },
  hipExt: {
    low: 'The hips are still bent when the feet leave the ground, so the push ends too early. Cue: "get long". Drills: hip thrusts, kettlebell swings, standing long jump.',
  },
  kneeExt: {
    low: 'The knees are still bent when the feet leave the ground, so the push ends too early. Cue: "push until the toes". Drills: jump squats, squats, standing long jump.',
  },
  placementCm: {
    low: 'The feet land under the hips. Bring the knees up in the air and put the heels far in front. Cue: "knees up, heels out". Drills: standing long jump, knee lifts with a band.',
    high: 'The heels land very far in front, so the body can fall back. Swing the arms forward at the landing. Cue: "hips over the feet". Drills: standing long jump, snap-downs.',
  },
  kneeAngle: {
    high: 'The landing is stiff, and that is hard for the knees and the back. Bend the knees and the hips as the feet land. Cue: "land soft and quiet". Drills: snap-downs, jump-and-stick.',
  },
};

// Rough distances in cm [lo, hi] up to this age, for Male, Female and no sex given. lo is about the middle of European
// children and teenagers: boys of 13: 173, girls of 13: 154, boys of 18: 211, girls of 18: 158 (FitBack 2023). hi is a guess.
// With the Elite level, lo is near the average of professional soccer players: men 240 to 270, women about 190 to 210.
const BY_AGE = [
  [11, { Male: [145, 180], Female: [135, 168], any: [138, 175] }],
  [13, { Male: [168, 208], Female: [150, 185], any: [155, 200] }],
  [15, { Male: [190, 232], Female: [155, 195], any: [165, 225] }],
  [17, { Male: [205, 245], Female: [158, 200], any: [170, 240] }],
  [Infinity, { Male: [210, 255], Female: [160, 205], any: [170, 250] }],
];
const BY_LEVEL = { Representative: 1.1, Elite: 1.2 };

// The targets for a profile: the distance from the age, the sex and the level, the heels from the height, the rest rough and
// the same for all; or the profile's own (longJumpTargets). when: the date for the age.
export function longJumpTargets(profile = {}, when = new Date()) {
  const [, bySex] = BY_AGE.find(([max]) => (ageOf(profile, when) ?? 99) < max + 1); // no age = an adult
  const [lo, hi] = (bySex[profile.sex] ?? bySex.any).map((v) => Math.round(v * (BY_LEVEL[profile.level] ?? 1)));
  return withOwn(
    {
      distanceCm: { lo, hi, noMax: true },
      // The best angle is 19 to 27°, but people choose 31 to 39° and lose little (Wakai and Linthorne, 2005).
      angle: { lo: 20, hi: 40 },
      // guesses: tune with your coach
      hipExt: { lo: 155, hi: 180, noMax: true },
      kneeExt: { lo: 150, hi: 180, noMax: true },
      placementCm: sized(profile, 20, 60),
      kneeAngle: { lo: 60, hi: 115, noMin: true },
    },
    profile.longJumpTargets,
  );
}

// The scores of a standing long jump (see ratings in targets.js). targets: from longJumpTargets().
export const longJumpRatings = (r, targets) => ratings(r, LONG_JUMP_TARGETS, targets, LONG_JUMP_CATEGORIES);
