// The jump test (countermovement jump), from a side-on video with a still camera.
// The jump height comes from the time in the air, as on a jump mat: height = g × time² / 8.
// frames: [{ t, p }] as in sprint.js. One video can hold a few jumps: the best one counts.

const G = 9.81; // m/s²
const UP = 0.05; // the lowest foot point this far above the ground, as a part of the leg = in the air
const FLIGHT = [0.1, 1.2]; // s, real time: shorter is a hop or pose jitter, longer is not a jump
const FOOT = [29, 30, 31, 32]; // heels and toes

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

// { heightCm, flight, at, jumps: [{ heightCm, flight, at }] }: the best jump, and all of them in video order.
// at: video time of the take-off. null when no jump is found.
export function analyseJump(raw, { slowMo = 1 } = {}) {
  if (raw.length < 10) return null;
  const n = raw.length;
  const t = raw.map((f) => f.t);
  const legPx = median(raw.map(({ p }) => (dist(p[23], p[27]) + dist(p[24], p[28])) / 2));
  if (!legPx) return null;
  const low = raw.map(({ p }) => Math.max(...FOOT.map((i) => p[i].y))); // y grows down the picture
  const ground = median(low); // the feet are on the ground for most of the video
  const h = low.map((y) => ground - y); // px above the ground

  // The feet leave and touch the ground where the curve through all the frames in the air meets the ground.
  // A curve, because the feet rise and fall under gravity; all the frames, so pose jitter evens out.
  const jumps = [];
  for (let b = 1; b < n; b++) {
    if (h[b] <= UP * legPx || h[b - 1] > UP * legPx) continue;
    let e = b;
    while (e + 1 < n && h[e + 1] > UP * legPx) e++;
    if (e === n - 1 || e - b < 3) continue; // the video ends in the air, or a few frames of jitter
    const times = roots(t.slice(b, e + 1), h.slice(b, e + 1));
    b = e;
    if (!times) continue;
    const [off, on] = times;
    const flight = (on - off) / slowMo;
    if (flight >= FLIGHT[0] && flight <= FLIGHT[1]) jumps.push({ heightCm: (100 * G * flight ** 2) / 8, flight, at: off });
  }
  if (!jumps.length) return null;
  return { ...jumps.reduce((a, b) => (b.heightCm > a.heightCm ? b : a)), jumps };
}

// The two times where the best-fit curve y = a·x² + b·x + c through the points is 0, earliest first.
// null when the curve does not come down on both sides.
function roots(ts, ys) {
  const mid = ts.reduce((s, x) => s + x, 0) / ts.length; // x from the middle keeps the sums small
  const xs = ts.map((x) => x - mid);
  const sum = (f) => xs.reduce((s, x, i) => s + f(x, ys[i]), 0);
  const [s0, s1, s2, s3, s4] = [0, 1, 2, 3, 4].map((k) => sum((x) => x ** k));
  const [r0, r1, r2] = [0, 1, 2].map((k) => sum((x, y) => y * x ** k));
  // Least squares: solve [s4 s3 s2; s3 s2 s1; s2 s1 s0] [a b c] = [r2 r1 r0] with Cramer's rule.
  const det = (m) =>
    m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
  const d = det([s4, s3, s2, s3, s2, s1, s2, s1, s0]);
  const a = det([r2, s3, s2, r1, s2, s1, r0, s1, s0]) / d;
  const b = det([s4, r2, s2, s3, r1, s1, s2, r0, s0]) / d;
  const c = det([s4, s3, r2, s3, s2, r1, s2, s1, r0]) / d;
  const disc = b * b - 4 * a * c;
  if (!(a < 0 && disc > 0)) return null;
  const w = Math.sqrt(disc) / (2 * -a);
  const top = -b / (2 * a);
  return [mid + top - w, mid + top + w];
}
