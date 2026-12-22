// The flying 10 m: top speed, from a side-on video with a still camera.
// The athlete runs in at full speed and keeps going past cone A and cone B, 10 m apart.
// frames: [{ t, p }] as in sprint.js. cones: two { x, y } in pixels, at the bottom of the cones, in either order.
// The steps and the technique come from the sprint analysis (sprint.js), for the steps between the cones.
import { analyse, score } from "./sprint.js";

export const FLYING_METRES = 10;
const SMOOTH_SECS = 0.04; // s, real time, each side: calms pose jitter in the hips
const SPEEDING_UP = 0.05; // the last 5 m this much faster than the first 5 m = not yet at top speed
const SPEEDS = [4, 12.5]; // m/s: outside this, the cones are not 10 m apart (the world record is about 12.4)

// Top speed targets of the steps and the technique: label, unit, { lo, hi }, and what a number off target can mean.
// The step numbers are elite sprinter values from research, so team players often score lower. The others are rough
// guesses: tune them with your coach. stepLength is × the athlete's height.
export const FLYING_TARGETS = {
  contactMs: {
    label: "Ground contact",
    unit: "ms",
    lo: 80,
    hi: 110,
    issue: "Long contacts: soft ankles, or the foot lands too far ahead",
  }, // sprinters: about 80–100 ms
  flightMs: {
    label: "Time in the air",
    unit: "ms",
    lo: 100,
    hi: 140,
    issue: "Short flights: little push into the ground",
  }, // sprinters: about 120 ms
  stepFreq: {
    label: "Step frequency",
    unit: "steps/s",
    lo: 4.4,
    hi: 5,
    issue: "Slow leg turnover",
  }, // sprinters: 4.6 ± 0.2
  stepLength: {
    label: "Step length",
    unit: "m",
    lo: 1.1,
    hi: 1.35,
    issue: "Short steps, or overstriding",
  }, // × height
  symmetry: {
    label: "Left/right difference",
    unit: "%",
    lo: 0,
    hi: 10,
    noMin: true,
    issue: "One leg does more than the other",
  },
  footPlacementCm: {
    label: "Foot placement",
    unit: "cm",
    lo: 0,
    hi: 35,
    issue: "Overstriding: the foot lands far ahead and brakes",
  },
  // 90 = upright; more = the shin tilts back, the foot ahead of the knee. Sprinters: 5 ± 3° past upright.
  shinToGround: {
    label: "Shin to the ground",
    unit: "°",
    lo: 88,
    hi: 100,
    issue: "Reaching out, or landing as in acceleration",
  },
  kneeTouchdown: {
    label: "Knee at touchdown",
    unit: "°",
    lo: 145,
    hi: 160,
    issue: "A soft knee, or a straight leg reaching out",
  }, // sprinters: 152 ± 6°
  torso: {
    label: "Trunk lean",
    unit: "°",
    lo: 0,
    hi: 8,
    issue: "Leaning too far forward, or back",
  }, // seniors 0–5°, sub-elite 5–10°
  bounceCm: {
    label: "Bounce",
    unit: "cm",
    lo: 0,
    hi: 7,
    noMin: true,
    issue: "Pushing up instead of forward",
  },
  kneeDrive: {
    label: "Thigh drive",
    unit: "°",
    lo: 65,
    hi: 85,
    issue: "Low knees: weak front-side mechanics",
  }, // from straight down; sprinters: 70 ± 5°
  recovery: {
    label: "Heel recovery",
    unit: "°",
    lo: 0,
    hi: 40,
    noMin: true,
    issue: "The heel swings low and long behind",
  }, // tightest swing knee; sprinters: 32 ± 6°
  elbow: {
    label: "Elbow angle",
    unit: "°",
    lo: 75,
    hi: 115,
    issue: "Arms too straight or too bent",
  }, // about 90°
};
export const FLYING_CATEGORIES = {
  Rhythm: ["contactMs", "flightMs", "stepFreq", "stepLength", "symmetry"],
  "Body position": ["footPlacementCm", "shinToGround", "kneeTouchdown", "torso", "bounceCm"],
  "Leg action": ["kneeDrive", "recovery"],
  Arms: ["elbow"],
};

// Drills for top speed. slug: the drill's page in lib/drills.js (optional). for: the numbers it helps.
export const FLYING_DRILLS = [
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
    high: "One leg does more work than the other. Check for an old injury or a weaker side. Drills: split squats and single-leg bounds, extra sets on the weak side.",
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
    high: 'Still leaning forward at top speed. Stand tall once you are up to speed. Cue: "run tall", "hips high". Drills: wicket runs, A-marches.',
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

// The target of one number, or null: stepLength needs heightCm.
export function flyingTarget(key, heightCm) {
  const { lo, hi, noMin } = FLYING_TARGETS[key];
  if (key !== "stepLength") return { lo, hi, noMin };
  return heightCm ? { lo: (lo * heightCm) / 100, hi: (hi * heightCm) / 100 } : null;
}

// The scores of one result, as on the sprint page: { metrics: { key: { label, unit, issue, value, target, score } },
// categories: [{ name, score }], overall }. A score is 0 to 100, null when not measured.
export function flyingRatings(r) {
  const values = { ...r.steps, ...r.technique };
  const metrics = Object.fromEntries(
    Object.entries(FLYING_TARGETS).map(([key, info]) => {
      const target = flyingTarget(key, r.heightCm);
      const value = values[key] ?? null;
      return [key, { ...info, value, target, score: target && score(value, target) }];
    }),
  );
  const mean = (xs) => {
    const v = xs.filter(Number.isFinite);
    return v.length ? Math.round(avg(v)) : null;
  };
  const categories = Object.entries(FLYING_CATEGORIES).map(([name, keys]) => ({
    name,
    score: mean(keys.map((k) => metrics[k].score)),
  }));
  return { metrics, categories, overall: mean(categories.map((c) => c.score)) };
}

const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { seconds, speed, firstHalf, secondHalf, speedingUp, fits, at, steps, technique }, or null when the hips do not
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
