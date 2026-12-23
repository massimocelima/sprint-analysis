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
// The same parts of the other side: the front leg of the first push, and the right side in a video from the front.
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

// The lines of the body from the front.
const FROM_FRONT = [
  ["shoulder", "shoulder2"],
  ["hip", "hip2"],
  ...["", "2"].flatMap((s) => LINES.slice(0, 3).map((line) => line.map((name) => name + s))),
];

// The square of the video around the athlete that a picture shows, in video px. p: the points of one frame.
export function cropOf(p) {
  const body = Object.values(SIDES).flatMap((s) => Object.values(s).map((j) => p[j]));
  const [xs, ys] = [body.map((q) => q.x), body.map((q) => q.y)];
  const size = 1.3 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return { x: (Math.min(...xs) + Math.max(...xs) - size) / 2, y: (Math.min(...ys) + Math.max(...ys) - size) / 2, size };
}

// Where the body is in each picture, to save with a recording: { [key]: { points, cm, runsLeft, level } }. points: the side of the
// step and the other side (hip2 and so on), { [part]: { x, y } } from 0 to 1 over the picture. cm: how wide the picture is.
// frames, result: what the analysis of the test got and gave. moments: from lib/moments.js. Without a side, the points are the
// left side and then the right. level: only for a one-leg jump, the tilt of the camera, from analyseOneLeg().
// undefined when the result has no scale: then there is nothing to draw.
export function posesOf(frames, { pxPerM, runsLeft, level }, moments) {
  if (!pxPerM || !moments.length) return undefined;
  // as analyse() does: from the side, the pose model can swap left and right
  const fixed = runsLeft == null ? frames : unswapLegs(frames);
  return Object.fromEntries(
    moments.map(({ key, time, side = "left" }) => {
      const { p } = fixed[frames.findIndex((f) => f.t >= time)];
      const { x, y, size } = cropOf(p);
      const place = (q) => ({ x: +((q.x - x) / size).toFixed(4), y: +((q.y - y) / size).toFixed(4) });
      const other = SIDES[side === "left" ? "right" : "left"];
      const points = Object.fromEntries([
        ...PARTS.map((part) => [part, place(p[SIDES[side][part]])]),
        ...PARTS.map((part) => [`${part}2`, place(p[other[part]])]),
      ]);
      return [key, { points, cm: Math.round((100 * size) / pxPerM), runsLeft, level }];
    }),
  );
}

// { wrong, correct }: the lines to draw on the picture, each [{ x, y }, { x, y }] from 0 to 1. null when all is good.
// pose: from posesOf(). moment: from lib/moments.js, with off: { [number]: how much must be added to it }.
export function correctPose(pose, moment) {
  const { points, cm, runsLeft } = pose;
  const { key, off } = moment;
  const keys = Object.keys(off);
  if (!keys.length) return null;
  if (runsLeft == null) return pose.level ? correctOneLeg(pose, moment) : correctJump(pose, moment); // from the front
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

// The same for a jump, a drop jump and a hop, from the front: the hips at the right height, and each knee over its foot.
// y points down.
function correctJump({ points: p, cm }, { key, off, aim }) {
  if (key === "top") {
    // a line under the feet, and one where the feet must be
    const feet = ["heel", "toe", "heel2", "toe2"].map((name) => p[name]);
    const [xs, y] = [feet.map((q) => q.x), Math.max(...feet.map((q) => q.y))];
    const bar = (dy) => [
      { x: Math.min(...xs) - 0.05, y: y + dy },
      { x: Math.max(...xs) + 0.05, y: y + dy },
    ];
    return { wrong: [bar(0)], correct: [bar(-off.heightCm / cm)] };
  }
  const c = structuredClone(p);
  const wrong = [];
  const lower = (off.depthCm ?? off.landingDropCm ?? 0) / cm; // how far the hips must go down
  if (lower) wrong.push(["hip", "hip2"]);
  const mid = (p.hip.x + p.hip2.x) / 2;
  const most = aim.kneesInDip ?? aim.kneesInLanding ?? aim.kneesIn;
  for (const s of ["", "2"]) {
    const [shoulder, hip, knee, ankle] = PARTS.slice(0, 4).map((name) => name + s);
    c[shoulder].y += lower;
    c[hip].y += lower;
    // from the front a bent leg only looks shorter, so the knee keeps its place between the ankle and the hip
    c[knee].y = p[ankle].y + ((p[knee].y - p[ankle].y) * (p[ankle].y - c[hip].y)) / (p[ankle].y - p[hip].y);
    // The number is the worst of a short time, so in this picture the knee can still be good. See kneesIn() in jump.js.
    const inside = Math.abs(p[ankle].x - mid) - Math.abs(p[knee].x - mid) - most / cm;
    if (inside > 0) {
      c[knee].x += Math.sign(p[ankle].x - mid) * inside;
      wrong.push([hip, knee], [knee, ankle]);
    }
  }
  return frontLines(p, c, wrong);
}

// The same for the landing and the dip of a one-leg jump: the knee in line with the hip and the foot, the hips level, and the
// body over them. The points are the standing side and then the free side. As the jump, it looks only at this picture.
function correctOneLeg({ points: p, cm, level }, { aim }) {
  const c = structuredClone(p);
  const wrong = [];
  const tan = (degrees) => Math.tan((degrees * Math.PI) / 180);
  const deg = (r) => (r * 180) / Math.PI;
  const inward = Math.sign(p.hip2.x - p.hip.x); // to the free leg
  const most = aim.kneeInDip ?? aim.kneeInLanding;
  const part = (p.knee.y - p.hip.y) / (p.ankle.y - p.hip.y);
  const inside = (p.knee.x - p.hip.x - part * (p.ankle.x - p.hip.x)) * inward - most / cm;
  if (inside > 0) {
    c.knee.x -= inward * inside;
    wrong.push(["hip", "knee"], ["knee", "ankle"]);
  }
  // In the picture the athlete's left is on the right, so a tilt of the camera counts the other way for the right leg.
  const width = Math.abs(p.hip2.x - p.hip.x);
  const camera = -inward * level.tilt;
  const up = p.hip2.y - p.hip.y - width * tan(aim.hipDrop + camera); // how far the free hip must go up
  if (up > 0) {
    for (const name of FRONT) c[name].y -= up;
    for (const name of ["shoulder", "shoulder2"]) c[name].y -= up / 2;
    wrong.push(["hip", "hip2"]);
  }
  const mid = (a, b, axis) => (p[a][axis] + p[b][axis]) / 2;
  const tall = mid("hip", "hip2", "y") - mid("shoulder", "shoulder2", "y");
  const lean = deg(Math.atan2(mid("shoulder", "shoulder2", "x") - mid("hip", "hip2", "x"), tall)) - level.side;
  if (Math.abs(lean) > aim.lean) {
    const to = tall * (tan(Math.sign(lean) * aim.lean + level.side) - tan(lean + level.side));
    for (const name of ["shoulder", "shoulder2"]) c[name].x += to;
    wrong.push(["shoulder", "hip"], ["shoulder2", "hip2"]);
  }
  return frontLines(p, c, wrong);
}

function frontLines(p, c, wrong) {
  if (!wrong.length) return null;
  const moved = (name) => Math.hypot(c[name].x - p[name].x, c[name].y - p[name].y) > 0.001;
  return {
    wrong: wrong.map((line) => line.map((name) => p[name])),
    correct: FROM_FRONT.filter((line) => line.some(moved)).map((line) => line.map((name) => c[name])),
  };
}
