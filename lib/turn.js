// The 505 change-of-direction test, from a side-on video with a still camera.
// The athlete runs in past cone A, turns 180° at the line at cone B (5 m on), and runs back past cone A.
// frames: [{ t, p }] as in sprint.js. cones: two { x, y } in pixels, at the bottom of the cones, in either order.
import { ageOf, ratings, sized, withOwn } from "./targets.js";
import { jointAngle, SIDES, smooth, unswapLegs } from "./sprint.js";

export const TURN_METRES = 5;
const SMOOTH_SECS = 0.04; // s, real time, each side: calms pose jitter in the hips
const SPEED_SECS = 0.1; // s, real time, each side: about half a step, so the speed is not the bounce inside a step
const TURN_FLAT = 0.02; // m: the turn is the middle of the time the hips are this close to their furthest place
const TURN_NEAR = [3, 6]; // m past cone A: the hips turn outside this = the cones are not 5 m apart, or not the turn line
const STOPPED = 1; // m/s: the hips slower than this at the turn = stopped
// The feet (as in sprint.js, but with a still camera the ground is still in the picture too)
const FOOT_SECS = 1 / 80; // s, real time, each side: smoothing for the joints
const TOE_SPEED_SECS = 0.03; // s, real time, each side: the toe speed uses this much
const PARKED = 1.5; // m/s: a toe slower than this, and near the ground, is on the ground
const GROUND = 0.12; // m: a toe this close to the lowest place the toes reach is near the ground
const MIN_CONTACT = 0.04; // s, real time: a shorter contact is jitter
const NEAR_TURN = 0.15; // s, real time: with no contact at the turn, take one this close to it

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const avg = (xs) => {
  const v = xs.filter(Number.isFinite);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};
const deg = (r) => (r * 180) / Math.PI;

// { seconds, inSeconds, outSeconds, entrySpeed, exitSpeed, brakeRate, stopSeconds, hipDropCm, turnAtM, fits, runsLeft, at,
//   plant: { side, contactMs, kneeAngle, lean } | null, braking: { placementCm } | null,
//   exit: { lean, stepRate, firstLean } | null, times, sides, pxPerM }, or null when the hips do not pass cone A on the way in and on the way out.
// plant: the foot on the ground at the turn. braking: the step before it. exit: the first 2 steps out;
// firstLean is of the first one alone.
// times: the video times of the key moments { braking, knee (where it bends most), turn, exit (the first step out) }, and sides:
// the foot of each. pxPerM: the scale, for the lines on the pictures.
export function analyseTurn(raw, { slowMo = 1, cones }) {
  if (raw.length < 10 || cones?.length !== 2) return null;
  const n = raw.length;
  const t = raw.map((f) => f.t);
  const real = (videoSecs) => videoSecs / slowMo;
  const gaps = t
    .slice(1)
    .map((x, i) => x - t[i])
    .sort((a, b) => a - b);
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
  // Height over the ground in m: the line through the bottoms of the two cones.
  const height = (q) => (a.y + ((b.y - a.y) * (q.x - a.x)) / (b.x - a.x) - q.y) / pxPerM;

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

  // Hip speed along the lane in m/s, + = towards cone B, over w frames each side.
  const speed = (i, w) => {
    const [from, to] = [Math.max(0, i - w), Math.min(n - 1, i + w)];
    return (s[to] - s[from]) / real(t[to] - t[from]);
  };
  const w = near(SPEED_SECS);
  const lowest = Math.min(...Array.from({ length: outAt - inAt }, (_, j) => height(hip[inAt + j])));
  const [inT, outT] = [cross(inAt), cross(outAt)];
  const inSeconds = real(turnTime - inT);
  const entrySpeed = speed(inAt, w);
  // The time around the turn that the hips are nearly still.
  const still = (i) => Math.abs(speed(i, near(SMOOTH_SECS))) < STOPPED;
  let [stop0, stop1] = [turnAt, turnAt];
  while (stop0 > inAt && still(stop0 - 1)) stop0--;
  while (stop1 < outAt && still(stop1 + 1)) stop1++;

  return {
    seconds: real(outT - inT),
    inSeconds, // cone A to the turn: braking
    outSeconds: real(outT - turnTime), // the turn back to cone A: speeding up again
    entrySpeed, // m/s at cone A on the way in
    exitSpeed: -speed(outAt, w), // m/s at cone A on the way out
    brakeRate: entrySpeed / inSeconds, // m/s², the average from cone A to the turn
    stopSeconds: still(turnAt) ? real(t[stop1] - t[stop0]) : 0,
    hipDropCm: 100 * (height(hip[inAt]) - lowest), // how much lower the hips get in the turn than at cone A
    turnAtM: far, // where the hips turn, in m past cone A
    fits: far >= TURN_NEAR[0] && far <= TURN_NEAR[1],
    runsLeft: dir === -1,
    at: turnTime, // video time of the turn
    pxPerM,
    ...technique(raw, { real, near, t, hip, dir, pxPerM, height, turnAt }),
  };
}

// The feet and joints around the turn: { plant, braking, exit }, each null when it is not found.
function technique(raw, { real, near, t, hip, dir, pxPerM, height, turnAt }) {
  const n = raw.length;
  const f = smooth(unswapLegs(raw), near(FOOT_SECS));
  const P = (i, side, part) => f[i].p[SIDES[side][part]];
  const toeHeight = (i, side) => height(P(i, side, "toe"));
  // The lowest place the toes reach: the athlete's lane can be a little in front of or behind the cones.
  const heights = f.flatMap((_, i) => ["left", "right"].map((side) => toeHeight(i, side))).sort((x, y) => x - y);
  const floor = heights[Math.floor(heights.length / 10)];
  const w = near(TOE_SPEED_SECS);
  // m/s: the slower of the way in to frame i and the way out of it, so a contact keeps its first and last frames.
  const toeSpeed = (i, side) => {
    const move = (j, k) => {
      const [p, q] = [P(j, side, "toe"), P(k, side, "toe")];
      return Math.hypot(q.x - p.x, q.y - p.y) / pxPerM / real(t[k] - t[j]);
    };
    return Math.min(i >= w ? move(i - w, i) : Infinity, i + w < n ? move(i, i + w) : Infinity);
  };

  const k = near(FOOT_SECS);
  const contacts = [];
  for (const side of ["left", "right"]) {
    const down = (i) => toeHeight(i, side) - floor < GROUND && toeSpeed(i, side) < PARKED;
    for (let i = 0; i < n; i++) {
      if (!down(i)) continue;
      let e = i;
      while (e + 1 < n && down(e + 1)) e++;
      // The smoothing blurs the foot over k frames each side: the contact really starts and ends k frames wider.
      if (real(t[e] - t[i]) >= MIN_CONTACT) contacts.push({ side, s: Math.max(0, i - k), e: Math.min(n - 1, e + k) });
      i = e;
    }
  }
  contacts.sort((x, y) => x.s - y.s);

  // Positive = tipped towards the way out (back towards cone A).
  const lean = (i) => {
    const [h, sh] = [
      mid(P(i, "left", "hip"), P(i, "right", "hip")),
      mid(P(i, "left", "shoulder"), P(i, "right", "shoulder")),
    ];
    return deg(Math.atan2(-dir * (sh.x - h.x), h.y - sh.y));
  };
  const past = (c) => dir * P(c.s, c.side, "toe").x; // further towards cone B = bigger
  const atTurn = contacts.filter((c) => c.s <= turnAt && c.e >= turnAt);
  const plant = atTurn.length
    ? atTurn.reduce((x, y) => (past(y) > past(x) ? y : x))
    : contacts
        .filter((c) => real(Math.min(Math.abs(t[c.s] - t[turnAt]), Math.abs(t[c.e] - t[turnAt]))) <= NEAR_TURN)
        .sort((x, y) => Math.abs(t[x.s] - t[turnAt]) - Math.abs(t[y.s] - t[turnAt]))[0];
  if (!plant) return { plant: null, braking: null, exit: null };

  const span = Array.from({ length: plant.e - plant.s + 1 }, (_, j) => plant.s + j);
  const before = contacts.filter((c) => c.s < plant.s && c.side !== plant.side).at(-1);
  const after = contacts.filter((c) => c.s > plant.s).slice(0, 2);
  const out = after.length === 2 ? after[0] : null;
  const knee = (i) => jointAngle(P(i, plant.side, "hip"), P(i, plant.side, "knee"), P(i, plant.side, "ankle"));
  const bent = span.reduce((x, y) => (knee(y) < knee(x) ? y : x));
  return {
    times: { braking: before && t[before.s], knee: t[bent], turn: t[turnAt], exit: out && t[out.s] },
    sides: { braking: before?.side, knee: plant.side, turn: plant.side, exit: out?.side },
    plant: {
      side: plant.side,
      contactMs: 1000 * real(t[plant.e] - t[plant.s]),
      kneeAngle: knee(bent),
      lean: lean(turnAt),
    },
    // How far ahead of the hips the step before the turn lands, in cm: further ahead brakes more.
    // The toe in the middle of the contact: it does not move then.
    braking: before
      ? { placementCm: (100 * dir * (P((before.s + before.e) >> 1, before.side, "toe").x - hip[before.s].x)) / pxPerM }
      : null,
    exit: out && {
      lean: avg(after.map((c) => lean(c.s))),
      stepRate: 2 / real(t[after[1].s] - t[plant.s]),
      firstLean: lean(out.s),
    },
  };
}

// The 505 numbers that have a target. A target is { lo, hi }: 100 points inside, less outside (score in sprint.js).
export const TURN_TARGETS = {
  seconds: { label: "505 time", unit: "s", issue: "A slow 505" },
  stopSeconds: { label: "Time stopped", unit: "s", issue: "A long stop at the turn" },
  contactMs: { label: "Turn foot contact", unit: "ms", issue: "A long contact on the turning foot" },
  placementCm: { label: "Braking step", unit: "cm", issue: "The step before the turn brakes too little" },
  kneeAngle: { label: "Knee angle", unit: "°", issue: "A high, upright turn" },
  lean: { label: "Lean at the turn", unit: "°", issue: "Still leaning into the run at the turn" },
  exitLean: { label: "Lean out", unit: "°", issue: "Upright in the first steps out" },
  exitStepRate: { label: "Step rate out", unit: "steps/s", issue: "Slow first steps out" },
};
export const TURN_CATEGORIES = {
  Time: ["seconds", "stopSeconds"],
  "The turn": ["contactMs", "placementCm", "kneeAngle", "lean"],
  "Out of the turn": ["exitLean", "exitStepRate"],
};
export const TURN_FIXES = {
  seconds: {
    low: "A very fast 505. Check that the cones are 5 m apart and that the hips pass cone A on the way in.",
    high: "A slow 505. Look at the other numbers to see where the time goes: the braking, the turn or the push out. Drills: stop-and-turn, falling starts, side shuffle and go.",
  },
  stopSeconds: {
    high: 'The hips stay almost still for a long time at the turn. Brake in the last steps before the line, then push out at once. Cue: "stop and go, no pause". Drills: stop-and-turn, sprint-and-stop, snap downs.',
  },
  contactMs: {
    low: "A very short turn contact. Fine if the 505 is fast; if not, check that the turning foot really stops the body.",
    high: 'The turning foot stays on the ground long: it does all the braking. Brake more with the steps before it, so the turn foot only turns. Cue: "brake early, turn quick". Drills: stop-and-turn, sprint-and-stop, lunges, side jump-and-hold.',
  },
  placementCm: {
    low: 'The step before the turn lands under the hips, so it brakes little. Land it ahead of the hips, with the body low. Cue: "sit back into the brake". Drills: stop-and-turn, sprint-and-stop, hamstring slides, Nordic curls.',
    high: "The step before the turn lands very far ahead. That brakes hard but can be slow to step out of. Shorten it a little. Drills: stop-and-turn.",
  },
  kneeAngle: {
    low: "A very deep knee bend at the turn is slow to push out of. Turn a little higher. Drills: stop-and-turn.",
    high: 'An upright turn with a straight knee: the body is high and unstable. Get low: bend the knee and drop the hips. Cue: "low and wide". Drills: stop-and-turn, lunges, Bulgarian split squats, side jump-and-hold.',
  },
  lean: {
    low: 'The body still leans into the run at the turn, so it must swing round before it can go. Lean back over the turn foot as you brake. Cue: "shoulders over the turn foot". Drills: sprint-and-stop, stop-and-turn.',
    high: "A big lean towards the way back at the turn. Fine if the feet keep their grip. If they slip, stay a little more upright.",
  },
  exitLean: {
    low: 'Too upright in the first steps out. Push out low, with a forward lean as in a sprint start. Cue: "push the ground back". Drills: falling starts, wall lean accelerations, side shuffle and go.',
    high: "A very big forward lean out of the turn. Fine if the feet keep up. If the athlete stumbles, stay a little taller.",
  },
  exitStepRate: {
    low: 'Slow first steps out of the turn. Cue: "quick feet out". Drills: quick step line drills, side shuffle and go, falling starts.',
  },
};

// Rough 505 times in s [lo, hi] up to this age, for Male, Female and no sex given. Lower is better; lo is very fast.
// From team-sport data: tune with your coach.
const BY_AGE = [
  [11, { Male: [2.6, 3.2], Female: [2.7, 3.3], any: [2.6, 3.3] }],
  [13, { Male: [2.45, 3.0], Female: [2.6, 3.1], any: [2.45, 3.1] }],
  [15, { Male: [2.3, 2.8], Female: [2.5, 3.0], any: [2.3, 2.95] }],
  [17, { Male: [2.2, 2.7], Female: [2.4, 2.9], any: [2.2, 2.85] }],
  [Infinity, { Male: [2.1, 2.6], Female: [2.3, 2.8], any: [2.1, 2.75] }],
];
const BY_LEVEL = { Representative: 0.96, Elite: 0.92 }; // trained athletes turn faster: the time times this

// The targets for a profile: the 505 time from the age, the sex and the level, the braking step from the height,
// the rest rough and the same for all;
// or the profile's own (turnTargets). when: the date for the age.
export function turnTargets(profile = {}, when = new Date()) {
  const [, bySex] = BY_AGE.find(([max]) => (ageOf(profile, when) ?? 99) < max + 1); // no age = an adult
  const [lo, hi] = (bySex[profile.sex] ?? bySex.any).map((v) => +(v * (BY_LEVEL[profile.level] ?? 1)).toFixed(2));
  return withOwn(
    {
      seconds: { lo, hi, noMin: true }, // less is always better: see score in sprint.js
      stopSeconds: { lo: 0.2, hi: 0.5, noMin: true }, // the time below 1 m/s
      contactMs: { lo: 200, hi: 400 },
      placementCm: sized(profile, 30, 70),
      kneeAngle: { lo: 100, hi: 135 }, // 180 = straight
      lean: { lo: 0, hi: 30 }, // + = towards the way back
      exitLean: { lo: 30, hi: 55 },
      exitStepRate: { lo: 3.2, hi: 4.5, noMax: true },
    },
    profile.turnTargets,
  );
}

// The scores of a 505 (see ratings in targets.js). targets: from turnTargets().
export function turnRatings(r, targets) {
  const values = {
    seconds: r.seconds,
    stopSeconds: r.stopSeconds,
    contactMs: r.plant?.contactMs,
    placementCm: r.braking?.placementCm,
    kneeAngle: r.plant?.kneeAngle,
    lean: r.plant?.lean,
    exitLean: r.exit?.lean,
    exitStepRate: r.exit?.stepRate,
  };
  return ratings(values, TURN_TARGETS, targets, TURN_CATEGORIES);
}
