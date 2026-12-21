// The jump test (countermovement jump), from a video taken in front of the athlete, with a still camera.
// The jump height comes from the time in the air, as on a jump mat: height = g × time² / 8.
// frames: [{ t, p }] as in sprint.js. One video can hold a few jumps: the best one counts.
// The scale (px a metre) comes from gravity: in the air the hips fall at g, so no cones and no height are needed.
import { score, smooth } from "./sprint.js";

const G = 9.81; // m/s²
const UP = 0.05; // the lowest foot point this far above the ground, as a part of the leg = in the air
const FLIGHT = [0.1, 1.2]; // s, real time: shorter is a hop or pose jitter, longer is not a jump
const FOOT = [29, 30, 31, 32]; // heels and toes
const DIP_SECS = 1.5; // the dip starts at most this long before the take-off
const STILL = 0.015; // m: hips less than this below standing = not moving yet
const LANDING_SECS = 0.4; // the knees are checked for this long after the landing
const LEGS = { left: [23, 25, 27], right: [24, 26, 28] }; // hip, knee, ankle

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

// { heightCm, flight, at, ...numbers of the best jump, spreadCm, powerW, jumps: [{ heightCm, flight, at, ... }] }:
// the best jump, and all of them in video order. at: video time of the take-off. null when no jump is found.
// Numbers of a jump, null when the hips give no scale: depthCm (the dip), takeOffSeconds (from the start of the dip
// to the take-off), downSeconds, upSeconds, rsiMod (height in m / takeOffSeconds), takeOffCm (hips above standing
// at the take-off), landingDropCm (hips lower at the landing than at the take-off: bent legs), kneesIn
// ({ dip, landing } of { left, right }: the most cm the knee comes inside the ankle, towards the middle).
// weightKg (optional) gives powerW: the peak power from the Sayers equation.
export function analyseJump(raw, { slowMo = 1, weightKg } = {}) {
  if (raw.length < 10) return null;
  const n = raw.length;
  const t = raw.map((f) => f.t);
  const legPx = median(raw.map(({ p }) => (dist(p[23], p[27]) + dist(p[24], p[28])) / 2));
  if (!legPx) return null;
  const low = raw.map(({ p }) => Math.max(...FOOT.map((i) => p[i].y))); // y grows down the picture
  const ground = median(low); // the feet are on the ground for most of the video
  const h = low.map((y) => ground - y); // px above the ground
  const fps = (n - 1) / (t[n - 1] - t[0]);
  const frames = smooth(raw, Math.max(1, Math.round(fps / 60)));
  const hip = frames.map(({ p }) => (p[23].y + p[24].y) / 2);
  const stand = median(hip.filter((_, i) => h[i] <= UP * legPx));

  // The feet leave and touch the ground where the curve through all the frames in the air meets the ground.
  // A curve, because the feet rise and fall under gravity; all the frames, so pose jitter evens out.
  const jumps = [];
  for (let b = 1; b < n; b++) {
    if (h[b] <= UP * legPx || h[b - 1] > UP * legPx) continue;
    let e = b;
    while (e + 1 < n && h[e + 1] > UP * legPx) e++;
    if (e === n - 1 || e - b < 3) continue; // the video ends in the air, or a few frames of jitter
    const times = roots(t.slice(b, e + 1), h.slice(b, e + 1));
    const air = [b, e];
    b = e;
    if (!times) continue;
    const [off, on] = times;
    const flight = (on - off) / slowMo;
    if (flight < FLIGHT[0] || flight > FLIGHT[1]) continue;
    const heightCm = (100 * G * flight ** 2) / 8;
    jumps.push({ heightCm, flight, at: off, ...details(air, off, on, heightCm) });
  }
  if (!jumps.length) return null;
  const best = jumps.reduce((a, b) => (b.heightCm > a.heightCm ? b : a));
  const heights = jumps.map((j) => j.heightCm);
  return {
    ...best,
    spreadCm: jumps.length > 1 ? Math.max(...heights) - Math.min(...heights) : null,
    powerW: weightKg ? 60.7 * best.heightCm + 45.3 * weightKg - 2055 : null,
    jumps,
  };

  function details([b, e], off, on, heightCm) {
    const hipFit = fit(t.slice(b, e + 1), hip.slice(b, e + 1));
    const px = (2 * hipFit.a * slowMo ** 2) / G; // y = a·t² + …, so y'' = 2a = g × px a metre (in video time)
    if (!(px > 0)) return {};
    const cm = (dy) => (100 * dy) / px;
    let bottom = b - 1;
    for (let i = b - 1; i >= 0 && t[i] >= off - DIP_SECS * slowMo; i--) if (hip[i] > hip[bottom]) bottom = i;
    let start = bottom;
    while (start > 0 && hip[start - 1] - stand > STILL * px) start--;
    const takeOffSeconds = (off - t[start]) / slowMo;
    const landed = frames.filter((f) => f.t >= on && f.t <= on + LANDING_SECS * slowMo);
    return {
      depthCm: cm(hip[bottom] - stand),
      takeOffSeconds,
      downSeconds: (t[bottom] - t[start]) / slowMo,
      upSeconds: (off - t[bottom]) / slowMo,
      rsiMod: heightCm / 100 / takeOffSeconds,
      takeOffCm: cm(stand - hipFit.at(off)),
      landingDropCm: cm(hipFit.at(on) - hipFit.at(off)),
      kneesIn: { dip: kneesIn(frames.slice(start, b), cm), landing: kneesIn(landed, cm) },
    };
  }
}

// { left, right }: the most cm each knee comes inside its ankle, towards the middle of the hips, in these frames.
// From the front, a bent knee points at the camera, so only the side-to-side place of the knee is used.
function kneesIn(frames, cm) {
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

// The best-fit curve y = a·x² + b·x + c through the points (least squares). at(x): the curve's y at x.
function fit(ts, ys) {
  const mid = ts.reduce((s, x) => s + x, 0) / ts.length; // x from the middle keeps the sums small
  const xs = ts.map((x) => x - mid);
  const sum = (f) => xs.reduce((s, x, i) => s + f(x, ys[i]), 0);
  const [s0, s1, s2, s3, s4] = [0, 1, 2, 3, 4].map((k) => sum((x) => x ** k));
  const [r0, r1, r2] = [0, 1, 2].map((k) => sum((x, y) => y * x ** k));
  // Solve [s4 s3 s2; s3 s2 s1; s2 s1 s0] [a b c] = [r2 r1 r0] with Cramer's rule.
  const det = (m) =>
    m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
  const d = det([s4, s3, s2, s3, s2, s1, s2, s1, s0]);
  const a = det([r2, s3, s2, r1, s2, s1, r0, s1, s0]) / d;
  const b = det([s4, r2, s2, s3, r1, s1, s2, r0, s0]) / d;
  const c = det([s4, s3, r2, s3, s2, r1, s2, s1, r0]) / d;
  return { a, b, c, mid, at: (x) => a * (x - mid) ** 2 + b * (x - mid) + c };
}

// The two times where the best-fit curve through the points is 0, earliest first.
// null when the curve does not come down on both sides.
function roots(ts, ys) {
  const { a, b, c, mid } = fit(ts, ys);
  const disc = b * b - 4 * a * c;
  if (!(a < 0 && disc > 0)) return null;
  const w = Math.sqrt(disc) / (2 * -a);
  const top = -b / (2 * a);
  return [mid + top - w, mid + top + w];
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
    low: 'A low jump for the age: the legs need more power. Swing the arms and push the floor away fast. Cue: "explode up". Drills: box jumps, jump squats, squats, hip thrusts.',
  },
  rsiMod: {
    low: 'The jump takes long for its height. Make the dip quicker, not deeper. Cue: "down fast, up faster". Drills: pogo jumps, snap downs, box jumps.',
  },
  takeOffSeconds: {
    low: "A very quick take-off with a small dip. That is fine if the jump is high. If not, dip a little deeper.",
    high: 'A slow take-off: a slow dip or a pause at the bottom. Cue: "quick dip, no pause". Drills: snap downs, pogo jumps.',
  },
  depthCm: {
    low: "A shallow dip gives the legs little room to push. Bend a little more, to about a quarter to half squat. Drills: jump squats.",
    high: 'A very deep dip makes the jump slow. Stop higher, at about a half squat. Cue: "quick dip". Drills: snap downs.',
  },
  kneesInDip: {
    high: 'The knee comes inside the ankle in the dip: often weak hips (glutes). Cue: "knees out over the toes". Drills: lunges, Bulgarian split squats, side planks.',
  },
  kneesInLanding: {
    high: 'The knee falls in as the athlete lands. This is linked to knee (ACL) injuries. Cue: "land soft, knees over the toes". Drills: snap downs, lunges, Bulgarian split squats.',
  },
  landingDropCm: {
    high: "The hips are much lower at the landing than at the take-off: bent legs. This makes the jump look higher than it is. Land on straight legs, then bend.",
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
// Rough: college athletes jump about 20 % higher than recreational ones. Beginner and School (or no level) = 1.
const BY_LEVEL = { Club: 1.1, Elite: 1.2 };
const YEAR = 365.25 * 24 * 3600 * 1000;

// The targets for a profile: rough ones from the age, the sex, the level and the height, or the profile's own
// (jumpTargets).
// A target is null when it needs a height that the profile does not have. when: the date for the age.
export function jumpTargets(profile = {}, when = new Date()) {
  const age = profile.dateOfBirth ? (when - new Date(profile.dateOfBirth)) / YEAR : null; // no age = an adult
  const [, bySex, [tl, th]] = BY_AGE.find(([max]) => (age ?? 99) < max + 1);
  const k = BY_LEVEL[profile.level] ?? 1;
  const [jl, jh, rl, rh] = (bySex[profile.sex] ?? bySex.any).map((v, i) =>
    i < 2 ? Math.round(k * v) : +(k * v).toFixed(2),
  );
  const h = profile.heightCm;
  const rough = {
    heightCm: { lo: jl, hi: jh },
    rsiMod: { lo: rl, hi: rh },
    takeOffSeconds: { lo: tl, hi: th },
    depthCm: h ? { lo: Math.round(0.15 * h), hi: Math.round(0.22 * h) } : null, // about a quarter to half squat
    kneesInDip: { lo: -5, hi: 3 }, // 0 or less = the knee stays over the foot
    kneesInLanding: { lo: -5, hi: 3 },
    landingDropCm: { lo: -3, hi: 3 },
  };
  return Object.fromEntries(
    Object.entries(rough).map(([key, t]) => {
      const own = profile.jumpTargets?.[key] ?? {};
      const lo = own.lo ?? t?.lo;
      const hi = own.hi ?? t?.hi;
      return [key, lo != null && hi != null && lo < hi ? { lo, hi, own: own.lo != null || own.hi != null } : null];
    }),
  );
}

// The scores of a jump, as on the top speed page: { metrics: { key: { label, unit, issue, value, lo, hi, own, score,
// sides } }, categories: [{ name, score }], overall }. targets: from jumpTargets().
export function jumpRatings(r, targets) {
  const most = (k) => (k ? Math.max(k.left ?? -Infinity, k.right ?? -Infinity) : null);
  const value = {
    ...r,
    kneesInDip: most(r.kneesIn?.dip),
    kneesInLanding: most(r.kneesIn?.landing),
  };
  const metrics = Object.fromEntries(
    Object.entries(JUMP_TARGETS).map(([key, info]) => {
      const v = Number.isFinite(value[key]) ? value[key] : null;
      const t = targets[key];
      const sides = key.startsWith("kneesIn") ? r.kneesIn?.[key === "kneesInDip" ? "dip" : "landing"] : null;
      return [key, { ...info, ...t, value: v, sides, score: t && score(v, t) }];
    }),
  );
  const mean = (xs) => {
    const v = xs.filter(Number.isFinite);
    return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null;
  };
  const categories = Object.entries(JUMP_CATEGORIES).map(([name, keys]) => ({
    name,
    score: mean(keys.map((k) => metrics[k].score)),
  }));
  return { metrics, categories, overall: mean(categories.map((c) => c.score)) };
}
