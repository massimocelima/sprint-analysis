// Sprint times over 30 m with splits, from a side-on video with a still camera, as timing gates would measure them:
// from the hips at the 0 m cone to the hips at the 5 m, 10 m and 30 m cones.
// frames: [{ t, p }] as in sprint.js. cones: { x, y } in pixels, at the bottom of the cones, in the order of SPLIT_METRES.

export const SPLIT_METRES = [0, 5, 10, 30];
const SMOOTH_SECS = 0.04; // s, real time, each side: calms pose jitter in the hips

const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { splits: [{ metres, seconds }], topSpeed }: the time from 0 m to each cone the hips pass, and the speed from 10 m to
// 30 m in m/s (null without both). null when the hips do not pass the 0 m and the 5 m cones.
export function analyseSplits(raw, { slowMo = 1, cones }) {
  if (raw.length < 10 || cones?.length !== SPLIT_METRES.length) return null;
  const t = raw.map((f) => f.t);
  const real = (videoSecs) => videoSecs / slowMo;
  const gaps = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b);
  const k = Math.max(1, Math.round(SMOOTH_SECS / real(gaps[Math.floor(gaps.length / 2)])));
  const seen = raw.map(({ p }) => (p[23].x + p[24].x) / 2);
  const hip = seen.map((_, i) => avg(seen.slice(Math.max(0, i - k), i + k + 1)));
  const dir = Math.sign(cones.at(-1).x - cones[0].x);
  if (!dir) return null;

  // Video time the hips pass the cone between frames i - 1 and i, or null.
  const ahead = (cone, i) => dir * (hip[i] - cone.x); // px past the cone
  const passTime = (cone, i) => {
    const [a, b] = [ahead(cone, i - 1), ahead(cone, i)];
    return t[i - 1] + (-a / (b - a)) * (t[i] - t[i - 1]);
  };
  const passes = (cone, i) => i > 0 && ahead(cone, i - 1) < 0 && ahead(cone, i) >= 0;
  // The first pass of each cone after the one before. For 0 m, the last pass before 5 m: the athlete can rock over it.
  const at = [];
  let from = 0;
  for (const cone of cones.slice(1)) {
    const i = t.findIndex((_, j) => j > from && passes(cone, j));
    if (i < 0) break;
    at.push(passTime(cone, i));
    from = i;
  }
  if (!at.length) return null;
  const firstFive = t.findIndex((_, j) => passes(cones[1], j));
  const go = t.findLastIndex((_, j) => j <= firstFive && passes(cones[0], j));
  if (go < 0) return null;
  const start = passTime(cones[0], go);

  const splits = at.map((time, i) => ({ metres: SPLIT_METRES[i + 1], seconds: real(time - start) }));
  const [ten, thirty] = [splits[1], splits[2]];
  return { splits, topSpeed: thirty ? (thirty.metres - ten.metres) / (thirty.seconds - ten.seconds) : null };
}
