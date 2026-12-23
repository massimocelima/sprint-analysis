// The shooting test: hard shots with one foot, from a side-on video with a still camera on the side of that foot.
// The ball lies at the first flat cone, and the shot goes along the line to the second one, 3 m on.
// The app finds each kick and the body from the joints. It cannot see the ball: the user taps it in 2 pictures.
// frames: [{ t, p }] as in sprint.js. cones: [ball, 3 m]: { x, y } in pixels, at the ground, in this order.
import { ageOf, ratings, withOwn } from "./targets.js";
import { jointAngle, SIDES, smooth, unswapLegs } from "./sprint.js";

export const SHOT_METRES = 3;
const OTHER = { left: "right", right: "left" };
const SMOOTH_SECS = 1 / 120; // s, real time, each side: more would blur the kick
const SPEED_SECS = 0.02; // s, real time, each side: for the speed of the foot
const BALL = 0.11; // m: the radius of the ball. The middle of the foot is this far behind the middle of the ball at contact
const KICK_SPEED = 5; // m/s: a slower foot that passes the ball is a walk or a dribble
const REST = 1.5; // s, real time: two kicks are further apart than this
const PLANT_SECS = 0.03; // s before the contact: the standing foot is on the ground
const SWING_SECS = 0.4; // s before the contact: the swing back
const SPEEDS = [15, 160]; // km/h: outside this, a tap or a cone is wrong

// When to tap the ball, in s after the contact. A ball of 110 km/h goes 2.7 m in the last one.
export const TAP_SECS = [0.02, 0.09];

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const mean = (xs) => {
  const v = xs.filter(Number.isFinite);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
};
const deg = (r) => (r * 180) / Math.PI;
const bend = (...joints) => 180 - jointAngle(...joints); // 0 = straight

// The frames, calmed, and the scale. null when there is too little to work with.
function prepare(raw, { slowMo = 1, cones }) {
  if (raw.length < 10 || cones?.length !== 2) return null;
  const [a, b] = cones;
  const dir = Math.sign(b.x - a.x);
  const pxPerM = Math.abs(b.x - a.x) / SHOT_METRES;
  if (!pxPerM) return null;
  const gaps = raw
    .slice(1)
    .map((f, i) => f.t - raw[i].t)
    .sort((x, y) => x - y);
  const frameSecs = gaps[Math.floor(gaps.length / 2)] / slowMo;
  const near = (secs) => Math.max(1, Math.round(secs / frameSecs)); // frames
  const frames = smooth(unswapLegs(raw), near(SMOOTH_SECS));
  const past = (q) => (dir * (q.x - a.x)) / pxPerM; // m past the ball
  return { frames, near, past, dir, pxPerM };
}

// The kicks with this foot: [{ at (video s of the contact), frame (the last one before it) }].
// The foot passes the back of the ball, fast, towards the second cone.
export function findKicks(raw, { slowMo = 1, cones, side }) {
  const found = prepare(raw, { slowMo, cones });
  if (!found) return [];
  const { frames, near, past } = found;
  const foot = frames.map(({ p }) => past(mid(p[SIDES[side].ankle], p[SIDES[side].toe])));
  const w = near(SPEED_SECS);
  const kicks = [];
  for (let i = 1; i < frames.length; i++) {
    if (!(foot[i - 1] < -BALL && foot[i] >= -BALL)) continue;
    const [from, to] = [Math.max(0, i - w), Math.min(frames.length - 1, i + w)];
    const speed = ((foot[to] - foot[from]) * slowMo) / (frames[to].t - frames[from].t);
    if (speed < KICK_SPEED) continue;
    const [t0, t1] = [frames[i - 1].t, frames[i].t];
    const at = t0 + ((-BALL - foot[i - 1]) / (foot[i] - foot[i - 1])) * (t1 - t0);
    const last = kicks.at(-1);
    if (last && at - last.at < REST * slowMo) {
      if (speed > last.speed) kicks.pop();
      else continue;
    }
    kicks.push({ at, frame: i - 1, speed });
  }
  return kicks.map(({ at, frame }) => ({ at, frame }));
}

// balls: { [at of the kick]: [{ t, x, y }, { t, x, y }] }: the middle of the ball in 2 pictures, in video s and pixels.
// Gives null when the ball is not tapped for any kick, else { ballKmh, launch (of the fastest shot), plantCm, plantKnee,
// lean, backswing (the averages of the shots), count, fits, at, times: { backswing, contact } (of the fastest shot),
// shots: [{ at, ballKmh, launch, plantCm, plantKnee, lean, backswing }], side, pxPerM, runsLeft (it goes to the left) }.
// times.contact: the last picture before the contact, where the body is measured.
// launch: degrees that the ball goes up. plantCm: how far the middle of the standing foot is behind the middle of the
// ball; - = in front. plantKnee, backswing: how much the standing and the kicking knee bend, 0 = straight. lean: how
// far the body leans back at the contact; - = over the ball. fits: false when the ball speed cannot be right.
export function analyseShot(raw, { slowMo = 1, cones, side, balls = {} }) {
  const found = prepare(raw, { slowMo, cones });
  if (!found) return null;
  const { frames, near, past, dir, pxPerM } = found;
  const [kick, stand] = [SIDES[side], SIDES[OTHER[side]]];

  const shots = findKicks(raw, { slowMo, cones, side })
    .filter(({ at }) => balls[at]?.length === 2)
    .map(({ at, frame }) => {
      const [one, two] = balls[at].toSorted((x, y) => x.t - y.t);
      const secs = (two.t - one.t) / slowMo;
      const { p } = frames[frame];
      const [hip, shoulder] = [mid(p[kick.hip], p[stand.hip]), mid(p[kick.shoulder], p[stand.shoulder])];
      const planted = frames.slice(Math.max(0, frame - near(PLANT_SECS)), frame + 1);
      const swing = frames.slice(Math.max(0, frame - near(SWING_SECS)), frame + 1);
      const knee = (f) => bend(f.p[kick.hip], f.p[kick.knee], f.p[kick.ankle]);
      const back = swing.reduce((x, y) => (knee(y) > knee(x) ? y : x));
      return {
        at,
        ballKmh: secs > 0 ? (3.6 * Math.hypot(two.x - one.x, two.y - one.y)) / pxPerM / secs : null,
        launch: deg(Math.atan2(one.y - two.y, dir * (two.x - one.x))),
        plantCm: -100 * mean(planted.map((f) => past(mid(f.p[stand.heel], f.p[stand.toe])))),
        plantKnee: bend(p[stand.hip], p[stand.knee], p[stand.ankle]),
        lean: deg(Math.atan2(-dir * (shoulder.x - hip.x), hip.y - shoulder.y)),
        backswing: knee(back),
        times: { backswing: back.t, contact: frames[frame].t },
      };
    });
  if (!shots.length) return null;
  const best = shots.reduce((x, y) => (y.ballKmh > x.ballKmh ? y : x));
  const of = (key) => mean(shots.map((s) => s[key]));
  return {
    ballKmh: best.ballKmh,
    launch: best.launch,
    plantCm: of("plantCm"),
    plantKnee: of("plantKnee"),
    lean: of("lean"),
    backswing: of("backswing"),
    count: shots.length,
    fits: best.ballKmh >= SPEEDS[0] && best.ballKmh <= SPEEDS[1],
    at: best.at,
    times: best.times,
    shots: shots.map(({ times, ...s }) => s),
    side, // these 3 are for the lines on the pictures
    pxPerM,
    runsLeft: dir < 0,
  };
}

// The numbers of a shooting test that have a target.
export const SHOT_TARGETS = {
  ballKmh: { label: "Ball speed", unit: "km/h", issue: "A slow ball" },
  plantCm: { label: "Standing foot behind the ball", unit: "cm", issue: "The standing foot is not next to the ball" },
  plantKnee: { label: "Standing knee bend", unit: "°", issue: "The standing knee is too straight or bends too much" },
  lean: { label: "Lean back", unit: "°", issue: "The body leans too far at the kick" },
  backswing: { label: "Swing back", unit: "°", issue: "A short swing back" },
};
export const SHOT_CATEGORIES = {
  "Ball speed": ["ballKmh"],
  "Standing leg": ["plantCm", "plantKnee"],
  "Body and swing": ["lean", "backswing"],
};
export const SHOT_FIXES = {
  ballKmh: {
    low: 'A slow ball. Fix the technique first: it gives speed for free. Then make the legs more powerful. Cue: "swing fast, kick through the ball". Drills: one-step shots, jump squats, knee lifts with a band.',
  },
  plantCm: {
    low: 'The standing foot lands in front of the ball, so the leg cannot swing freely. Put it next to the ball, or a little behind. Cue: "foot next to the ball". Drills: plant-and-freeze, one-step shots.',
    high: 'The standing foot lands far behind the ball, so the leg must reach. That costs speed, and the ball goes up. Make the last step longer. Cue: "foot next to the ball". Drills: plant-and-freeze, one-step shots.',
  },
  plantKnee: {
    low: 'The standing leg is almost straight, so the body is high and stiff. Bend the knee a little as the foot lands. Cue: "soft knee". Drills: plant-and-freeze, lunges.',
    high: 'The standing knee bends a lot, so the leg gives way and speed is lost. This leg needs more strength. Cue: "strong standing leg". Drills: Bulgarian split squats, lunges, plant-and-freeze.',
  },
  lean: {
    low: 'The body is over the ball. That keeps the shot low, but it can stop a full swing. Cue: "chest up, then swing". Drills: plant-and-freeze, one-step shots.',
    high: 'The body leans far back at the kick, so the ball goes high. Cue: "chest over the ball". Drills: low drives, plant-and-freeze, one-step shots.',
  },
  backswing: {
    low: 'The knee bends little in the swing back, so the foot has a short way to get fast. Cue: "heel to the bottom, then snap". Drills: plant-and-freeze, one-step shots, Bulgarian split squats.',
  },
};

// Rough ball speeds in km/h [lo, hi] up to this age, for Male, Female and no sex given. Made lower than what studies
// found, because they tested academy and elite players: boys of 13: 75, boys of 14 to 19: 90 to 111, women: 77, men: 91.
// There is little about girls, so those are a guess.
const BY_AGE = [
  [11, { Male: [40, 55], Female: [35, 50], any: [36, 54] }],
  [13, { Male: [52, 68], Female: [45, 60], any: [46, 66] }],
  [15, { Male: [65, 82], Female: [52, 67], any: [54, 80] }],
  [17, { Male: [72, 90], Female: [56, 72], any: [58, 87] }],
  [Infinity, { Male: [75, 95], Female: [58, 75], any: [60, 92] }],
];
const BY_LEVEL = { Representative: 1.1, Elite: 1.2 };

// The targets for a profile: the ball speed from the age, the sex and the level, the rest rough and the same for all;
// or the profile's own (shotTargets). when: the date for the age.
export function shotTargets(profile = {}, when = new Date()) {
  const [, bySex] = BY_AGE.find(([max]) => (ageOf(profile, when) ?? 99) < max + 1); // no age = an adult
  const [lo, hi] = (bySex[profile.sex] ?? bySex.any).map((v) => Math.round(v * (BY_LEVEL[profile.level] ?? 1)));
  return withOwn(
    {
      ballKmh: { lo, hi, noMax: true },
      plantCm: { lo: 0, hi: 20 }, // studies: 5 to 14 cm behind
      plantKnee: { lo: 15, hi: 45 }, // studies: about 26
      lean: { lo: 0, hi: 20 }, // studies: 3 to 13
      backswing: { lo: 85, hi: 120, noMax: true }, // a guess
    },
    profile.shotTargets,
  );
}

// The scores of a shooting test (see ratings in targets.js). targets: from shotTargets().
export const shotRatings = (r, targets) => ratings(r, SHOT_TARGETS, targets, SHOT_CATEGORIES);

// The fastest shot of each foot, and how much slower the slower foot is. tests: [{ side, result }].
export function footDifference(tests) {
  const best = (side) => {
    const all = tests.filter((t) => t.side === side).map((t) => t.result.ballKmh);
    return all.length ? Math.max(...all) : null;
  };
  const [left, right] = [best("left"), best("right")];
  if (!left || !right) return { left, right, diffPct: null, slower: null };
  return {
    left,
    right,
    diffPct: (100 * Math.abs(left - right)) / Math.max(left, right),
    slower: left < right ? "left" : "right",
  };
}
