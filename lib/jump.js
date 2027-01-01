// The jump test (countermovement jump), from a video taken in front of the athlete, with a still camera.
// The jump height comes from the time in the air, as on a jump mat: height = g × time² / 8.
// frames: [{ t, p }] as in sprint.js. One video can hold a few jumps: the best one counts.
// The scale (px a metre) comes from gravity: in the air the hips fall at g, so no cones and no height are needed.
import { smooth } from "./sprint.js";
import { ageOf, ratings, withOwn } from "./targets.js";
import { gapsIn } from "./videoCheck.js";

export const G = 9.81; // m/s²
export const UP = 0.05; // the lowest foot point this far above the ground, as a part of the leg = in the air
export const FLIGHT = [0.1, 1.2]; // s, real time: shorter is a hop or pose jitter, longer is not a jump
export const FOOT = [29, 30, 31, 32]; // heels and toes
const LEG_M = [0.4, 1.4]; // m: a leg shorter or longer than this means that the hips did not fall, so it was no jump
const DIP_SECS = 1.5; // the dip starts at most this long before the take-off
const STILL = 0.015; // m: hips less than this below standing = not moving yet
const RISE = 0.07; // the feet go up at least this much, as a part of the leg, in a jump
// m: at the take-off and the landing the toes point down, so the toe joint is this far above its place on the floor. From
// 6 jumps in 240 fps video, timed by eye.
export const TOES_DOWN = 0.015;
// The corner in the line of the feet, where the floor ends and the air starts (see corner). s, real time, but toes in m.
// From 12 jumps in 240 fps video, timed by eye.
const CORNER = { floor: 0.1, air: 0.08, search: 0.04, frames: 5, toes: 0.01 };
const FALL_SECS = 0.25; // s: the feet are on the floor this soon after they start to fall
const NEAR_AIR = 0.1; // s: pictures that are missing this near to the time in the air make the height wrong
const LANDING_SECS = 0.4; // the knees are checked for this long after the landing
const LEGS = { left: [23, 25, 27], right: [24, 26, 28] }; // hip, knee, ankle

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

// { heightCm, flight, at, ...numbers of the best jump, spreadCm, powerW, jumps: [{ heightCm, flight, at, ... }] }:
// the best jump, and all of them in video order. at: video time of the take-off. null when no jump is found.
// Numbers of a jump: depthCm (the dip), takeOffSeconds (from the start of the dip to the take-off), downSeconds,
// upSeconds, rsiMod (height in m / takeOffSeconds), takeOffCm (hips above standing at the take-off), landingDropCm
// (hips lower at the landing than at the take-off: bent legs), kneesIn ({ dip, landing } of { left, right }: the most cm
// the knee comes inside the ankle, towards the middle), and times: the video times of the key moments (see lib/moments.js).
// weightKg (optional) gives powerW: the peak power from the Sayers equation.
// When pictures are missing (see gapsIn), a jump with a gap in the air does not count, and the numbers of a dip or a
// landing with a gap are null.
export function analyseJump(raw, { slowMo = 1, weightKg } = {}) {
  const found = findAirs(raw, slowMo);
  if (!found) return null;
  const { t, frames, hip } = found;
  const airs = found.airs.filter(Boolean);
  const gaps = gapsIn(t, slowMo);
  const missed = (from, to) => gaps.some((g) => g.from < to && g.to > from);
  const jumps = airs.flatMap((air, i) => {
    if (missed(air.off - NEAR_AIR * slowMo, air.on + NEAR_AIR * slowMo)) return [];
    const heightCm = (100 * G * air.flight ** 2) / 8;
    return [{ heightCm, flight: air.flight, at: air.off, ...details(air, airs[i - 1]?.on ?? -Infinity, heightCm) }];
  });
  if (!jumps.length) return null;
  const best = jumps.reduce((a, b) => (b.heightCm > a.heightCm ? b : a));
  const heights = jumps.map((j) => j.heightCm);
  return {
    ...best,
    spreadCm: jumps.length > 1 ? Math.max(...heights) - Math.min(...heights) : null,
    powerW: weightKg ? 60.7 * best.heightCm + 45.3 * weightKg - 2055 : null,
    jumps,
  };

  // The hips of a standing athlete between two video times: they are higher only for a moment, on the toes.
  function standing(from, to) {
    const ys = hip.filter((_, i) => t[i] > from && t[i] <= to).sort((a, b) => a - b);
    return ys[Math.floor(ys.length / 4)];
  }

  // landed: the video time of the landing before this jump
  function details({ off, on, px, floor, from }, landed, heightCm) {
    const cm = (dy) => (100 * dy) / px;
    const inAir = [t.findIndex((x) => x > off), t.findLastIndex((x) => x < on) + 1];
    const hipFit = fit(t.slice(...inAir), hip.slice(...inAir));
    let bottom = Math.max(0, inAir[0] - 1);
    for (let i = bottom; i >= 0 && t[i] >= off - DIP_SECS * slowMo && t[i] > landed; i--)
      if (hip[i] > hip[bottom]) bottom = i;
    // The height of the hips is of the time just before this jump: an athlete who lands nearer to the phone is at another
    // place in the picture.
    const still = Math.max(landed, t[bottom] - DIP_SECS * slowMo);
    const stand = standing(still, t[bottom]) ?? hip[bottom];
    let start = bottom;
    while (start > 0 && hip[start - 1] - stand > STILL * px) start--;
    const takeOffSeconds = (off - t[start]) / slowMo;
    const landing = frames.filter((f) => f.t >= on && f.t <= on + LANDING_SECS * slowMo);
    // How much lower the hips are in the picture only because the athlete lands nearer. It is less than for the floor.
    const [least, most] = [0, floor - from].sort((a, b) => a - b);
    const nearer = Math.min(Math.max(standing(on, on + DIP_SECS * slowMo) - stand || 0, least), most);
    const dip = (v) => (missed(still, off) ? null : v);
    const land = (v, secs) => (missed(on, on + secs * slowMo) ? null : v);
    return {
      times: {
        dip: dip(t[bottom]),
        takeOff: off,
        top: (off + on) / 2,
        landing: Math.min(on, t.at(-1)),
        squat: land(worstKnee(landing, cm)?.t, LANDING_SECS),
      },
      pxPerM: px, // the scale, for the lines on the pictures
      depthCm: dip(cm(hip[bottom] - stand)),
      takeOffSeconds: dip(takeOffSeconds),
      downSeconds: dip((t[bottom] - t[start]) / slowMo),
      upSeconds: dip((off - t[bottom]) / slowMo),
      rsiMod: dip(heightCm / 100 / takeOffSeconds),
      takeOffCm: dip(cm(stand - hipFit.at(off))),
      landingDropCm: dip(land(cm(hipFit.at(on) - hipFit.at(off) - nearer), DIP_SECS)), // needs the standing height too
      kneesIn: {
        dip: dip(kneesIn(frames.slice(start, inAir[0]), cm)),
        landing: land(kneesIn(landing, cm), LANDING_SECS),
      },
    };
  }
}

// The jumps in a video from the front, for this test, the hop test and the one-leg jump: { t, frames (smoothed), hip (y),
// legPx, near, airs: [{ off, on, flight, px, floor, from } | null] }. off and on: the video times of the take-off and the
// landing. floor and from: the y of the floor at the landing and at the take-off. null when there is no athlete.
export function findAirs(raw, slowMo) {
  if (raw.length < 10) return null;
  const n = raw.length;
  const t = raw.map((f) => f.t);
  const legPx = median(raw.map(({ p }) => (dist(p[23], p[27]) + dist(p[24], p[28])) / 2));
  if (!legPx) return null;
  const near = UP * legPx; // px: this close to the floor = on it
  const low = raw.map(({ p }) => Math.max(...FOOT.map((i) => p[i].y))); // y grows down the picture
  const fps = (n - 1) / (t[n - 1] - t[0]);
  const frames = smooth(raw, Math.max(1, Math.round(fps / 60)));
  const hip = frames.map(({ p }) => (p[23].y + p[24].y) / 2);

  // The jumps: one after each time on the floor. Each end of a jump has its own floor, because an athlete who moves to the
  // phone gets lower in the picture (and walks to the start place before the test).
  const airs = floors(low, RISE * legPx).map(air);
  return { t, frames, hip, legPx, near, airs };

  // The jump after frame i on the floor: { off, on } (video times), flight (s) and px (a metre). null when it is none.
  function air(i) {
    const to = across(i, 1);
    const from = to && across(to.at, -1);
    if (!from || to.end - from.end < 5) return null;
    // Only the high part of the jump: before the take-off an athlete can stand on the toes for a moment.
    let top = from.end;
    for (let k = from.end; k <= to.end; k++) if (low[k] < low[top]) top = k;
    const range = [top, top + 1];
    while (low[range[0] - 1] < (low[top] + from.floor) / 2) range[0]--;
    while (low[range[1]] < (low[top] + to.floor) / 2) range[1]++;
    const feet = fit(t.slice(...range), low.slice(...range));
    const rough = [meet(feet, from.floor, -1), meet(feet, to.floor, 1)];
    if (rough.includes(null)) return null;
    const inAir = [t.findIndex((x) => x > rough[0]), t.findLastIndex((x) => x < rough[1]) + 1];
    // y = a·t² + …, so y'' = 2a = g × px a metre (in video time)
    const px = (2 * fit(t.slice(...inAir), hip.slice(...inAir)).a * slowMo ** 2) / G;
    const up = TOES_DOWN * px;
    const off = corner(rough[0], -1, px) ?? meet(feet, from.floor - up, -1);
    const on = corner(rough[1], 1, px) ?? meet(feet, to.floor - up, 1);
    const flight = (on - off) / slowMo;
    if (!(legPx / px > LEG_M[0] && legPx / px < LEG_M[1])) return null;
    if (off == null || on == null || flight < FLIGHT[0] || flight > FLIGHT[1]) return null;
    return { off, on, flight, px, floor: to.floor, from: from.floor };
  }

  // The time of a take-off (dir -1) or a landing (dir 1) near a rough time: two straight lines that meet, one for the feet
  // on the floor and one for the feet in the air. It does not need the height of the floor, which changes when the athlete
  // stands on the toes. null when there are too few pictures.
  function corner(rough, dir, px) {
    let best = null;
    for (let s = -CORNER.search; s <= CORNER.search; s += 0.002) {
      const at = rough + s * slowMo;
      const [xs, ys] = [[], []]; // xs: s, real time: more than 0 = in the air
      for (let k = 0; k < n; k++) {
        const x = ((at - t[k]) * dir) / slowMo;
        if (x < -CORNER.floor || x > CORNER.air) continue;
        xs.push(x);
        ys.push(low[k]);
      }
      if (xs.length < CORNER.frames) return null;
      const [floor, air, y] = least(
        [xs.map((x) => Math.min(x, 0)), xs.map((x) => Math.max(x, 0)), xs.map(() => 1)],
        ys,
      );
      const miss = xs.reduce((sum, x, k) => sum + (ys[k] - y - (x < 0 ? floor : air) * x) ** 2, 0) / xs.length;
      if (air < 0 && (!best || miss < best.miss)) best = { miss, time: at + ((dir * CORNER.toes * px) / air) * slowMo };
    }
    return best && best.time;
  }

  // The floor on the other side of a jump, from frame i in direction step (1 or -1): { at, end, floor }. at: a frame on it,
  // end: the one next to the jump. null when the video ends in the air.
  function across(i, step) {
    let k = i;
    for (let top = i; low[k] <= low[top] + RISE * legPx; k += step) {
      if (!(k + step in low)) return null;
      if (low[k] < low[top]) top = k;
    }
    let at = k; // the lowest point soon after
    for (let m = k; m in low && Math.abs(t[m] - t[k]) <= FALL_SECS * slowMo; m += step) if (low[m] > low[at]) at = m;
    const on = (m) => low[m] >= low[at] - near;
    let [end, far] = [at, at];
    while (on(end - step)) end -= step;
    while (on(far + step) && Math.abs(t[far] - t[end]) <= FALL_SECS * slowMo) far += step;
    return { at, end, floor: median(low.slice(Math.min(end, far), Math.max(end, far) + 1)) };
  }
}

// The frames where the feet are lowest, between two times that they go up by at least step px.
export function floors(ys, step) {
  const found = [];
  let [hi, lo, down] = [0, 0, true]; // down: the feet are on their way down, or on the floor
  ys.forEach((y, i) => {
    if (down) {
      if (y > ys[hi]) hi = i;
      if (y < ys[hi] - step) {
        found.push(hi);
        [lo, down] = [i, false];
      }
    } else {
      if (y < ys[lo]) lo = i;
      if (y > ys[lo] + step) [hi, down] = [i, true];
    }
  });
  return found;
}

// The time where a curve from fit() is at y: the first (side -1) or the last (side 1). null when it never is.
export function meet({ a, b, c, mid }, y, side) {
  const disc = b * b - 4 * a * (c - y);
  return a > 0 && disc >= 0 ? mid + (-b + side * Math.sqrt(disc)) / (2 * a) : null;
}

// { left, right }: the most cm each knee comes inside its ankle, towards the middle of the hips, in these frames.
// From the front, a bent knee points at the camera, so only the side-to-side place of the knee is used.
export function kneesIn(frames, cm) {
  const most = (side) => {
    const [, knee, ankle] = LEGS[side];
    const ins = frames.map(({ p }) => {
      const mid = (p[23].x + p[24].x) / 2;
      return cm(Math.abs(p[ankle].x - mid) - Math.abs(p[knee].x - mid));
    });
    return ins.length ? Math.max(...ins) : null;
  };
  return { left: most("left"), right: most("right") };
}

// The frame where a knee is the most inside its ankle.
export function worstKnee(frames, cm) {
  const most = (f) => Math.max(...Object.values(kneesIn([f], cm)));
  return frames.reduce((a, f) => (most(f) > most(a) ? f : a), frames[0]);
}

// The best-fit curve y = a·x² + b·x + c through the points (least squares). at(x): the curve's y at x.
export function fit(ts, ys) {
  const mid = ts.reduce((s, x) => s + x, 0) / ts.length; // x from the middle keeps the sums small
  const xs = ts.map((x) => x - mid);
  const [a, b, c] = least([xs.map((x) => x * x), xs, xs.map(() => 1)], ys);
  return { a, b, c, mid, at: (x) => a * (x - mid) ** 2 + b * (x - mid) + c };
}

// How much of each of 3 columns makes the sum nearest to ys (least squares), with Cramer's rule.
function least(cols, ys) {
  const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);
  const det = (m) =>
    m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
  const all = cols.flatMap((p) => cols.map((q) => dot(p, q)));
  const right = cols.map((p) => dot(p, ys));
  return cols.map((_, k) => det(all.map((v, i) => (i % 3 === k ? right[Math.floor(i / 3)] : v))) / det(all));
}

// The jump numbers that have a target. A target is { lo, hi }: 100 points inside, less outside (score in sprint.js).
export const JUMP_TARGETS = {
  heightCm: { label: "Jump height", unit: "cm", issue: "A low jump: little power" },
  rsiMod: { label: "RSI-modified", unit: "", issue: "A slow or weak take-off" },
  takeOffSeconds: { label: "Time to take-off", unit: "s", issue: "A slow dip, or a pause at the bottom" },
  depthCm: { label: "Dip depth", unit: "cm", issue: "A dip too shallow or too deep" },
  kneesInDip: { label: "Knee in, dip", unit: "cm", issue: "The knee falls inside the ankle" },
  kneesInLanding: { label: "Knee in, landing", unit: "cm", issue: "The knee falls in as the athlete lands" },
  landingDropCm: { label: "Landing drop", unit: "cm", issue: "Bent legs at the landing" },
};
export const JUMP_CATEGORIES = {
  Output: ["heightCm", "rsiMod"],
  "The dip": ["depthCm", "takeOffSeconds"],
  "Knees and landing": ["kneesInDip", "kneesInLanding", "landingDropCm"],
};
export const JUMP_FIXES = {
  heightCm: {
    low: 'A low jump for the age: the legs need more power. Swing the arms and push the floor away fast. Cue: "explode up". Drills: box jumps, jump squats, squats, kettlebell swings, hip thrusts.',
  },
  rsiMod: {
    low: 'The jump takes long for its height. Make the dip quicker, not deeper. Cue: "down fast, up faster". Drills: jump squats, snap downs, box jumps.',
  },
  takeOffSeconds: {
    low: "A very quick take-off with a small dip. That is fine if the jump is high. If not, dip a little deeper. Drills: jump squats.",
    high: 'A slow take-off: a slow dip or a pause at the bottom. Cue: "quick dip, no pause". Drills: jump squats, snap downs.',
  },
  depthCm: {
    low: "A shallow dip gives the legs little room to push. Bend a little more, to about a quarter to half squat. Drills: jump squats.",
    high: 'A very deep dip makes the jump slow. Stop higher, at about a half squat. Cue: "quick dip". Drills: snap downs.',
  },
  kneesInDip: {
    high: 'The knee comes inside the ankle in the dip: often weak hips (glutes). Cue: "knees out over the toes". Drills: lateral band walks, Bulgarian split squats, side planks.',
  },
  kneesInLanding: {
    high: 'The knee falls in as the athlete lands. This is linked to knee (ACL) injuries. Cue: "land soft, knees over the toes". Drills: jump-and-stick, snap downs, lateral band walks.',
  },
  landingDropCm: {
    high: "The hips are much lower at the landing than at the take-off: bent legs. This makes the jump look higher than it is. Land on straight legs, then bend. Drills: pogo jumps, ankle hops.",
  },
};

// Rough ranges from countermovement jump data with the arms free. Tune with your coach.
// Up to this age: [jump height cm lo, hi, RSI-modified lo, hi] for Male, Female and no sex given (both together),
// then the time to take-off in s [lo, hi].
const BY_AGE = [
  [11, { Male: [22, 35, 0.25, 0.6], Female: [20, 33, 0.22, 0.55], any: [20, 35, 0.25, 0.6] }, [0.65, 0.95]],
  [13, { Male: [26, 42, 0.28, 0.65], Female: [24, 38, 0.25, 0.6], any: [25, 40, 0.28, 0.65] }, [0.65, 0.95]],
  [15, { Male: [32, 50, 0.33, 0.72], Female: [26, 42, 0.27, 0.6], any: [30, 48, 0.32, 0.7] }, [0.6, 0.9]],
  [17, { Male: [36, 56, 0.37, 0.77], Female: [28, 45, 0.28, 0.62], any: [34, 55, 0.36, 0.75] }, [0.6, 0.85]],
  [Infinity, { Male: [40, 60, 0.4, 0.8], Female: [28, 45, 0.3, 0.65], any: [38, 60, 0.4, 0.8] }, [0.6, 0.85]],
];
// Trained athletes jump higher: the jump height and RSI-modified targets times this, for the profile's level.
// Rough: college athletes jump about 20 % higher than recreational ones. Beginner (or no level) = 1.
const BY_LEVEL = { Representative: 1.1, Elite: 1.2 };

// The targets for a profile: rough ones from the age, the sex, the level and the height, or the profile's own
// (jumpTargets). A target is null when it needs a height that the profile does not have. when: the date for the age.
export function jumpTargets(profile = {}, when = new Date()) {
  const [, bySex, [tl, th]] = BY_AGE.find(([max]) => (ageOf(profile, when) ?? 99) < max + 1); // no age = an adult
  const k = BY_LEVEL[profile.level] ?? 1;
  const [jl, jh, rl, rh] = (bySex[profile.sex] ?? bySex.any).map((v, i) =>
    i < 2 ? Math.round(k * v) : +(k * v).toFixed(2),
  );
  const h = profile.heightCm;
  return withOwn(
    {
      heightCm: { lo: jl, hi: jh, noMax: true }, // more is always better: see score in sprint.js
      rsiMod: { lo: rl, hi: rh, noMax: true },
      takeOffSeconds: { lo: tl, hi: th },
      depthCm: h ? { lo: Math.round(0.15 * h), hi: Math.round(0.22 * h) } : null, // about a quarter to half squat
      kneesInDip: { lo: -5, hi: 3, noMin: true }, // 0 or less = the knee stays over the foot
      kneesInLanding: { lo: -5, hi: 3, noMin: true },
      landingDropCm: { lo: -3, hi: 3 },
    },
    profile.jumpTargets,
  );
}

// The scores of a jump, as on the top speed page (see ratings in targets.js), with sides { left, right } for the
// knees. targets: from jumpTargets().
export function jumpRatings(r, targets) {
  const most = (k) => (k ? Math.max(k.left ?? -Infinity, k.right ?? -Infinity) : null);
  const rated = ratings(
    { ...r, kneesInDip: most(r.kneesIn?.dip), kneesInLanding: most(r.kneesIn?.landing) },
    JUMP_TARGETS,
    targets,
    JUMP_CATEGORIES,
  );
  rated.metrics.kneesInDip.sides = r.kneesIn?.dip;
  rated.metrics.kneesInLanding.sides = r.kneesIn?.landing;
  return rated;
}
