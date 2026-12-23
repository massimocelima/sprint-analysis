import { SIDES, unswapLegs } from "./sprint.js";

// The correct position to draw on the picture of a key moment. It is the nearest one: each wrong number goes to the near end
// of its target, the body parts keep their length, and the parts that are good keep their angle.

const PARTS = ["shoulder", "hip", "knee", "ankle", "heel", "toe"];
const LINES = [
  ["shoulder", "hip"],
  ["hip", "knee"],
  ["knee", "ankle"],
  ["ankle", "heel"],
  ["heel", "toe"],
  ["toe", "ankle"],
];
const FOOT = LINES.slice(3);
// The same parts of the other leg, for the first push.
const FRONT = ["hip2", "knee2", "ankle2", "heel2", "toe2"];
const FRONT_LINES = LINES.slice(1).map((line) => line.map((name) => `${name}2`));
// The lines that a wrong number is about.
const WRONG = {
  torso: [LINES[0]],
  shin: [LINES[2]],
  footPlacement: FOOT,
  hipExt: [LINES[1]],
  kneeExt: [LINES[2]],
  ankleExt: FOOT,
  kneeDrive: [LINES[1]],
  toesUp: FOOT,
  pushAngle: [LINES[1], LINES[2]],
  thighSplit: [FRONT_LINES[0]],
};

// The square of the video around the athlete that a picture shows, in video px. p: the points of one frame.
export function cropOf(p) {
  const body = Object.values(SIDES).flatMap((s) => Object.values(s).map((j) => p[j]));
  const [xs, ys] = [body.map((q) => q.x), body.map((q) => q.y)];
  const size = 1.3 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return { x: (Math.min(...xs) + Math.max(...xs) - size) / 2, y: (Math.min(...ys) + Math.max(...ys) - size) / 2, size };
}

// Where the body is in each picture, to save with a recording: { [key]: { points, cm, runsLeft } }. points: the trunk, the
// leg of the step and the other leg (hip2 and so on), { [part]: { x, y } } from 0 to 1 over the picture. cm: how wide the picture is.
// frames, result: what analyse() got and gave. moments: from keyMoments().
export function posesOf(frames, { pxPerM, runsLeft }, moments) {
  const fixed = unswapLegs(frames); // as analyse() does: the pose model can swap left and right
  return Object.fromEntries(
    moments.map(({ key, time, side }) => {
      const { p } = fixed[frames.findIndex((f) => f.t >= time)];
      const { x, y, size } = cropOf(p);
      const place = (q) => ({ x: +((q.x - x) / size).toFixed(4), y: +((q.y - y) / size).toFixed(4) });
      const other = SIDES[side === "left" ? "right" : "left"];
      const points = Object.fromEntries([
        ...PARTS.map((part) => [part, place(p[SIDES[side][part]])]),
        ...FRONT.map((part) => [part, place(p[other[part.slice(0, -1)]])]),
      ]);
      return [key, { points, cm: Math.round((100 * size) / pxPerM), runsLeft }];
    }),
  );
}

// { wrong, correct }: the lines to draw on the picture, each [{ x, y }, { x, y }] from 0 to 1. null when all is good.
// pose: from posesOf(). moment: from keyMoments(), with off: { [number]: how much must be added to it }.
export function correctPose({ points, cm, runsLeft }, { key, off }) {
  const keys = Object.keys(off);
  if (!keys.length) return null;
  const dir = runsLeft ? -1 : 1;
  const flip = ({ x, y }) => ({ x: dir * x, y: -y }); // to x = forward and y = up, and back
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
  // from a to b, turned: + = a part that hangs down goes forward, and a part that stands up goes back
  const turn = ({ x, y }, degrees) => {
    const r = (degrees * Math.PI) / 180;
    return { x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r) };
  };
  const minus = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
  const part = (a, b, degrees = 0) => turn(minus(q[b], q[a]), degrees);
  const q = Object.fromEntries(Object.entries(points).map(([name, p]) => [name, flip(p)]));
  const by = (name) => off[name] ?? 0;
  const c = { ...q };
  if (key === "touchdown") {
    // Touchdown: the foot goes to its place under the hips, and the hips go up or down so that the leg fits.
    const step = { x: by("footPlacement") / cm, y: 0 };
    for (const name of ["ankle", "heel", "toe"]) c[name] = add(q[name], step);
    c.knee = add(c.ankle, part("ankle", "knee", -by("shin")));
    const thigh = part("knee", "hip");
    const ahead = q.hip.x - c.knee.x;
    c.hip = { x: q.hip.x, y: c.knee.y + Math.sqrt(Math.max(0, thigh.x ** 2 + thigh.y ** 2 - ahead ** 2)) };
    c.shoulder = add(c.hip, part("hip", "shoulder", -by("torso")));
  } else {
    // Toe-off, knee drive and the first push: from the hips down. A more open hip takes the whole leg back. When the trunk
    // leans more, the leg must go back more for the same hip.
    const leg = "hipExt" in off ? -by("hipExt") - by("torso") : 0;
    const shin = leg + by("kneeExt");
    const foot = shin - by("ankleExt") - by("toesUp");
    c.knee = add(q.hip, part("hip", "knee", leg + by("kneeDrive")));
    c.ankle = add(c.knee, part("knee", "ankle", shin));
    c.heel = add(c.ankle, part("ankle", "heel", foot));
    c.toe = add(c.ankle, part("ankle", "toe", foot));
    // The toe stays on the ground at the end of a push, so a longer push takes the body further.
    if (key !== "kneeDrive") {
      // The first push has its own direction, and it goes before the hip: the trunk and the direction together set the hip.
      const line = (p) => (Math.atan2(p.hip.y - p.toe.y, p.hip.x - p.toe.x) * 180) / Math.PI;
      const keepHip = key === "toeOff" || ("hipExt" in off && !("pushAngle" in off));
      const swing = keepHip ? 0 : line(q) + by("pushAngle") - line(c);
      const toe = c.toe;
      for (const name of PARTS.slice(1)) c[name] = add(q.toe, turn(minus(c[name], toe), swing));
      c.shoulder = add(c.hip, part("hip", "shoulder", -by("torso")));
      if (key === "push") {
        // the front thigh, from the pushing thigh; the rest of the front leg hangs from its knee as it was
        c.hip2 = add(c.hip, part("hip", "hip2"));
        c.knee2 = add(c.hip2, part("hip2", "knee2", "thighSplit" in off ? leg + swing + by("thighSplit") : 0));
        for (const name of FRONT.slice(2)) c[name] = add(c.knee2, part("knee2", name));
      }
    }
  }
  const moved = (name) => Math.hypot(c[name].x - q[name].x, c[name].y - q[name].y) > 0.001;
  return {
    wrong: [...new Set(keys.flatMap((k) => WRONG[k] ?? []))].map((line) => line.map((name) => points[name])),
    correct: [...LINES, ...(key === "push" ? FRONT_LINES : [])]
      .filter((line) => line.some(moved))
      .map((line) => line.map((name) => flip(c[name]))),
  };
}
