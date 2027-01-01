// Sprint acceleration analysis for a side-on video from a still camera.
// frames: [{ t, p }] sorted by video time t (seconds).
// p: the 33 MediaPipe pose landmarks in pixels { x, y, v }; y points down.
// v (optional): how well the model sees the point, 0 to 1. Low = hidden, so its place is a guess.

const deg = (r) => (r * 180) / Math.PI;
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const span = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const avg = (xs) => {
  const v = xs.filter(Number.isFinite);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const range = (xs) => Math.max(...xs) - Math.min(...xs);
// Least-squares slope of y over x; null with fewer than 3 points.
const slope = (pts) => {
  if (pts.length < 3) return null;
  const mx = avg(pts.map((q) => q.x));
  const my = avg(pts.map((q) => q.y));
  const num = pts.reduce((a, q) => a + (q.x - mx) * (q.y - my), 0);
  const den = pts.reduce((a, q) => a + (q.x - mx) ** 2, 0);
  return den ? num / den : null;
};
const pick = (idxs, fn, better) =>
  idxs.reduce((best, i) => (best == null || better(fn(i), fn(best)) ? i : best), null);

// Angle at joint b, between a-b-c. 180 = straight.
export function jointAngle(a, b, c) {
  const d = Math.abs(deg(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x)));
  return d > 180 ? 360 - d : d;
}

// Angle of the line from -> to, away from vertical. Positive = tipped the way the athlete runs.
// up: measure from straight up (torso, shin); otherwise from straight down (thigh, upper arm).
const tilt = (from, to, dir, up = true) =>
  deg(Math.atan2(dir * (to.x - from.x), up ? from.y - to.y : to.y - from.y));

export const SIDES = {
  left: { shoulder: 11, elbow: 13, wrist: 15, hip: 23, knee: 25, ankle: 27, heel: 29, toe: 31 },
  right: { shoulder: 12, elbow: 14, wrist: 16, hip: 24, knee: 26, ankle: 28, heel: 30, toe: 32 },
};
const OTHER = { left: "right", right: "left" };

// Tuning knobs
const PLANTED_SPEED = 1.5; // m/s, real time: a toe slower than this (up/down, and forward vs the hips) may be on the ground
const PARKED_SPEED = 1.5; // m/s, real time: the foot lands and leaves when the toe passes this speed over the ground.
// Checked by eye against a 240 fps video, and against made-up runners at 30 to 240 fps
const WINDOW_SECS = 1 / 80; // s, real time, each side: smoothing and foot speed use this much (at least 1 frame). In slow motion
// the body moves less between two frames than the pose model jitters, so one frame is not enough
const MAX_DROPOUT = 0.1; // s, real time: a shorter gap between two contacts of one foot is a tracking glitch, not a step
const MIN_CONTACT = 0.04; // s, real time: a shorter contact is jitter
const MIN_CUT_OFF = 0.1; // s, real time: a contact the clip ends in shows the camera's speed only if at least this much was seen
const STILL_CAMERA = 1.5; // m/s: a camera that follows the athlete pans faster than this. Slower = still: the toe point creeps as the heel lifts
const SIDE_ON_MAX = 0.35; // shoulder width / torso length above this = camera not side-on
const SET_TORSO = 85; // torso tilt (°) flatter than this = still in the blocks
const SWAP_COST = 0.01; // leg lengths a frame: how much to trust the pose model's left and right over smoother feet
const ANALYSE_METRES = 10; // only steps in the first 10 m, and the distance between the two cones
const CONE_HEIGHTS = [80, 260]; // cm: cones that make the athlete shorter or taller than this are marked wrong
const DRIVE_STEPS = 4; // torso and shin use only the first 4 measured steps: their targets are for steps 1–4
const SEEN = 0.5; // a point with v below this is hidden
const MIN_SIDE_STEPS = 3; // symmetry needs this many measured steps on each leg: one step alone can be 10% off
const LEG_TO_HEIGHT = 0.491; // thigh + shank ≈ 49% of standing height (Winter anthropometrics)
const MOVED = 0.3; // m: hips this far ahead of their furthest-back place = the athlete is running
const NEAR = 0.05; // m and FAR: two distances the hips go from their furthest-back place, to find when they started moving
const FAR = 0.2;
const LAUNCH_METRES = 5; // the short split for the start numbers

// Starting targets for the first 10 m of acceleration. Rough norms: tune them with your coach. The level of a profile
// changes some of them: see sprintTargets.js.
export const TARGETS = {
  torso: { label: "Torso angle (steps 1–4)", unit: "°", lo: 35, hi: 50, issue: "Popping up or over-leaning" },
  torsoRise: { label: "Torso rise", unit: "°/step", lo: 0, hi: 5, issue: "Popping upright too early" },
  head: { label: "Head position", unit: "°", lo: 60, hi: 85, issue: "Head not in line with the body" }, // hip-ear-nose angle
  // Trunk minus shin at touchdown. 0 = parallel, a straight line. + = trunk lower than the shin (bent at the hips).
  bodyLine: { label: "Body line (trunk vs shin)", unit: "°", lo: -10, hi: 10, issue: "Breaking at the waist" },
  shin: { label: "Shin angle (steps 1–4)", unit: "°", lo: 35, hi: 50, issue: "Pushing up, not back" }, // from vertical: 35–50° = 40–55° to the ground
  kneeDrive: { label: "Knee drive", unit: "°", lo: 65, hi: 95, issue: "Insufficient front-side mechanics" },
  footPlacement: { label: "Foot placement", unit: "cm", lo: -15, hi: 5, issue: "Overstriding and potential braking" },
  footStrike: { label: "Foot strike", unit: "°", lo: -35, hi: 5, issue: "Landing on the heel" }, // toe-up angle at touchdown
  toesUp: { label: "Toes up in swing", unit: "°", lo: 85, hi: 115, issue: "Toes pointing down in swing" }, // knee-ankle-toe at max knee drive
  // 180 = straight. A full push can go a little past it. Rough guess: tune with your coach.
  hipExt: { label: "Hip extension", unit: "°", lo: 160, hi: 195, noMax: true, issue: "Limited extension during propulsion" },
  // Knee and ankle at toe-off: with hip extension, the "triple extension" that finishes each push. Rough guesses: tune with your coach.
  kneeExt: { label: "Knee extension", unit: "°", lo: 150, hi: 180, noMax: true, issue: "Push ends with a bent knee" }, // hip-knee-ankle
  ankleExt: { label: "Ankle extension", unit: "°", lo: 135, hi: 170, issue: "Push ends without the ankle" }, // knee-ankle-toe; ~108° = foot at 90°
  armSwing: { label: "Arm movement", unit: "°", lo: 80, hi: 130, issue: "Short or excessive arm swing" },
  elbow: { label: "Elbow angle", unit: "°", lo: 70, hi: 110, issue: "Arms too straight or too bent" },
  contactTime: { label: "Ground contact time", unit: "ms", lo: 120, hi: 190, issue: "Prolonged ground contact" },
  stepFreq: { label: "Step frequency", unit: "steps/s", lo: 3.9, hi: 4.5, issue: "Slow first steps" }, // sprinters: about 4.1–4.2 over the first 10 steps
  stepLength: { label: "Step length", unit: "m", lo: 0.55, hi: 0.85, issue: "Excessively long or short steps" }, // × height
  verticalOsc: { label: "Vertical oscillation", unit: "cm", lo: 0, hi: 7, noMin: true, issue: "Excessive bouncing" },
  symmetry: { label: "Left/right symmetry", unit: "% diff", lo: 0, hi: 10, noMin: true, issue: "Differences between legs" },
  // Tightest knee angle in swing. Acceleration wants a low heel path, so a tight fold (heel near the bum) is a fault here.
  recovery: { label: "Leg recovery", unit: "°", lo: 55, hi: 90, issue: "Heel kicking up high behind" },
  pelvis: { label: "Pelvic position", unit: "", issue: "Excessive pelvic tilt" },
};

// What to work on when a metric is below (low) or above (high) its target. Edit freely.
export const FIXES = {
  torso: {
    low: "Popping up: the trunk is too upright in steps 1–4, often with upright shins at touchdown. Get the knee ahead of the ankle at touchdown and push back. Check the set position is not too low. Cue: \"push the ground away\". Drills: wall drills, falling starts.",
    high: "Over-leaning: the trunk is over 55°, with stumbling and the hips behind the shoulders. Push, don't fall. Build the first push with a light pull from behind. Drills: sled sprints, hill sprints.",
  },
  torsoRise: {
    low: "The body leans further with each step instead of rising slowly. Check the first step is not too upright, then let the body rise smoothly.",
    high: "Popping up: the body is upright within 2–3 steps, so the later steps push up instead of back. Rise slowly over the first 6–8 steps. Cue: \"push the ground away\". Drills: wall drills, falling starts, sled pushes.",
  },
  head: {
    low: "The chin drops to the chest. This rounds the back. Cue: \"long neck, eyes on the ground a few metres ahead\". Drills: wall-lean knee drives, falling starts, planks.",
    high: "The head tips back to look up the track. This pulls the body upright too early. Cue: \"head in line with the back, eyes a few metres ahead\". Drills: wall-lean knee drives, falling starts, planks.",
  },
  bodyLine: {
    low: "The trunk is more upright than the shin: the body pops up while the legs still push forward. Lean from the ankles in one straight line. Drills: wall drills.",
    high: "Breaking at the waist (sitting back): the hips sit behind the shoulders, so the line from head to heel is bent. Keep the hips up, in one straight line from head to heel. Cue: \"hips up, one long line\". Drills: wall drills, A-skips with the body tall and straight.",
  },
  shin: {
    low: "Pushing up, not back: the shin is too upright at touchdown. If the shin even tilts back (ankle ahead of the knee), the foot is reaching out in front: overstriding. Get the knee ahead of the ankle. Cue: \"strike down and back under the hips\". Drills: wall drills, then sled sprints.",
    high: "A very flat shin can mean the foot lands too far behind and slips. Check the posture holds. Cue: \"step down, not back\".",
  },
  kneeDrive: {
    low: "Low knee lift: the thigh stays low and the swing leg recovers long and low behind the body, so the next push is short. Cue: \"step over the opposite knee\". Drills: A-marches, A-skips, wall drives.",
    high: "Very high knee lift wastes time in the air early on. Cue: \"knee forward, not up\", then strike down and back fast.",
  },
  footPlacement: {
    low: "The feet land far behind the hips. This can mean too much lean and short steps. Cue: \"let the foot come through under you\".",
    high: "Overstriding: the foot lands ahead of the hips (and often ahead of the knee, with the shin tilted back), so every step brakes. Cue: \"strike down and back under the hips\". Drills: wicket runs, falling starts.",
  },
  footStrike: {
    low: "The foot lands very pointed, high on the toes. The heel then sinks and the contact gets long. Cue: \"stiff ankle, land on the ball of the foot\". Drills: pogo jumps, ankle hops.",
    high: "The heel lands first. This brakes every step. Cue: \"toes up, land on the ball of the foot under the hips\". Drills: ankle dribbles, A-march.",
  },
  toesUp: {
    low: "The ankle is pulled up very hard. Relax it a little so the foot can strike fast.",
    high: "The toes point down as the knee drives forward. The foot then lands soft and slow. Cue: \"knee up, toes up\". Drills: A-march, A-skip, ankle dribbles.",
  },
  kneeExt: {
    low: "The knee is still bent when the foot leaves the ground, so the push ends early. Cue: \"push all the way through, long leg behind\". Drills: sled pushes, hill sprints, single-leg bounds.",
  },
  ankleExt: {
    low: "The foot leaves the ground flat, so the ankle adds little to the push. Cue: \"finish off the big toe\". Drills: pogo jumps, ankle hops, calf raises.",
    high: "The foot points very hard at toe-off. That is fine if contacts stay short. Check the ankle is stiff again by touchdown.",
  },
  hipExt: {
    low: "The push ends before the hip is straight, so force is lost. Cue: \"push all the way through the big toe\". Drills: sled pushes, hill sprints, glute bridges, kettlebell swings, single-leg bounds.",
  },
  armSwing: {
    low: "Short arm swing: the hands barely pass the hips. Let the arms swing long and open up behind the body. Cue: \"hand from cheek to hip pocket\". Drill: seated arm swings.",
    high: "A very big arm swing can twist the shoulders and make the hands cross the body. Drive the elbows straight back from the shoulder. The hands travel from hip height to chin height and do not cross the middle of the body. Drill: arm swings at sprint rhythm, seated or standing.",
  },
  elbow: {
    low: "Elbows held tight shorten the arm swing. Let the arm open up behind the body. Drill: seated arm swings.",
    high: "Straight arms are slow to swing. Keep about 90° in front and open a little behind. Cue: \"hammer down and back\". Drill: seated arm swings.",
  },
  contactTime: {
    low: "Very short contacts early in acceleration can mean you are not pushing long enough. Cue: \"push long and hard on the first steps\". Drills: sled pushes, hill sprints.",
    high: "Long ground contact often comes from soft ankles or overstriding. Cue: \"hot ground\", \"stiff ankles\". Drills: pogo jumps, ankle hops, A-skips.",
  },
  stepFreq: {
    low: "Slow first steps (sprinters average about 4.1–4.2 steps per second over the first 10 steps). Cue: \"push hard, then go to the next step at once\". Drills: falling starts and short accelerations with full, powerful pushes.",
    high: "Very fast turnover with short steps: wheels spinning. Push longer on each step so the steps get longer. Drills: sled pushes, hill sprints.",
  },
  stepLength: {
    low: "Short steps mean little push per step. Cue: \"push the ground away\". Drills: sled pushes, hill sprints, bounding.",
    high: "Long steps early in acceleration usually mean overstriding. Cue: \"land under the hips\"; let each step grow a little. Drills: wicket acceleration runs.",
  },
  verticalOsc: {
    high: "Bouncing sends force up instead of forward. Cue: \"push back, not up\" and keep the head level. Drills: wall drives, sled pushes.",
  },
  symmetry: {
    high: "One leg does more work than the other. Check for an old injury or a weaker side. Drills: split squats, one-leg kettlebell deadlifts and single-leg bounds, extra sets on the weak side.",
  },
  recovery: {
    low: "The heel kicks up high behind. In the first steps a low heel path is quicker: the foot travels low and forward. Cue: \"knee forward, heel low, step over the other ankle\". Drills: wall drives, A-march.",
    high: "The leg stays almost straight and swings through long and low behind the body, which is slow. Fold the knee a little more. Cue: \"step over the opposite knee\". Drills: A-marches, A-skips.",
  },
};

export const CATEGORIES = {
  "Body position": ["torso", "torsoRise", "bodyLine", "head", "shin", "verticalOsc", "pelvis"],
  "Arm mechanics": ["armSwing", "elbow"],
  "Foot placement": ["footPlacement", "footStrike", "contactTime"],
  "Triple extension": ["hipExt", "kneeExt", "ankleExt"],
  "Leg recovery": ["kneeDrive", "recovery", "toesUp"],
  Rhythm: ["stepFreq", "stepLength", "symmetry"],
};

// 100 inside the target range, down to 0 one range-width outside it. noMax: more is always better, so 100 above it too.
// noMin: less is always better.
export function score(v, { lo, hi, noMin, noMax }) {
  if (v == null || lo == null) return null;
  const off = v < lo && !noMin ? lo - v : v > hi && !noMax ? v - hi : 0;
  return Math.round(Math.max(0, 100 - (100 * off) / (hi - lo)));
}
const avgScore = (xs) => {
  const a = avg(xs);
  return a == null ? null : Math.round(a);
};

// Moving average over k frames each side on every landmark, to calm pose jitter.
export function smooth(frames, k) {
  return frames.map((f, i) => {
    const near = frames.slice(Math.max(0, i - k), i + k + 1);
    return {
      t: f.t,
      p: f.p.map((q, j) => ({ x: avg(near.map((g) => g.p[j].x)), y: avg(near.map((g) => g.p[j].y)), v: q.v })),
    };
  });
}

// The pose model sometimes swaps left and right legs for a few frames in side views.
// Find the frames to swap back: the choice over the whole clip that moves the feet least, with a small
// cost for each swapped frame. Without that cost, one wrong swap as the legs cross would stay to the end.
const LEG_PARTS = ["knee", "ankle", "heel", "toe"];
function swapLegs(p) {
  const q = [...p];
  for (const part of LEG_PARTS) [q[SIDES.left[part]], q[SIDES.right[part]]] = [p[SIDES.right[part]], p[SIDES.left[part]]];
  return q;
}
export function unswapLegs(frames) {
  const L = SIDES.left;
  const perFrame = SWAP_COST * median(frames.map(({ p }) => dist(p[L.hip], p[L.knee]) + dist(p[L.knee], p[L.ankle])));
  const move = (a, b) => ["left", "right"].reduce((sum, s) => sum + dist(a[SIDES[s].ankle], b[SIDES[s].ankle]) + dist(a[SIDES[s].toe], b[SIDES[s].toe]), 0);
  const options = frames.map(({ p }) => [p, swapLegs(p)]); // [as seen, swapped]
  let cost = [0, perFrame];
  const from = [null]; // best option for the frame before, for each option of this frame
  for (let i = 1; i < frames.length; i++) {
    const same = move(options[i - 1][0], options[i][0]);
    const cross = move(options[i - 1][0], options[i][1]);
    const via = [0, 1].map((o) => (cost[o] + same <= cost[1 - o] + cross ? o : 1 - o));
    cost = [0, 1].map((o) => cost[via[o]] + (via[o] === o ? same : cross) + o * perFrame);
    from.push(via);
  }
  const out = [];
  let o = cost[0] <= cost[1] ? 0 : 1;
  for (let i = frames.length - 1; i >= 0; i--) {
    out.unshift({ t: frames[i].t, p: options[i][o] });
    o = from[i]?.[o];
  }
  return out;
}

// Range of ys after removing the straight line from first to last (hips rise through acceleration).
function detrendedRange(ys) {
  const k = (ys.at(-1) - ys[0]) / Math.max(1, ys.length - 1);
  return range(ys.map((y, i) => y - (ys[0] + k * i)));
}

// cones (optional): [{ x, y }, { x, y }], two cones 10 m apart next to the running line, in pixels. They give the scale
// and the 10 m time. Without them, the scale comes from the athlete's height.
export function analyse(raw, { slowMo = 1, heightCm = 175, startAt = null, cones = null } = {}) {
  if (raw.length < 10) return null;
  const n = raw.length;
  const t = raw.map((x) => x.t);
  const real = (videoSecs) => videoSecs / slowMo;
  const frameSecs = real(median(t.slice(1).map((x, i) => x - t[i])));
  const k = Math.max(1, Math.round(WINDOW_SECS / frameSecs)); // frames each side
  const f = smooth(unswapLegs(raw), k);
  const P = (i, side, part) => f[i].p[SIDES[side][part]];
  const hip = f.map((x) => mid(x.p[23], x.p[24]));
  const shoulder = f.map((x) => mid(x.p[11], x.p[12]));
  // Running direction from where the body points (toes ahead of heels, nose ahead of hips),
  // not from movement in the picture: a camera that follows the athlete would fool that.
  const dir =
    Math.sign(
      median(
        f.map(({ p }) => p[31].x - p[29].x + (p[32].x - p[30].x) + (p[0].x - (p[23].x + p[24].x) / 2)),
      ),
    ) || 1;
  const ahead = (a, b) => dir * (b.x - a.x); // px that b is ahead of a
  // Trunk to thigh on the front of the hip. 180 = straight, more = the thigh is behind the line of the trunk.
  // (jointAngle cannot tell 170 from 190.)
  const hipAngle = (i, side) =>
    180 - tilt(P(i, side, "hip"), P(i, side, "shoulder"), dir) - tilt(P(i, side, "hip"), P(i, side, "knee"), dir, false);
  // Side-on: shoulders nearly on top of each other. Wider means the camera sees the front or back.
  const sideOn = f.map(
    ({ p }, i) => Math.abs(p[11].x - p[12].x) / Math.max(1, dist(shoulder[i], hip[i])) < SIDE_ON_MAX,
  );

  // Start of the run. Nothing before this frame is measured.
  // Auto: the last frame with a near-flat back (the "set" position in the blocks).
  // startAt (seconds) overrides it. start = 0 means no blocks seen.
  // (raw frames: smoothing would blur the last set frame into the first running one)
  const setFrames = span(0, n - 1).filter(
    (i) => tilt(mid(raw[i].p[23], raw[i].p[24]), mid(raw[i].p[11], raw[i].p[12]), dir) > SET_TORSO,
  );
  const start =
    startAt != null
      ? Math.max(0, t.findLastIndex((x) => x < startAt))
      : setFrames.length
        ? setFrames.at(-1)
        : 0;
  const running = (i) => i > start;
  const clean = start ? start + k + 1 : 0; // first frame the smoothing has not blended with the blocks

  const withoutCones = (problem) => {
    const r = analyse(raw, { slowMo, heightCm, startAt });
    return r && { ...r, cones: { problem } };
  };
  const [from, to] = cones ? [...cones].sort((a, b) => dir * (a.x - b.x)) : []; // in running order

  // Scale: thigh + shank length in pixels, which does not change when the knee bends.
  const legPx = median(
    span(0, n - 1)
      .filter((i) => running(i) && sideOn[i])
      .flatMap((i) =>
        ["left", "right"].map((s) => dist(P(i, s, "hip"), P(i, s, "knee")) + dist(P(i, s, "knee"), P(i, s, "ankle"))),
      ),
  );
  if (!legPx) return null;
  const pxPerM = cones ? ahead(from, to) / ANALYSE_METRES : legPx / ((LEG_TO_HEIGHT * heightCm) / 100);
  const coneHeight = cones && (100 * legPx) / (LEG_TO_HEIGHT * pxPerM); // cm, the athlete's height if the cones are right
  if (cones && !(coneHeight > CONE_HEIGHTS[0] && coneHeight < CONE_HEIGHTS[1])) return withoutCones("wrong");
  const cm = (px) => (100 * px) / pxPerM;

  // 1. Ground contacts: the toe is the lower foot, barely moves up or down, and does not move
  // forward relative to the hips. All of these hold even when the camera pans.
  let contacts = [];
  for (const side of ["left", "right"]) {
    const toe = (i) => P(i, side, "toe");
    const rel = (i) => ahead(hip[i], toe(i)); // px the toe is ahead of the hips
    const velocity = (fn, i) => {
      const [a, b] = [Math.max(0, i - k), Math.min(n - 1, i + k)];
      return (fn(b) - fn(a)) / (pxPerM * real(t[b] - t[a])); // m/s
    };
    const planted = t.map((_, i) => {
      const lower = toe(i).y >= P(i, OTHER[side], "toe").y - 0.1 * legPx;
      return Math.abs(velocity((j) => toe(j).y, i)) < PLANTED_SPEED && velocity(rel, i) < PLANTED_SPEED && lower;
    });
    for (let i = 0; i < n; i++) {
      if (!planted[i]) continue;
      let e = i;
      // bridge dropouts, unless the foot has swung forward: then it is the next step
      for (let j = i + 1; j < n && (j <= e + 2 || real(t[j] - t[e]) < MAX_DROPOUT); j++)
        if (planted[j] && rel(j) - rel(e) < 0.2 * legPx) e = j;
      // A planted toe moves in the picture only as the camera pans. Its speed in the middle of the contact:
      const edge = Math.floor((e - i) / 3);
      const camera = median(span(i + edge, e - edge).map((j) => velocity((q) => toe(q).x, j)));
      if (e > i) contacts.push({ side, s: i, e, camera });
      i = e;
    }
  }
  if (!contacts.length) return null;
  const still = median(contacts.map((c) => Math.abs(c.camera))) < STILL_CAMERA;
  if (cones && !still) return withoutCones("moved"); // the marks fit only the picture they were made in

  // Those contacts are too wide: a foot also moves slowly vs the hips just before it lands and just after it
  // leaves. Cut both ends back to where the toe is parked on the ground. Look only inwards from each end:
  // smoothing already mixes in some of the flight.
  contacts = contacts.flatMap((c) => {
    const camera = still ? 0 : c.camera;
    const parked = (a, b) => {
      const [from, to] = [P(a, c.side, "toe"), P(b, c.side, "toe")];
      const secs = real(t[b] - t[a]);
      return Math.hypot((to.x - from.x) / pxPerM - camera * secs, (to.y - from.y) / pxPerM) < PARKED_SPEED * secs;
    };
    let { s, e } = c;
    while (s < e && s > 0 && !parked(s, Math.min(e, s + 2 * k))) s++;
    while (e > s && e < n - 1 && !parked(Math.max(s, e - 2 * k), e)) e--;
    if (e === s || real(t[e] - t[s]) < MIN_CONTACT) return [];
    const tooShort = e === n - 1 && real(t[e] - t[s]) < MIN_CUT_OFF; // the foot has only just landed
    const view = avg(span(s, e).map((j) => (sideOn[j] ? 1 : 0)));
    return [{ side: c.side, s, e, camera: tooShort ? null : camera, sideOn: view >= 0.5 }];
  });
  contacts.sort((a, b) => a.s - b.s || a.e - b.e); // both feet down at the start: the one that leaves first is first

  // Drop contacts that end before the start; one that spans it is the push from the blocks.
  contacts = contacts.filter((c) => running(c.e));

  // Keep the contacts from the start until the camera stops being side-on.
  const turned = contacts.findIndex((c) => !c.sideOn);
  const skippedSteps = turned === -1 ? 0 : contacts.length - turned;
  if (turned !== -1) contacts = contacts.slice(0, turned);
  if (contacts.length < 2) return null;

  // 2. Key events and measurements for each step.
  let steps = contacts.map((c, k) => {
    const { side, s, e } = c;
    const prev = contacts[k - 1]; // the other foot's last contact
    const next = contacts[k + 1];
    const nextSame = contacts.slice(k + 1).find((d) => d.side === side);
    const started = running(s); // contact began after the start
    const ended = e < n - 1; // toe-off is inside the clip
    const midStance = pick(span(s, e), (i) => -Math.abs(hip[i].x - P(i, side, "toe").x), (a, b) => a > b);
    const swing = nextSame ? span(e + 1, nextSame.s - 1) : [];
    const thigh = (i) => tilt(P(i, side, "hip"), P(i, side, "knee"), dir, false);
    const knee = (i) => jointAngle(P(i, side, "hip"), P(i, side, "knee"), P(i, side, "ankle"));
    const drive = pick(swing, thigh, (a, b) => a > b);
    const recovery = pick(swing, knee, (a, b) => a < b);
    const when = (i) => (i == null ? null : t[i]);
    // Foot angle just before the toe is planted: toe up (+) = heel strike, toe down (-) = forefoot.
    const touch = running(s - 1) ? s - 1 : s;
    const heel = P(touch, side, "heel");
    const toe = P(touch, side, "toe");
    const stepTime = started && prev && running(prev.s) ? real(t[s] - t[prev.s]) : null;
    // How far the hips travel from one landing to the next: in the picture, less how far the camera pans.
    const stepLength = stepTime
      ? dir * ((hip[s].x - hip[prev.s].x) / pxPerM - (avg([prev.camera, c.camera]) ?? 0) * stepTime)
      : null;
    return {
      side,
      events: {
        contact: started ? t[s] : null,
        midStance: started ? t[midStance] : null,
        toeOff: ended ? t[e] : null,
        kneeDrive: when(drive),
        recovery: when(recovery),
      },
      contactTime: started && ended ? real(t[e] - t[s]) * 1000 : null,
      stepTime,
      stepLength,
      flightTime: started && prev && prev.e < n - 1 ? Math.max(0, real(t[s] - t[prev.e])) * 1000 : null, // ms
      speed: stepTime ? stepLength / stepTime : null, // m/s
      torso: started ? tilt(hip[s], shoulder[s], dir) : null,
      shin: started ? tilt(P(s, side, "ankle"), P(s, side, "knee"), dir) : null,
      bodyLine: started ? tilt(hip[s], shoulder[s], dir) - tilt(P(s, side, "ankle"), P(s, side, "knee"), dir) : null,
      footPlacement: started ? cm(ahead(hip[s], P(s, side, "toe"))) : null,
      kneeTouchdown: started ? knee(s) : null, // hip-knee-ankle as the foot lands
      footStrike: started ? deg(Math.atan2(heel.y - toe.y, ahead(heel, toe))) : null,
      toesUp: drive == null ? null : jointAngle(P(drive, side, "knee"), P(drive, side, "ankle"), P(drive, side, "toe")),
      hipExt: started && ended ? hipAngle(e, side) : null,
      kneeExt: started && ended ? jointAngle(P(e, side, "hip"), P(e, side, "knee"), P(e, side, "ankle")) : null,
      ankleExt: started && ended ? jointAngle(P(e, side, "knee"), P(e, side, "ankle"), P(e, side, "toe")) : null,
      kneeDrive: drive == null ? null : thigh(drive),
      recovery: recovery == null ? null : knee(recovery),
      verticalOsc: started && next ? cm(detrendedRange(span(s, next.s).map((i) => hip[i].y))) : null,
    };
  });

  // The body at the end of the first push, as the foot leaves the ground. It counts for no score: see lib/moments.js.
  // In a standing start both feet are down and the back foot leaves first: the push is from the last foot that stood there.
  const pushStep = Math.max(0, contacts.findLastIndex((c) => !running(c.s)));
  const firstPush = (({ side, e }) => {
    if (e >= n - 1) return null; // toe-off is after the clip
    const thigh = (s) => tilt(P(e, s, "hip"), P(e, s, "knee"), dir, false);
    const toe = P(e, side, "toe");
    return {
      step: pushStep, // its place in steps
      torso: tilt(hip[e], shoulder[e], dir),
      thighSplit: thigh(OTHER[side]) - thigh(side), // from the pushing thigh to the front one
      pushAngle: deg(Math.atan2(toe.y - hip[e].y, ahead(toe, hip[e]))), // the line from the toe to the hips, from the ground
      hipExt: hipAngle(e, side),
      kneeExt: jointAngle(P(e, side, "hip"), P(e, side, "knee"), P(e, side, "ankle")),
      ankleExt: jointAngle(P(e, side, "knee"), P(e, side, "ankle"), toe),
    };
  })(contacts[pushStep]);

  // Only the first 10 m: up to the second cone, or add up step lengths.
  let covered = 0;
  const within = cones
    ? contacts.findIndex((c) => ahead(to, P(c.s, c.side, "toe")) > 0)
    : steps.findIndex((s) => (covered += s.stepLength ?? 0) > ANALYSE_METRES);
  if (within === 0) return withoutCones("wrong");
  if (within !== -1) {
    steps = steps.slice(0, within);
    contacts = contacts.slice(0, within);
  }

  // 3. Whole-run numbers.
  const mean = (key) => avg(steps.map((s) => s[key]));
  const window = span(Math.max(contacts[0].s, clean), contacts.at(-1).e);
  // Strides: contact to next contact of the same foot. The arms swing forward and back once in each.
  const strides = contacts.flatMap((c, k) => {
    const d = contacts.slice(k + 1).find((x) => x.side === c.side);
    return d && c.s > start ? [{ side: c.side, s: c.s, e: d.s }] : [];
  });
  const arm = (side) => ({
    swing: avg(strides.map((q) => range(span(q.s, q.e).map((i) => tilt(P(i, side, "shoulder"), P(i, side, "elbow"), dir, false))))),
    elbow: avg(window.map((i) => jointAngle(P(i, side, "shoulder"), P(i, side, "elbow"), P(i, side, "wrist")))),
  });
  // The far arm is often behind the body. A side counts as hidden when the model cannot see it in half the frames or more.
  const hidden = (parts) =>
    ["left", "right"].filter((side) => {
      const seen = window.filter((i) => parts.every((part) => (P(i, side, part).v ?? 1) >= SEEN));
      return seen.length <= window.length / 2;
    });
  const hiddenArms = hidden(["elbow", "wrist"]);
  // One arm as far in front and the other as far behind as they go in a step. It is the first step after the push where the model
  // sees both arms, or else the first one. It counts for no score: see lib/moments.js.
  const armsAt = (() => {
    const upper = (i, side) => tilt(P(i, side, "shoulder"), P(i, side, "elbow"), dir, false);
    const split = (i) => Math.abs(upper(i, "left") - upper(i, "right"));
    const sees = (i, side) => ["elbow", "wrist"].every((part) => (P(i, side, part).v ?? 1) >= SEEN);
    const widest = contacts.map((c, k) => ({
      step: k, // its place in steps
      i: span(c.s, contacts[k + 1]?.s ?? c.e).reduce((a, b) => (split(b) > split(a) ? b : a)),
    }));
    const later = widest.slice(pushStep + 1);
    const best = later.find(({ i }) => sees(i, "left") && sees(i, "right")) ?? later[0];
    if (!best) return null;
    const { step, i } = best;
    const front = upper(i, "left") > upper(i, "right") ? "left" : "right";
    const elbow = (side) => (sees(i, side) ? jointAngle(P(i, side, "shoulder"), P(i, side, "elbow"), P(i, side, "wrist")) : null);
    const both = sees(i, "left") && sees(i, "right");
    return { step, time: t[i], front, armSplit: both ? split(i) : null, frontElbow: elbow(front), backElbow: elbow(OTHER[front]) };
  })();
  const hiddenLegs = hidden(["hip", "knee", "ankle", "toe"]);
  const arms = ["left", "right"].map((side) => (hiddenArms.includes(side) ? { swing: null, elbow: null } : arm(side)));
  const sideMean = (key, side, list = steps) => avg(list.filter((s) => s.side === side).map((s) => s[key]));
  const driveSteps = (key) => steps.filter((x) => x[key] != null).slice(0, DRIVE_STEPS);
  const driveMean = (key) => avg(driveSteps(key).map((x) => x[key]));
  const symmetryDetail = Object.fromEntries(
    ["contactTime", "stepLength", "kneeDrive"].map((key) => {
      const enough = ["left", "right"].every((side) => steps.filter((s) => s.side === side && s[key] != null).length >= MIN_SIDE_STEPS);
      const [l, r] = [sideMean(key, "left"), sideMean(key, "right")];
      return [key, enough ? (100 * Math.abs(l - r)) / ((l + r) / 2) : null];
    }),
  );
  const symmetries = Object.values(symmetryDetail).filter(Number.isFinite);
  const stepTime = mean("stepTime");
  const rise = slope(steps.map((x, k) => ({ x: k, y: x.torso })).filter((q) => q.y != null));
  const ear = (i) => mid(f[i].p[7], f[i].p[8]);

  const values = {
    torso: driveMean("torso"),
    bodyLine: mean("bodyLine"),
    torsoRise: rise == null ? null : -rise, // ° more upright per step
    head: avg(window.map((i) => jointAngle(hip[i], ear(i), f[i].p[0]))),
    footStrike: mean("footStrike"),
    toesUp: mean("toesUp"),
    shin: driveMean("shin"),
    kneeDrive: mean("kneeDrive"),
    footPlacement: mean("footPlacement"),
    hipExt: mean("hipExt"),
    kneeExt: mean("kneeExt"),
    ankleExt: mean("ankleExt"),
    armSwing: avg(arms.map((a) => a.swing)),
    elbow: avg(arms.map((a) => a.elbow)),
    contactTime: mean("contactTime"),
    stepFreq: stepTime ? 1 / stepTime : null,
    stepLength: mean("stepLength"),
    verticalOsc: mean("verticalOsc"),
    symmetry: symmetries.length ? Math.max(...symmetries) : null,
    recovery: mean("recovery"),
    pelvis: null, // hip landmarks are joint centres: pelvic tilt cannot be seen in them
  };
  const H = heightCm / 100;
  const targets = {
    ...TARGETS,
    stepLength: { ...TARGETS.stepLength, lo: TARGETS.stepLength.lo * H, hi: TARGETS.stepLength.hi * H },
  };
  const sides = {
    armSwing: { left: arms[0].swing, right: arms[1].swing },
    elbow: { left: arms[0].elbow, right: arms[1].elbow },
    ...Object.fromEntries(
      ["shin", "kneeDrive", "footPlacement", "footStrike", "toesUp", "hipExt", "kneeExt", "ankleExt", "contactTime", "stepLength", "recovery"].map((k) => {
        const list = k === "shin" ? driveSteps(k) : steps;
        return [k, { left: sideMean(k, "left", list), right: sideMean(k, "right", list) }];
      }),
    ),
  };
  const metrics = Object.fromEntries(
    Object.entries(targets).map(([k, tg]) => [
      k,
      { ...tg, value: values[k], score: score(values[k], tg), sides: sides[k] ?? null },
    ]),
  );
  const categories = Object.entries(CATEGORIES).map(([name, keys]) => ({
    name,
    score: avgScore(keys.map((k) => metrics[k].score)),
  }));

  // 4. Knee and hip angle through one stride, averaged over all strides and over each leg's strides.
  const strideAngles = strides.map((c) => {
    const points = span(0, 20).map((j) => {
      const at = t[c.s] + (j / 20) * (t[c.e] - t[c.s]);
      const i = pick(span(c.s, c.e), (q) => Math.abs(t[q] - at), (a, b) => a < b);
      return {
        knee: jointAngle(P(i, c.side, "hip"), P(i, c.side, "knee"), P(i, c.side, "ankle")),
        hip: hipAngle(i, c.side),
      };
    });
    return { side: c.side, points };
  });
  const curve = (list) => ({
    strides: list.length,
    points: span(0, 20).map((j) => ({
      pct: j * 5,
      knee: avg(list.map((s) => s.points[j].knee)),
      hip: avg(list.map((s) => s.points[j].hip)),
    })),
  });

  // 5. The 10 m time, as timing gates would measure it: from the hips at the first cone to the hips at the second.
  // The last pass of the first cone counts, because the athlete can rock over it before the start.
  const passes = (cone, i) => i > 0 && ahead(cone, hip[i - 1]) < 0 && ahead(cone, hip[i]) >= 0;
  const passTime = (cone, i) => {
    const [a, b] = [ahead(cone, hip[i - 1]), ahead(cone, hip[i])];
    return t[i - 1] + (-a / (b - a)) * (t[i] - t[i - 1]);
  };
  const finish = cones ? span(0, n - 1).find((i) => passes(to, i)) : undefined;
  const go = finish && span(0, finish).findLast((i) => passes(from, i));

  // 6. How explosive the start is: first-step time, 0–5 m time, and the start push (average acceleration over the
  // first 2 steps, from 0 m/s: distance = push × time² / 2). From the first movement: the blocks, a typed start time,
  // or else from how the hips leave their furthest-back place.
  function launch() {
    const along = (i) => ahead(hip[0], hip[i]) / pxPerM; // m
    // Video time the hips first get m metres ahead of `base`, after frame `after`. undefined if they never do.
    const reach = (after, base, m) => {
      const i = span(after + 1, n - 1).find((j) => along(j) - base >= m);
      return i && t[i - 1] + ((m - along(i - 1) + base) / (along(i) - along(i - 1))) * (t[i] - t[i - 1]);
    };
    let moveAt = startAt != null || setFrames.length ? start : null;
    let moveTime = moveAt && t[moveAt];
    if (moveAt == null) {
      let back = 0;
      let backAt = 0;
      for (let i = 0; i < n && along(i) - back <= MOVED; i++) if (along(i) < back) [back, backAt] = [along(i), i];
      // The hips start slowly, so a fixed distance is reached late. From rest with an even push, distance grows with
      // time², so √distance grows in a straight line: run that line back from two distances to 0.
      const [t1, t2] = [reach(backAt, back, NEAR), reach(backAt, back, FAR)];
      if (t1 == null || t2 == null) return null;
      moveTime = t1 - ((t2 - t1) * Math.sqrt(NEAR)) / (Math.sqrt(FAR) - Math.sqrt(NEAR));
      moveAt = span(0, n - 1).findLast((i) => t[i] <= moveTime);
    }
    if (!moveAt) return null; // the video starts with the athlete already moving
    const startM = along(moveAt);
    const landed = contacts.filter((c) => c.s > moveAt);
    const secs = (time) => (time == null ? null : real(time - moveTime));
    return {
      at: moveTime, // video time
      firstStep: secs(landed[0] && t[landed[0].s]), // s
      fiveMetres: secs(reach(moveAt, startM, LAUNCH_METRES)), // s
      push: landed[1] ? (2 * (along(landed[1].s) - startM)) / secs(t[landed[1].s]) ** 2 : null, // m/s²
    };
  }

  return {
    cones: cones && { seconds: go ? real(passTime(to, finish) - passTime(from, go)) : null, heightCm: coneHeight },
    launch: still ? launch() : null, // the hips' place in the picture is their place on the ground only with a still camera
    overall: avgScore(categories.map((c) => c.score)),
    categories,
    metrics,
    steps,
    firstPush,
    armsAt,
    symmetryDetail,
    curves: {
      both: curve(strideAngles),
      left: curve(strideAngles.filter((s) => s.side === "left")),
      right: curve(strideAngles.filter((s) => s.side === "right")),
    },
    frames: n,
    pxPerM, // the scale: video px in 1 m
    hiddenArms, // sides left out of the arm numbers
    hiddenLegs, // sides measured, but mostly from guesses
    skippedSteps, // steps left out because the camera stopped being side-on
    startTime: start ? t[start] : null, // video time the run starts; nothing before it is measured
    startAuto: startAt == null, // false = start time typed in by the user
    runsLeft: dir === -1,
  };
}
