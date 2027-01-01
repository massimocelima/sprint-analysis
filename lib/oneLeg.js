// The one-leg jump: a few jumps on the left leg and a few on the right leg, in one video, with the hands on the hips.
// Filmed from the front, with a still camera, as the jump test (see jump.js): the jump height comes from the time in the
// air, and the scale (px a metre) from gravity. frames: [{ t, p }] as in sprint.js.
import { findAirs, G, jumpTargets, median } from "./jump.js";
import { ratings, withOwn } from "./targets.js";

const LEGS = {
  left: { hip: 23, knee: 25, ankle: 27, foot: [29, 31] },
  right: { hip: 24, knee: 26, ankle: 28, foot: [30, 32] },
}; // foot: heel and toes
const OTHER = { left: "right", right: "left" };
const DIP_SECS = 0.6; // s before the take-off: the dip
const LANDING_SECS = 0.4; // s after the landing: the knee, the hips and the body are checked
export const HOLD_SECS = 2; // s: the athlete must stand still this long after the landing
const SETTLE = 0.05; // s after the landing before the hold is checked
const FREE_DOWN = 0.075; // the free foot is less than this higher in the picture, as a part of the leg = on the floor
const MOVED = 0.15; // the foot is this far from its landing place, as a part of the leg = a hop or a step

const LIMITS = { kneeInLanding: 3, hipDrop: 6, lean: 8 }; // cm, °, °: the high ends of the rough targets

const mean = (xs) => {
  const v = xs.filter(Number.isFinite);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};
// The high end, without the top 10 %: one bad picture does not change it.
const high = (xs) => (xs.length ? xs.toSorted((a, b) => a - b)[Math.floor(0.9 * (xs.length - 1))] : null);
const deg = (r) => (r * 180) / Math.PI;

// { left, right, diffPct, weaker, at, jumps: [{ side, heightCm, flight, at, kneeInDip, kneeInLanding, hipDrop, lean,
// holdSeconds }] }, or null when there is no jump from one leg.
// left and right: null, or { heightCm (the best jump), kneeInDip, kneeInLanding, hipDrop, lean, holdSeconds (the averages of
// the jumps on this leg), count, at, times: { dip, landing } (of the best jump) }.
// kneeIn: cm that the knee is inside the line from the hip to the ankle, towards the other leg. (In a two-leg jump the knee is
// checked against the foot; on one leg the foot is below the middle of the body, so that does not work.)
// hipDrop: degrees that the hip of the free leg is lower than the hip of the standing leg. lean: degrees that the body leans
// to a side. holdSeconds: how long the athlete stands still on that leg after the landing, up to HOLD_SECS.
// diffPct: how much lower the weaker leg jumps, in % of the better leg. at: the best jump of the weaker leg.
export function analyseOneLeg(raw, { slowMo = 1 } = {}) {
  const found = findAirs(raw, slowMo);
  if (!found) return null;
  const { t, frames, legPx, near, airs } = found;
  const footY = (p, side) => Math.max(...LEGS[side].foot.map((i) => p[i].y));
  const between = (from, to) => frames.filter((f) => f.t >= from && f.t <= to);

  // The camera can be a little tilted: when both feet are on the floor, the hips are level and the body is straight.
  const width = median(frames.map(({ p }) => Math.abs(p[23].x - p[24].x)));
  const tilt = ({ p }) => deg(Math.atan2(p[24].y - p[23].y, width)); // + = the right hip is lower
  const side = ({ p }) =>
    deg(Math.atan2((p[11].x + p[12].x - p[23].x - p[24].x) / 2, (p[23].y + p[24].y - p[11].y - p[12].y) / 2));
  const both = frames.filter(({ p }) => Math.abs(footY(p, "left") - footY(p, "right")) < near / 2);
  const zero = both.length > 5 ? { tilt: median(both.map(tilt)), side: median(both.map(side)) } : { tilt: 0, side: 0 };

  const jumps = airs.filter(Boolean).map(jump).filter(Boolean);
  if (!jumps.length) return null;
  const legs = Object.fromEntries(Object.keys(LEGS).map((s) => [s, leg(jumps.filter((j) => j.side === s))]));
  const [l, r] = [legs.left?.heightCm, legs.right?.heightCm];
  const weaker = l && r ? (l < r ? "left" : "right") : null;
  return {
    ...legs,
    pxPerM: median(jumps.map((j) => j.px)), // the scale and the tilt of the camera, for the lines on the pictures
    level: zero,
    diffPct: weaker && (100 * Math.abs(l - r)) / Math.max(l, r),
    weaker,
    at: legs[weaker ?? (l ? "left" : "right")].at,
    jumps: jumps.map(({ times, px, ...j }) => j),
  };

  // null when the athlete jumps from two legs.
  function jump({ off, on, flight, px, floor }) {
    const before = between(off - 0.2 * slowMo, off);
    const lower = before.length ? median(before.map(({ p }) => footY(p, "left") - footY(p, "right"))) : 0;
    if (Math.abs(lower) < near) return null;
    const side1 = lower > 0 ? "left" : "right";
    const { hip: h, knee, ankle } = LEGS[side1];
    const free = LEGS[OTHER[side1]].hip;
    const kneeIn = ({ p }) => {
      const part = (p[knee].y - p[h].y) / (p[ankle].y - p[h].y); // the line from hip to ankle, at the height of the knee
      const line = p[h].x + part * (p[ankle].x - p[h].x);
      return ((p[knee].x - line) * Math.sign(p[free].x - p[h].x) * 100) / px;
    };
    const dip = between(off - DIP_SECS * slowMo, off);
    const landed = between(on, on + LANDING_SECS * slowMo);
    if (!landed.length) return null;
    const hipDrop = (f) => (side1 === "left" ? 1 : -1) * (tilt(f) - zero.tilt);
    const lean = (f) => Math.abs(side(f) - zero.side);
    // The pictures: the dip where the knee is at its number, and the landing where the knee, the hips and the body are worst
    // together, each as a part of its rough limit.
    const kneeInDip = high(dip.map(kneeIn));
    const best = (fs, bad) => fs.reduce((a, f) => (bad(f) > bad(a) ? f : a), fs[0]);
    const worst = (f) => kneeIn(f) / LIMITS.kneeInLanding + hipDrop(f) / LIMITS.hipDrop + lean(f) / LIMITS.lean;
    return {
      side: side1,
      heightCm: (100 * G * flight ** 2) / 8,
      flight,
      at: off,
      kneeInDip,
      kneeInLanding: high(landed.map(kneeIn)),
      hipDrop: high(landed.map(hipDrop)),
      lean: high(landed.map(lean)),
      holdSeconds: hold(side1, on, floor),
      px,
      times: { dip: best(dip, (f) => -Math.abs(kneeIn(f) - kneeInDip)).t, landing: best(landed, worst).t },
    };
  }

  // Ends when the other foot comes down, or when this foot moves. null when the video ends first. An athlete can put the other
  // foot down behind this one: that is higher in the picture.
  function hold(side1, on, floor) {
    const x = ({ p }) => p[LEGS[side1].ankle].x;
    const after = between(on + SETTLE * slowMo, on + HOLD_SECS * slowMo);
    const end = after.find(
      (f) =>
        footY(f.p, OTHER[side1]) > footY(f.p, side1) - FREE_DOWN * legPx ||
        footY(f.p, side1) < floor - 2 * near ||
        Math.abs(x(f) - x(after[0])) > MOVED * legPx,
    );
    if (end) return (end.t - on) / slowMo;
    return t.at(-1) >= on + (HOLD_SECS - 0.1) * slowMo ? HOLD_SECS : null;
  }

  function leg(list) {
    if (!list.length) return null;
    const best = list.reduce((a, b) => (b.heightCm > a.heightCm ? b : a));
    const of = (key) => mean(list.map((j) => j[key]));
    return {
      heightCm: best.heightCm,
      kneeInDip: of("kneeInDip"),
      kneeInLanding: of("kneeInLanding"),
      hipDrop: of("hipDrop"),
      lean: of("lean"),
      holdSeconds: of("holdSeconds"),
      count: list.length,
      at: best.at,
      times: best.times,
    };
  }
}

// The numbers that have a target, as in jump.js.
export const ONE_LEG_TARGETS = {
  heightCm: { label: "Jump height", unit: "cm", issue: "A low jump on one leg" },
  diffPct: { label: "Left-right difference", unit: "%", issue: "One leg jumps lower" },
  kneeInDip: { label: "Knee in, dip", unit: "cm", issue: "The knee falls in on the way down" },
  kneeInLanding: { label: "Knee in, landing", unit: "cm", issue: "The knee falls in at the landing" },
  hipDrop: { label: "Hip drop", unit: "°", issue: "The hip of the free leg drops" },
  lean: { label: "Side lean", unit: "°", issue: "The body leans over at the landing" },
  holdSeconds: { label: "Hold", unit: "s", issue: "Not still after the landing" },
};
export const ONE_LEG_CATEGORIES = {
  Power: ["heightCm", "diffPct"],
  "Knee and hip": ["kneeInDip", "kneeInLanding", "hipDrop"],
  Balance: ["lean", "holdSeconds"],
};
export const ONE_LEG_FIXES = {
  heightCm: {
    low: 'A low jump: this leg needs more power. Train one leg at a time. Cue: "push the floor away". Drills: power step-ups, Bulgarian split squats, jump squats.',
  },
  diffPct: {
    high: "One leg jumps lower. A small difference is normal, and it changes from day to day, so look for the same leg in 2 or 3 tests. Start each set with the weaker leg, and do the same number with the other leg. Drills: Bulgarian split squats, power step-ups, one-leg kettlebell deadlifts, one-leg hop-and-hold.",
  },
  kneeInDip: {
    high: 'The knee falls in on the way down: often a weak hip (glutes). Cue: "knee over the toes". Drills: lateral band walks, Bulgarian split squats, side planks.',
  },
  kneeInLanding: {
    high: 'The knee falls in at the landing. This is linked to knee (ACL) injuries. Fix this before all else, on two legs first and then on one leg. Cue: "land soft, knee over the toes". Drills: jump-and-stick, snap downs, lateral band walks, one-leg hop-and-hold.',
  },
  hipDrop: {
    high: 'The hip of the free leg drops: the side of the standing hip does not hold it up. Cue: "keep the belt level". Drills: side planks, lateral band walks, one-leg kettlebell deadlifts, power step-ups.',
  },
  lean: {
    high: 'The body leans to the side at the landing, often to help a weak hip. Cue: "chest over the foot, stay tall". Drills: side planks, lateral band walks, one-leg hop-and-hold, side jump-and-hold.',
  },
  holdSeconds: {
    low: 'The athlete does not stay still after the landing. Land still on two legs first, then on one leg with small hops. Cue: "land and freeze". Drills: one-leg hop-and-hold, jump-and-stick, snap downs, one-leg kettlebell deadlifts, side jump-and-hold.',
  },
};
const LOW_IS_WORSE = ["heightCm", "holdSeconds"];

// Rough: with the hands on the hips, a jump on one leg is about half as high as on two legs with the arms free, or less.
const OF_JUMP = 0.45;

// The targets for a profile: rough ones, or the profile's own (oneLegTargets). Studies give no limits that all agree on.
export function oneLegTargets(profile = {}, when = new Date()) {
  const { lo, hi } = jumpTargets({ ...profile, jumpTargets: {} }, when).heightCm;
  return withOwn(
    {
      heightCm: { lo: Math.round(OF_JUMP * lo), hi: Math.round(OF_JUMP * hi), noMax: true },
      diffPct: { lo: 0, hi: 10, noMin: true }, // 10 to 12 % is common in soccer players
      kneeInDip: { lo: -5, hi: 3, noMin: true },
      kneeInLanding: { lo: -5, hi: LIMITS.kneeInLanding, noMin: true },
      hipDrop: { lo: -5, hi: LIMITS.hipDrop, noMin: true },
      lean: { lo: 0, hi: LIMITS.lean, noMin: true },
      holdSeconds: { lo: 1.5, hi: HOLD_SECS, noMax: true },
    },
    profile.oneLegTargets,
  );
}

// The leg with the worse number, or null when only one leg has it.
export function worseLeg(r, key) {
  const [l, right] = [r.left?.[key], r.right?.[key]];
  if (key === "diffPct") return r.weaker;
  if (l == null || right == null) return l == null ? (right == null ? null : "right") : "left";
  return (LOW_IS_WORSE.includes(key) ? l < right : l > right) ? "left" : "right";
}

// The scores, as in jump.js. side (optional): of one leg only; without it, each number is of the worse leg.
// The difference counts for the weaker leg only.
export function oneLegRatings(r, targets, side) {
  const value = (key) => {
    const s = worseLeg(r, key);
    if (key === "diffPct") return !side || side === s ? r.diffPct : null;
    return r[side ?? s]?.[key];
  };
  const values = Object.fromEntries(Object.keys(ONE_LEG_TARGETS).map((key) => [key, value(key)]));
  const rated = ratings(values, ONE_LEG_TARGETS, targets, ONE_LEG_CATEGORIES);
  if (!side)
    for (const key of Object.keys(ONE_LEG_TARGETS))
      if (key !== "diffPct") rated.metrics[key].sides = { left: r.left?.[key], right: r.right?.[key] };
  return rated;
}
