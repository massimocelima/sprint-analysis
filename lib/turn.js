// The 505 change-of-direction test, from a side-on video with a still camera.
// The athlete runs in past cone A, turns 180° at the line at cone B (5 m on), and runs back past cone A.
// frames: [{ t, p }] as in sprint.js. cones: two { x, y } in pixels, at the bottom of the cones, in either order.

export const TURN_METRES = 5;
const SMOOTH_SECS = 0.04; // s, real time, each side: calms pose jitter in the hips
const SPEED_SECS = 0.1; // s, real time, each side: about half a step, so the speed is not the bounce inside a step
const TURN_FLAT = 0.02; // m: the turn is the middle of the time the hips are this close to their furthest place
const TURN_NEAR = [3, 6]; // m past cone A: the hips turn outside this = the cones are not 5 m apart, or not the turn line

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { seconds, inSeconds, outSeconds, entrySpeed, hipDropCm, turnAtM, fits }, or null when the hips do not pass cone A
// on the way in and on the way out.
export function analyseTurn(raw, { slowMo = 1, cones }) {
  if (raw.length < 10 || cones?.length !== 2) return null;
  const n = raw.length;
  const t = raw.map((f) => f.t);
  const real = (videoSecs) => videoSecs / slowMo;
  const gaps = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
  const frameSecs = real(gaps[Math.floor(gaps.length / 2)]);
  const near = (secs) => Math.max(1, Math.round(secs / frameSecs)); // frames each side
  const k = near(SMOOTH_SECS);
  const seen = raw.map(({ p }) => mid(p[23], p[24]));
  const hip = seen.map((_, i) => {
    const list = seen.slice(Math.max(0, i - k), i + k + 1);
    return { x: avg(list.map((h) => h.x)), y: avg(list.map((h) => h.y)) };
  });

  // Cone A is on the side the athlete comes from.
  let [a, b] = cones;
  const pxPerM = Math.abs(b.x - a.x) / TURN_METRES;
  if (!pxPerM) return null;
  if (Math.abs(hip[0].x - b.x) < Math.abs(hip[0].x - a.x)) [a, b] = [b, a];
  const dir = Math.sign(b.x - a.x);
  const s = hip.map((h) => (dir * (h.x - a.x)) / pxPerM); // m past cone A
  // Hip height over the ground: the line through the bottoms of the two cones.
  const height = (i) => (a.y + ((b.y - a.y) * (hip[i].x - a.x)) / (b.x - a.x) - hip[i].y) / pxPerM;

  const far = Math.max(...s);
  const turnFrames = s.map((x, i) => (x >= far - TURN_FLAT ? i : -1)).filter((i) => i >= 0);
  const turnAt = turnFrames[Math.floor(turnFrames.length / 2)];
  const turnTime = avg(turnFrames.map((i) => t[i]));
  // Video time the hips cross cone A between frames i - 1 and i.
  const cross = (i) => t[i - 1] + (-s[i - 1] / (s[i] - s[i - 1])) * (t[i] - t[i - 1]);
  let inAt = null;
  for (let i = turnAt; i > 0 && inAt == null; i--) if (s[i - 1] < 0 && s[i] >= 0) inAt = i;
  let outAt = null;
  for (let i = turnAt + 1; i < n && outAt == null; i++) if (s[i - 1] > 0 && s[i] <= 0) outAt = i;
  if (inAt == null || outAt == null) return null;

  const w = near(SPEED_SECS);
  const [from, to] = [Math.max(0, inAt - w), Math.min(n - 1, inAt + w)];
  const lowest = Math.min(...Array.from({ length: outAt - inAt }, (_, j) => height(inAt + j)));
  const [inT, outT] = [cross(inAt), cross(outAt)];
  return {
    seconds: real(outT - inT),
    inSeconds: real(turnTime - inT), // cone A to the turn: braking
    outSeconds: real(outT - turnTime), // the turn back to cone A: speeding up again
    entrySpeed: (s[to] - s[from]) / real(t[to] - t[from]), // m/s at cone A on the way in
    hipDropCm: 100 * (height(inAt) - lowest), // how much lower the hips get in the turn than at cone A
    turnAtM: far, // where the hips turn, in m past cone A
    fits: far >= TURN_NEAR[0] && far <= TURN_NEAR[1],
    runsLeft: dir === -1,
  };
}
