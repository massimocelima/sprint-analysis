// The flying 10 m: top speed, from a side-on video with a still camera.
// The athlete runs in at full speed and keeps going past cone A and cone B, 10 m apart.
// frames: [{ t, p }] as in sprint.js. cones: two { x, y } in pixels, at the bottom of the cones, in either order.

export const FLYING_METRES = 10;
const SMOOTH_SECS = 0.04; // s, real time, each side: calms pose jitter in the hips
const SPEEDING_UP = 0.05; // the last 5 m this much faster than the first 5 m = not yet at top speed
const SPEEDS = [4, 12.5]; // m/s: outside this, the cones are not 10 m apart (the world record is about 12.4)

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { seconds, speed, firstHalf, secondHalf, speedingUp, fits }, or null when the hips do not pass both cones.
export function analyseFlying(raw, { slowMo = 1, cones }) {
  if (raw.length < 10 || cones?.length !== 2) return null;
  const t = raw.map((f) => f.t);
  const real = (videoSecs) => videoSecs / slowMo;
  const gaps = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
  const k = Math.max(1, Math.round(SMOOTH_SECS / real(gaps[Math.floor(gaps.length / 2)])));
  const seen = raw.map(({ p }) => mid(p[23], p[24]).x);
  const hip = seen.map((_, i) => avg(seen.slice(Math.max(0, i - k), i + k + 1)));

  // Cone A is on the side the athlete comes from.
  let [a, b] = cones;
  const pxPerM = Math.abs(b.x - a.x) / FLYING_METRES;
  if (!pxPerM) return null;
  if (Math.abs(hip[0] - b.x) < Math.abs(hip[0] - a.x)) [a, b] = [b, a];
  const dir = Math.sign(b.x - a.x);
  const s = hip.map((x) => (dir * (x - a.x)) / pxPerM); // m past cone A

  // Video time the hips pass m metres past cone A: the last pass before the hips first reach cone B.
  const end = s.findIndex((x) => x >= FLYING_METRES);
  if (end < 1) return null;
  const pass = (m) => {
    const i = s.slice(0, end + 1).findLastIndex((x, j) => j > 0 && s[j - 1] < m && x >= m);
    return i < 1 ? null : t[i - 1] + ((m - s[i - 1]) / (s[i] - s[i - 1])) * (t[i] - t[i - 1]);
  };
  const [at0, at5, at10] = [0, FLYING_METRES / 2, FLYING_METRES].map(pass);
  if (at0 == null || at5 == null) return null;

  const seconds = real(at10 - at0);
  const [firstHalf, secondHalf] = [real(at5 - at0), real(at10 - at5)];
  const speed = FLYING_METRES / seconds; // m/s
  return {
    seconds,
    speed,
    firstHalf,
    secondHalf,
    speedingUp: secondHalf < (1 - SPEEDING_UP) * firstHalf,
    fits: speed >= SPEEDS[0] && speed <= SPEEDS[1],
  };
}
