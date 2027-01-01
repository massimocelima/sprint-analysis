// The flying 10 m: top speed, from a side-on video with a still camera.
// The athlete runs in at full speed and keeps going past cone A and cone B, 10 m apart.
// frames: [{ t, p }] as in sprint.js. cones: two { x, y } in pixels, at the bottom of the cones, in either order.
// The steps and the technique come from the sprint analysis (sprint.js), for the steps between the cones.
import { analyse } from "./sprint.js";
import { ageOf, ratings, sized, withOwn } from "./targets.js";

export const FLYING_METRES = 10;
const SMOOTH_SECS = 0.04; // s, real time, each side: calms pose jitter in the hips
const SPEEDING_UP = 0.05; // the last 5 m this much faster than the first 5 m = not yet at top speed
const SPEEDS = [4, 12.5]; // m/s: outside this, the cones are not 10 m apart (the world record is about 12.4)

// The top speed numbers that have a target. A target is { lo, hi }: see flyingTargets.
export const FLYING_TARGETS = {
  seconds: { label: "Flying 10 m", unit: "s", issue: "A slow flying 10 m" },
  contactMs: {
    label: "Ground contact",
    unit: "ms",
    issue: "Long contacts: soft ankles, or the foot lands too far ahead",
  },
  flightMs: { label: "Time in the air", unit: "ms", issue: "Short flights: little push into the ground" },
  stepFreq: { label: "Step frequency", unit: "steps/s", issue: "Slow leg turnover" },
  stepLength: { label: "Step length", unit: "m", issue: "Short steps, or overstriding" },
  symmetry: { label: "Left/right difference", unit: "%", issue: "One leg does more than the other" },
  footPlacementCm: {
    label: "Foot placement",
    unit: "cm",
    issue: "Overstriding: the foot lands far ahead and brakes",
  },
  shinToGround: { label: "Shin to the ground", unit: "°", issue: "Reaching out, or landing as in acceleration" },
  kneeTouchdown: { label: "Knee at touchdown", unit: "°", issue: "A soft knee, or a straight leg reaching out" },
  torso: { label: "Trunk lean", unit: "°", issue: "Leaning too far forward, or back" },
  bounceCm: { label: "Bounce", unit: "cm", issue: "Pushing up instead of forward" },
  kneeDrive: { label: "Thigh drive", unit: "°", issue: "Low knees: weak front-side mechanics" },
  recovery: { label: "Heel recovery", unit: "°", issue: "The heel swings low and long behind" },
  elbow: { label: "Elbow angle", unit: "°", issue: "Arms too straight or too bent" },
};
export const FLYING_CATEGORIES = {
  Speed: ["seconds"],
  Rhythm: ["contactMs", "flightMs", "stepFreq", "stepLength", "symmetry"],
  "Body position": ["footPlacementCm", "shinToGround", "kneeTouchdown", "torso", "bounceCm"],
  "Leg action": ["kneeDrive", "recovery"],
  Arms: ["elbow"],
};

// Drills for top speed. slug: the drill's page in lib/drills.js (optional). for: the numbers it helps.
export const FLYING_DRILLS = [
  {
    name: "Flying sprints",
    slugs: ["flying-sprints"],
    trains: "Top speed itself",
    cue: "Tall, loose, fast",
    for: ["seconds"],
  },
  {
    name: "A-march and A-skip",
    slugs: ["a-march", "a-skip"],
    trains: "Thigh drive and front-side mechanics",
    cue: "Step over the opposite knee",
    for: ["kneeDrive"],
  },
  {
    name: "Dribbles",
    slugs: ["ankle-dribbles"],
    trains: "Heel recovery and striking under the hips",
    cue: "Heel to hip, foot down under you",
    for: ["recovery", "footPlacementCm"],
  },
  {
    name: "Straight-leg bounds",
    slugs: ["straight-leg-bounds"],
    trains: "A stiff leg at touchdown",
    cue: "Paw the ground back",
    for: ["kneeTouchdown", "shinToGround"],
  },
  {
    name: "Pogo jumps",
    slugs: ["pogo-jumps"],
    trains: "Ankle stiffness and short contacts",
    cue: "Toes up, minimal ground time",
    for: ["contactMs", "flightMs"],
  },
  {
    name: "Fast leg",
    slugs: ["fast-leg"],
    trains: "Quick leg turnover",
    cue: "Heel up, knee up, strike down",
    for: ["stepFreq", "recovery"],
  },
  {
    name: "Wicket runs",
    slugs: ["wicket-runs"],
    trains: "Rhythm, posture and cleaning up overstriding",
    cue: "Run tall, strike down",
    for: ["stepFreq", "stepLength", "torso", "footPlacementCm", "bounceCm"],
  },
];

// What to work on when a number is below (low) or above (high) its target, as FIXES in sprint.js. Edit freely.
export const FLYING_FIXES = {
  seconds: {
    high: "A slow flying 10 m. Look at the other numbers to see what holds the speed back: the steps, the body position or the legs. Sprint at full speed when fresh, with long rests. Drills: flying sprints, wicket runs, A-skips, bounding.",
  },
  contactMs: {
    low: "Very short contacts are fine when the speed is high. If the steps are short too, push a little harder into the ground.",
    high: 'Long contacts at top speed often come from soft ankles, or a foot that lands too far ahead. Cue: "hot ground", "stiff ankles", "strike down under the hips". Drills: pogo jumps, ankle dribbles, A-skips.',
  },
  flightMs: {
    low: "Little time in the air: the push into the ground is short or soft. Push down hard under the hips. Drills: bounding, pogo jumps, wicket runs.",
    high: 'Long flights can mean jumping up instead of running forward. Cue: "run tall, push back, not up". Drills: wicket runs.',
  },
  stepFreq: {
    low: 'Slow leg turnover. Cue: "quick off the ground", "step over the opposite knee". Drills: fast-leg drills, A-skips, wicket runs with gaps a little shorter.',
    high: "Very fast turnover with short steps: wheels spinning. Push harder into the ground for longer steps. Drills: bounding, wicket runs with longer gaps.",
  },
  stepLength: {
    low: "Short steps: little push in each step. Drills: bounding, wicket runs, hill sprints. Strength: single-leg work.",
    high: 'Long steps can mean reaching out in front (overstriding). Check the foot placement. Cue: "strike down under the hips". Drills: wicket runs.',
  },
  symmetry: {
    high: "One leg does more work than the other. Check for an old injury or a weaker side. Drills: split squats, one-leg kettlebell deadlifts and single-leg bounds, extra sets on the weak side.",
  },
  footPlacementCm: {
    low: "The foot lands under or behind the hips. That is rare at top speed: check the cones and that the camera is side-on.",
    high: 'Overstriding: the foot lands far ahead of the hips and brakes every step. Cue: "strike down and back under the hips". Drills: wicket runs, A-skips, straight-leg bounds.',
  },
  shinToGround: {
    low: 'The knee is ahead of the ankle at touchdown, as in acceleration. At top speed the shin is near upright. Cue: "run tall". Drills: wicket runs.',
    high: 'The shin tilts far back: the foot lands well ahead of the knee, which brakes. Cue: "paw the ground back". Drills: straight-leg bounds, dribbles.',
  },
  kneeTouchdown: {
    low: 'The knee is quite bent as the foot lands, so the leg gives and the hips sink. Cue: "stiff leg, paw the ground back". Drills: straight-leg bounds, pogo jumps.',
    high: 'A nearly straight knee at touchdown means the foot reaches out in front, which brakes. Cue: "strike down under the hips". Drills: dribbles, wicket runs.',
  },
  elbow: {
    low: "Elbows held tight make the arm swing short. Let the arm open a little behind the body. Drill: arm swings.",
    high: 'Straight arms swing slowly. Keep about 90°. Cue: "hammer down and back". Drill: arm swings.',
  },
  torso: {
    low: 'Leaning back at top speed. Then the foot lands too far ahead. Cue: "tall, hips forward, chest proud". Drills: A-marches, wicket runs.',
    high: 'Still leaning forward at top speed. Stand tall once you are up to speed. Cue: "run tall", "hips high". Drills: wicket runs, A-marches, flying sprints.',
  },
  bounceCm: {
    high: 'Bouncing sends force up instead of forward. Cue: "push back, not up", and keep the head level. Drills: wicket runs, fast A-skips.',
  },
  kneeDrive: {
    low: 'Low knees: the thigh does not come up in front, so the next strike is weak. Cue: "knee up, step over the opposite knee". Drills: A-marches, A-skips, wall drives.',
    high: 'A very high knee lift can slow the leg on its way down. Cue: "knee forward, then strike down fast". Drills: fast-leg drills.',
  },
  recovery: {
    high: 'The heel stays low and swings long behind the body, which is slow. Fold the leg: heel up under the hips. Cue: "heel to the hip, step over the knee". Drills: ankle dribbles, fast-leg drills, A-skips.',
  },
};

// Rough flying 10 m times in s [lo, hi] up to this age, for Male and Female. Lower is better; lo is very fast.
// From top speeds in research: boys 6.3 m/s at 11 years to 8.3 m/s at 18 (Bleeker 2025), male college team players
// 8.8 ± 0.5 m/s (Clark 2025), female league players 7.4 to 7.9 m/s (Savolainen 2025), and 1.24 ± 0.05 s for female
// internationals (Manson 2021). The times of younger girls are a guess: tune with your coach.
const BY_AGE = [
  [11, { Male: [1.46, 1.65], Female: [1.5, 1.7] }],
  [13, { Male: [1.38, 1.57], Female: [1.42, 1.62] }],
  [15, { Male: [1.25, 1.4], Female: [1.36, 1.52] }],
  [17, { Male: [1.2, 1.33], Female: [1.32, 1.44] }],
  [Infinity, { Male: [1.12, 1.25], Female: [1.29, 1.4] }],
];
// time: the time times this. The rest: the easy end of the step targets. The elite ones are from sprinters: contacts of
// about 80-100 ms, flights of about 120 ms, 4.6 ± 0.2 steps/s. Team players have longer contacts and shorter flights,
// so the lower levels get more room: rough guesses. stepLength is × the height.
const BY_LEVEL = {
  Beginner: { time: 1, contactMs: 140, flightMs: 90, stepFreq: 4, stepLength: 1 },
  Representative: { time: 0.96, contactMs: 125, flightMs: 95, stepFreq: 4.2, stepLength: 1.05 },
  Elite: { time: 0.92, contactMs: 110, flightMs: 100, stepFreq: 4.4, stepLength: 1.1 },
};

// The targets for a profile: the time from the age, the sex and the level, the steps from the level (and the height for
// the step length: null without one), the foot placement and the bounce from the height, the angles the same for all; or
// the profile's own (flyingTargets).
// when: the date for the age.
export function flyingTargets(profile = {}, when = new Date()) {
  const [, bySex] = BY_AGE.find(([max]) => (ageOf(profile, when) ?? 99) < max + 1); // no age = an adult
  const [lo, hi] = bySex[profile.sex] ?? [bySex.Male[0], bySex.Female[1]]; // no sex = both
  const level = BY_LEVEL[profile.level] ?? BY_LEVEL.Beginner;
  const metres = (x) => +((x * profile.heightCm) / 100).toFixed(2);
  return withOwn(
    {
      seconds: { lo: +(lo * level.time).toFixed(2), hi: +(hi * level.time).toFixed(2), noMin: true },
      contactMs: { lo: 80, hi: level.contactMs },
      flightMs: { lo: level.flightMs, hi: 140 },
      stepFreq: { lo: level.stepFreq, hi: 5 },
      stepLength: profile.heightCm ? { lo: metres(level.stepLength), hi: metres(1.35) } : null,
      symmetry: { lo: 0, hi: 10, noMin: true },
      footPlacementCm: sized(profile, 0, 35),
      shinToGround: { lo: 88, hi: 100 }, // 90 = upright; more = the foot ahead of the knee. Sprinters: 5 ± 3° past upright
      kneeTouchdown: { lo: 145, hi: 160 }, // sprinters: 152 ± 6°
      torso: { lo: 0, hi: 8 }, // seniors 0–5°, sub-elite 5–10°
      bounceCm: { ...sized(profile, 0, 7), noMin: true },
      kneeDrive: { lo: 65, hi: 85 }, // from straight down; sprinters: 70 ± 5°
      recovery: { lo: 0, hi: 40, noMin: true }, // tightest swing knee; sprinters: 32 ± 6°
      elbow: { lo: 75, hi: 115 }, // about 90°
    },
    profile.flyingTargets,
  );
}

// The scores of a flying 10 m (see ratings in targets.js). The targets use the height on the day of the test.
export function flyingRatings(r, profile) {
  const targets = flyingTargets({ ...profile, heightCm: r.heightCm ?? profile?.heightCm });
  return ratings({ seconds: r.seconds, ...r.steps, ...r.technique }, FLYING_TARGETS, targets, FLYING_CATEGORIES);
}

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { seconds, speed, firstHalf, secondHalf, speedingUp, fits, at, steps, technique, stride, pxPerM, runsLeft }, or null when the hips do not
// pass both cones. at: video time at cone A. steps and technique: see between(); null when no step is found.
// heightCm: the athlete's height, for the scale if the cones do not fit.
export function analyseFlying(raw, { slowMo = 1, cones, heightCm = 175 }) {
  if (raw.length < 10 || cones?.length !== 2) return null;
  const t = raw.map((f) => f.t);
  const real = (videoSecs) => videoSecs / slowMo;
  const gaps = t
    .slice(1)
    .map((x, i) => x - t[i])
    .sort((a, b) => a - b);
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
  const sprint = analyse(raw, { slowMo, cones, heightCm }); // for the steps; the arms over all steps up to cone B
  const [firstHalf, secondHalf] = [real(at5 - at0), real(at10 - at5)];
  const speed = FLYING_METRES / seconds; // m/s
  return {
    seconds,
    speed,
    firstHalf,
    secondHalf,
    speedingUp: secondHalf < (1 - SPEEDING_UP) * firstHalf,
    fits: speed >= SPEEDS[0] && speed <= SPEEDS[1],
    at: at0,
    heightCm,
    ...between(sprint?.steps ?? [], at0, at10, sprint?.metrics.elbow.value ?? null),
    stride: strideOf(sprint?.steps ?? [], at0, at10),
    pxPerM: sprint?.pxPerM, // the scale and the direction, for the lines on the pictures
    runsLeft: sprint?.runsLeft,
  };
}

// The stride for the pictures: the one nearest to the middle of the 10 m that the video shows from the touchdown to the knee
// drive. { side, times: { touchdown, toeOff, recovery, kneeDrive } (video s), and its own numbers, named as in FLYING_TARGETS },
// or null.
function strideOf(steps, from, to) {
  const off = (s) => Math.abs(s.events.contact - (from + to) / 2);
  const [s] = steps
    .filter(
      ({ events: e }) =>
        e.contact >= from && e.contact <= to && e.toeOff != null && e.recovery != null && e.kneeDrive != null,
    )
    .sort((a, b) => off(a) - off(b));
  if (!s) return null;
  const { contact, toeOff, recovery, kneeDrive } = s.events;
  return {
    side: s.side,
    times: { touchdown: contact, toeOff, recovery, kneeDrive },
    footPlacementCm: s.footPlacement,
    shinToGround: 90 - s.shin,
    kneeTouchdown: s.kneeTouchdown,
    torso: s.torso,
    contactMs: s.contactTime,
    recovery: s.recovery,
    kneeDrive: s.kneeDrive,
  };
}

// The numbers of the steps that land from cone A to cone B (video times from and to), as averages.
// steps: { count, contactMs, flightMs, stepFreq, stepLength, sides: { contactMs, stepLength } of { left, right },
// symmetry (the bigger % difference between the legs, of the two) }.
// technique: at touchdown footPlacementCm (toe ahead of the hips), shinToGround (°: 90 = upright, more = the foot ahead
// of the knee), kneeTouchdown (hip-knee-ankle) and torso (° forward lean); in the swing kneeDrive (most thigh lift, °
// from straight down) and recovery (most knee bend, °); bounceCm (the hips up and down in a step); elbow (°).
function between(all, from, to, elbow) {
  const steps = all.filter((s) => s.events.contact >= from && s.events.contact <= to);
  if (!steps.length) return { steps: null, technique: null };
  const mean = (key, side) => {
    const v = steps
      .filter((s) => !side || s.side === side)
      .map((s) => s[key])
      .filter(Number.isFinite);
    return v.length ? avg(v) : null;
  };
  const sides = (key) => ({
    left: mean(key, "left"),
    right: mean(key, "right"),
  });
  const stepTime = mean("stepTime");
  const diffs = ["contactTime", "stepLength"].flatMap((key) => {
    const { left: l, right: r } = sides(key);
    return l != null && r != null ? [(100 * Math.abs(l - r)) / ((l + r) / 2)] : [];
  });
  return {
    steps: {
      count: steps.length,
      contactMs: mean("contactTime"),
      flightMs: mean("flightTime"),
      stepFreq: stepTime && 1 / stepTime,
      stepLength: mean("stepLength"),
      sides: {
        contactMs: sides("contactTime"),
        stepLength: sides("stepLength"),
      },
      symmetry: diffs.length ? Math.max(...diffs) : null,
    },
    technique: {
      footPlacementCm: mean("footPlacement"),
      shinToGround: mean("shin") == null ? null : 90 - mean("shin"),
      kneeTouchdown: mean("kneeTouchdown"),
      torso: mean("torso"),
      kneeDrive: mean("kneeDrive"),
      recovery: mean("recovery"),
      bounceCm: mean("verticalOsc"),
      elbow,
    },
  };
}
