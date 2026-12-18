// The jump test (countermovement jump), from a video taken in front of the athlete, with a still camera.
// The jump height comes from the time in the air, as on a jump mat: height = g × time² / 8.
// frames: [{ t, p }] as in sprint.js. One video can hold a few jumps: the best one counts.
// The scale (px a metre) comes from gravity: in the air the hips fall at g, so no cones and no height are needed.
import { smooth } from "./sprint.js";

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
