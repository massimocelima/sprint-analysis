import { fmt } from "./coachPayload.js";
import { BRIDGE_CATEGORIES, BRIDGE_FIXES, bridgeRatings } from "./bridge.js";
import { ALL, drillPage } from "./drills.js";
import { DROP_CATEGORIES, DROP_FIXES, dropRatings } from "./drop.js";
import { FLYING_CATEGORIES, FLYING_FIXES, flyingRatings } from "./flying.js";
import { HOP_FIXES } from "./hop.js";
import { safeFor, soreIn } from "./profile.js";
import { ONE_LEG_CATEGORIES, ONE_LEG_FIXES, oneLegRatings, worseLeg } from "./oneLeg.js";
import { JUMP_CATEGORIES, JUMP_FIXES, jumpRatings } from "./jump.js";
import { LONG_JUMP_CATEGORIES, LONG_JUMP_FIXES, longJumpRatings } from "./longJump.js";
import { CATEGORIES, FIXES } from "./sprint.js";
import { REPEAT_CATEGORIES, REPEAT_FIXES, repeatRatings } from "./repeat.js";
import { SHOT_CATEGORIES, SHOT_FIXES, shotRatings } from "./shot.js";
import { TURN_CATEGORIES, TURN_FIXES, turnRatings } from "./turn.js";

// The coaching feedback: the top 3 things to work on, from the scores and the fix texts. No AI.

// The name of each fault, for a metric below (low) or above (high) its target.
export const TITLES = {
  torso: { low: "Upright too early", high: "Leaning too far" },
  torsoRise: { low: "The body sinks instead of rising", high: "Coming up too fast" },
  head: { low: "Chin on the chest", high: "Head tips back" },
  bodyLine: { low: "Trunk more upright than the push", high: "Bent at the hips" },
  shin: { low: "Pushing up, not back", high: "Shin too flat" },
  kneeDrive: { low: "Low knee lift", high: "Knees too high" },
  footPlacement: { low: "Feet land too far behind", high: "Overstriding" },
  footStrike: { low: "Landing too high on the toes", high: "Landing on the heel" },
  toesUp: { low: "Toes pulled up too hard", high: "Toes point down in the air" },
  hipExt: { low: "The push ends too early" },
  kneeExt: { low: "The knee stays bent in the push" },
  ankleExt: { low: "The ankle does not finish the push", high: "The foot points too hard" },
  armSwing: { low: "Short arm swing", high: "Arm swing too big" },
  elbow: { low: "Elbows too tight", high: "Arms too straight" },
  contactTime: { low: "Push too short", high: "Too long on the ground" },
  stepFreq: { low: "Slow first steps", high: "Steps too quick" },
  stepLength: { low: "Short steps", high: "Steps too long" },
  verticalOsc: { high: "Too much bounce" },
  symmetry: { high: "One leg does more work" },
  recovery: { low: "The heel kicks up behind", high: "The leg swings through too straight" },
};

// How much a fault costs in the first 10 m: 1 is the most. Rough guesses: tune with your coach. Not here = 1.
const WEIGHT = {
  kneeDrive: 0.9,
  contactTime: 0.9,
  stepFreq: 0.9,
  stepLength: 0.8,
  symmetry: 0.8,
  footStrike: 0.8,
  kneeExt: 0.8,
  ankleExt: 0.7,
  toesUp: 0.7,
  recovery: 0.7,
  verticalOsc: 0.7,
  armSwing: 0.7,
  elbow: 0.6,
  head: 0.6,
};

// The drills in drills.json help the usual fault of a metric: A-march lifts low knees. For these faults the metric is
// off the other way, so only the drills that the fix text names are right.
const OTHER_WAY = new Set([
  "torso high",
  "torsoRise low",
  "shin high",
  "kneeDrive high",
  "footPlacement low",
  "footStrike low",
  "toesUp low",
  "recovery low",
  "ankleExt high",
  "contactTime low",
  "stepFreq high",
  "stepLength high",
]);

// The drills for a fault, best first: the ones that its fix text names, then (if tagged) the ones with this metric.
export function drillsFor(key, side, fixes = FIXES, tagged = true) {
  const [, named = ""] = fixes[key][side].split(/Drills?: /);
  const pages = named.split(/, |\. | and /).map(drillPage);
  return [
    ...new Set([
      ...pages.map((href) => ALL.find((d) => d.href === href)).filter(Boolean),
      ...(!tagged || OTHER_WAY.has(`${key} ${side}`)
        ? []
        : ALL.filter((d) => !d.onlyWhenNamed && d.metrics.includes(key))),
    ]),
  ];
}

// The drills that fit the profile: not one that loads a sore place. None for the equipment = all of them, so that there is an idea.
export function fitDrills(drills, { equipment, limits } = {}) {
  const sore = soreIn(limits);
  const can = (d) => !d.equipment || d.equipment.some((e) => equipment?.includes(e));
  const fits = drills.filter((d) => safeFor(d, sore));
  return fits.some(can) ? fits.filter(can) : fits;
}

// "Torso angle (steps 1–4)" -> "torso angle". A word in capitals keeps them: "RSI-modified".
const plain = (label) => label.replace(/ \(.*/, "").replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase());
const capital = (text) => text[0].toUpperCase() + text.slice(1);

export const severityOf = (cost) => (cost >= 0.6 ? "high" : cost >= 0.35 ? "medium" : "low");

// A fault that does not get better gets the next drill. The ones it had go to the end. past: from trends() in history.js.
export const nextDrills = (drills, past) => {
  const n = (past?.tries ?? 0) % (drills.length || 1);
  return [...drills.slice(n), ...drills.slice(0, n)];
};
// The note when each drill for a fault loads a sore place.
export const NO_SAFE_DRILL = "Each drill for this loads a sore place, so there is no drill now. See a physio first.";
// Says that a fault is no better, or undefined. count: how many drills there are for it.
export function stuckNote(count, past) {
  if (!past?.stuckDays) return undefined;
  const weeks = Math.round(past.stuckDays / 7);
  if (past.notDone) return `No better for ${weeks} weeks, but no session with a drill for it is marked as done. Do this drill first.`;
  return past.tries < count
    ? `No better for ${weeks} weeks, so here is another drill.`
    : `No better for ${weeks} weeks, and there is no new drill for it. Ask a coach to look at it.`;
}

// Gives { summary, priorities, faults }: the top 3, and all the faults for topThree().
// r: the result of analyse(). seen: % of the pictures with the athlete. equipment, limits: from the profile.
// The rest is for another test (see flyingCoach): its categories, fixes, titles and weights, whether drills tagged with
// a metric count (tagged), and whether the numbers are rough.
// history: what the older tests say about the faults, from historyOf().
export function coach(
  r,
  {
    seen,
    equipment = [],
    limits = "",
    categories = CATEGORIES,
    fixes = FIXES,
    titles = TITLES,
    weight = WEIGHT,
    tagged = true,
    rough,
    history = {},
  } = {},
) {
  const faults = Object.entries(categories)
    .flatMap(([area, keys]) => keys.map((key) => ({ area, key, ...r.metrics[key] })))
    .flatMap((m) => {
      if (m.score == null || m.score >= 80) return []; // not measured, or good
      const side = m.value < m.lo ? "low" : "high";
      if (!fixes[m.key]?.[side]) return [];
      const miss = (side === "low" ? m.lo - m.value : m.value - m.hi) / (m.hi - m.lo); // in widths of the target
      return [{ ...m, side, miss, cost: (weight[m.key] ?? 1) * Math.min(1, miss) }];
    })
    .sort((a, b) => b.cost - a.cost || b.miss - a.miss);

  // One priority for each area: faults in one area often have one cause.
  const top = faults.filter((f, i) => faults.findIndex((g) => g.area === f.area) === i).slice(0, 3);
  const used = new Set();
  const fitting = (f) => fitDrills(drillsFor(f.key, f.side, fixes, tagged), { equipment, limits });
  const pastOf = (f) => history[`${f.key} ${f.side}`];
  const fixOf = (f) => fixes[f.key][f.side].replace(/\s*Drills?: .*$/, "");
  const numbersOf = (f) =>
    `${f.label}: ${fmt(f.value, f.unit)}. Target: ${fmt(f.lo, f.unit)} to ${fmt(f.hi, f.unit)}.`;
  const priorities = top.map((f) => {
    const fits = fitting(f);
    const drills = nextDrills(fits, pastOf(f));
    const first = drills.find((d) => !used.has(d)) ?? drills[0]; // another drill for each priority
    used.add(first);
    const title = titles[f.key][f.side];
    const fix = fixOf(f);
    const also = faults.filter((g) => g.area === f.area && g !== f);
    return {
      title,
      severity: severityOf(f.cost),
      numbers: numbersOf(f),
      note: !fits.length && drillsFor(f.key, f.side, fixes, tagged).length ? NO_SAFE_DRILL : stuckNote(fits.length, pastOf(f)),
      finding: [
        capital(fix.startsWith(`${title}: `) ? fix.slice(title.length + 2) : fix), // the title says it already
        also.length &&
          `Also off target in this area: ${also.map((g) => `${plain(g.label)} (${fmt(g.value, g.unit)})`).join(", ")}.`,
        f.miss > 3 && "This number is very far from the target, so it can be a tracking error.",
      ]
        .filter(Boolean)
        .join(" "),
      drills: [...new Set([first, ...drills])].filter(Boolean).map((d) => d.title),
    };
  });

  const areas = r.categories.filter((c) => c.score != null).sort((a, b) => b.score - a.score);
  rough ??= r.steps.filter((s) => s.contactTime != null).length < 4 || seen < 80;
  const summary = [
    areas.length && `Best area: ${areas[0].name} (${areas[0].score} out of 100).`,
    priorities.length
      ? `Work on ${priorities.length === 1 ? "this" : `these ${priorities.length} things`} first.`
      : areas.length
        ? "All measured numbers are in the target range or very near it. Keep doing what you do."
        : "There are not enough numbers for feedback. Film again with a still camera, as the set-up drawing shows.",
    rough && areas.length && "The video gave few clear steps, so treat the numbers as rough.",
  ]
    .filter(Boolean)
    .join(" ");
  return {
    summary,
    priorities,
    faults: faults.map((f) => ({
      key: f.key,
      side: f.side,
      cost: f.cost,
      miss: f.miss,
      title: titles[f.key][f.side],
      fix: fixOf(f),
      numbers: numbersOf(f),
      drills: fitting(f).map((d) => d.title),
      unsafe: drillsFor(f.key, f.side, fixes, tagged).length > 0 && !fitting(f).length,
      top: top.includes(f),
      past: pastOf(f),
    })),
  };
}

// Top speed: the names of the faults, and how much each costs (1 is the most; not here = 1). Rough guesses.
const FLYING_TITLES = {
  seconds: { high: "A slow flying 10 m" },
  contactMs: { low: "Very short contacts", high: "Too long on the ground" },
  flightMs: { low: "Little time in the air", high: "Jumping up, not forward" },
  stepFreq: { low: "Slow leg turnover", high: "Steps too quick" },
  stepLength: { low: "Short steps", high: "Steps too long" },
  symmetry: { high: "One leg does more work" },
  footPlacementCm: { low: "Feet land behind the hips", high: "Overstriding" },
  shinToGround: { low: "The shin leans forward at touchdown", high: "Reaching out in front" },
  kneeTouchdown: { low: "A soft knee at touchdown", high: "A straight leg reaching out" },
  torso: { low: "Leaning back", high: "Still leaning forward" },
  bounceCm: { high: "Too much bounce" },
  kneeDrive: { low: "Low knee lift", high: "Knees too high" },
  recovery: { high: "The heel swings low behind" },
  elbow: { low: "Elbows too tight", high: "Arms too straight" },
};
// The time is the result of the other numbers, so their faults come first.
const FLYING_WEIGHT = { seconds: 0.5, symmetry: 0.8, bounceCm: 0.7, recovery: 0.8, elbow: 0.6 };

// The coaching feedback for a top speed result (from analyseFlying). profile: for the targets, the equipment and the limits.
export function flyingCoach(r, profile, history) {
  return coach(flyingRatings(r, profile), {
    equipment: profile?.equipment,
    limits: profile?.limits,
    history,
    categories: FLYING_CATEGORIES,
    fixes: FLYING_FIXES,
    titles: FLYING_TITLES,
    weight: FLYING_WEIGHT,
    tagged: false, // the drills are tagged with the acceleration numbers
    rough: (r.steps?.count ?? 0) < 4,
  });
}

// The coaching feedback for a jump (from analyseJump). targets: from jumpTargets(). equipment, limits: from the profile.
export function jumpCoach(r, targets, options = {}) {
  return coach(jumpRatings(r, targets), {
    ...options,
    categories: JUMP_CATEGORIES,
    fixes: JUMP_FIXES,
    titles: {
      heightCm: { low: "A low jump" },
      rsiMod: { low: "A slow take-off for the height" },
      takeOffSeconds: { low: "A very short dip", high: "A slow take-off" },
      depthCm: { low: "A shallow dip", high: "A very deep dip" },
      kneesInDip: { high: "Knees fall in on the way down" },
      kneesInLanding: { high: "Knees fall in at the landing" },
      landingDropCm: { high: "Bent legs at the landing" },
    },
    weight: { takeOffSeconds: 0.8, depthCm: 0.6, landingDropCm: 0.5 },
    tagged: false,
    rough: false,
  });
}

// The coaching feedback for a drop jump (from analyseDrop) or a 10-5 hop test (from analyseHops). targets: from
// dropTargets() or hopTargets(). equipment, limits: from the profile.
export const dropCoach = (r, targets, options) =>
  springCoach(r, targets, DROP_FIXES, "A low jump after the landing", options);
export const hopCoach = (r, targets, options) => springCoach(r, targets, HOP_FIXES, "Low hops", options);
function springCoach(r, targets, fixes, lowJump, options) {
  const ratings = dropRatings(r, targets);
  const { heightCm, contactMs } = ratings.metrics;
  // Off the floor fast, but low: the low height is the cause of the low RSI, so power comes before pogo jumps.
  const power = heightCm.score < 80 && heightCm.value < heightCm.lo && contactMs.value <= contactMs.hi;
  return coach(ratings, {
    ...options,
    categories: DROP_CATEGORIES,
    fixes,
    titles: {
      rsi: { low: "Little spring in the legs" },
      heightCm: { low: lowJump },
      contactMs: { high: "Too long on the floor" },
      kneesIn: { high: "Knees fall in on the floor" },
    },
    // the knees come first: they can cause an injury
    weight: { rsi: power ? 0.1 : 1, heightCm: power ? 1 : 0.8, contactMs: 0.7, kneesIn: 3 },
    tagged: false,
    rough: false,
  });
}

// The coaching feedback for a one-leg jump (from analyseOneLeg). It looks at the worse leg for each number, and names it.
// targets: from oneLegTargets(). equipment, limits: from the profile.
export function oneLegCoach(r, targets, options = {}) {
  const leg = (key) => worseLeg(r, key) ?? "one";
  return coach(oneLegRatings(r, targets), {
    ...options,
    categories: ONE_LEG_CATEGORIES,
    fixes: ONE_LEG_FIXES,
    titles: {
      heightCm: { low: `A low jump on the ${leg("heightCm")} leg` },
      diffPct: { high: `The ${leg("diffPct")} leg is weaker` },
      kneeInDip: { high: `The ${leg("kneeInDip")} knee falls in on the way down` },
      kneeInLanding: { high: `The ${leg("kneeInLanding")} knee falls in at the landing` },
      hipDrop: { high: `The hips are not level on the ${leg("hipDrop")} leg` },
      lean: { high: `The body leans over on the ${leg("lean")} leg` },
      holdSeconds: { low: `Not still after a landing on the ${leg("holdSeconds")} leg` },
    },
    weight: { kneeInLanding: 3, diffPct: 0.8, lean: 0.6, holdSeconds: 0.7 }, // the knee comes first, as in springCoach
    tagged: false,
    rough: false,
  });
}

// The coaching feedback for a repeat sprint test (from analyseRepeat). targets: from repeatTargets(). equipment, limits: from
// the profile.
export function repeatCoach(r, targets, options = {}) {
  return coach(repeatRatings(r, targets), {
    ...options,
    categories: REPEAT_CATEGORIES,
    fixes: REPEAT_FIXES,
    titles: {
      meanSeconds: { high: "The sprints are slow" },
      dropPct: { high: "The speed goes away when tired" },
    },
    weight: {},
    tagged: false,
    rough: false,
  });
}

// The coaching feedback for a one-leg bridge test (from analyseBridge). targets: from bridgeTargets(). equipment, limits: from
// the profile.
export function bridgeCoach(r, targets, options = {}) {
  return coach(bridgeRatings(r, targets), {
    ...options,
    categories: BRIDGE_CATEGORIES,
    fixes: BRIDGE_FIXES,
    titles: {
      reps: { low: "The back of the thigh gets tired early" },
      topAngle: { low: "The hips stay low" },
      kneeAngle: { low: "The knee bends too much", high: "The knee is locked straight" },
      repSeconds: { low: "The lifts are too fast", high: "The lifts are too slow" },
    },
    weight: { topAngle: 0.7, kneeAngle: 0.3, repSeconds: 0.3 }, // the last two are about how the test was done
    tagged: false,
    rough: false,
  });
}

// The coaching feedback for a standing long jump (from analyseLongJump). targets: from longJumpTargets(). equipment, limits:
// from the profile.
export function longJumpCoach(r, targets, options = {}) {
  return coach(longJumpRatings(r, targets), {
    ...options,
    categories: LONG_JUMP_CATEGORIES,
    fixes: LONG_JUMP_FIXES,
    titles: {
      distanceCm: { low: "A short jump" },
      angle: { low: "The jump is too flat", high: "The jump goes up, not forward" },
      hipExt: { low: "The hips stay bent in the push" },
      kneeExt: { low: "The knees stay bent in the push" },
      placementCm: { low: "The feet land under the body", high: "The heels land too far in front" },
      kneeAngle: { high: "A stiff landing" },
    },
    weight: { hipExt: 0.8, kneeExt: 0.8, angle: 0.8, placementCm: 0.5, kneeAngle: 0.6 },
    tagged: false,
    rough: false,
  });
}

// The coaching feedback for a shooting test (from analyseShot). targets: from shotTargets(). equipment, limits: from the
// profile.
export function shotCoach(r, targets, options = {}) {
  return coach(shotRatings(r, targets), {
    ...options,
    categories: SHOT_CATEGORIES,
    fixes: SHOT_FIXES,
    titles: {
      ballKmh: { low: "A slow ball" },
      plantCm: { low: "The standing foot is in front of the ball", high: "The standing foot is far behind the ball" },
      plantKnee: { low: "A stiff standing leg", high: "The standing leg gives way" },
      lean: { low: "The body is over the ball", high: "The body leans far back" },
      backswing: { low: "A short swing back" },
    },
    weight: { ballKmh: 0.5, plantKnee: 0.8, lean: 0.8 }, // the speed is the result: the other numbers say why
    tagged: false,
    rough: false,
  });
}

// The coaching feedback for a 505 (from analyseTurn). targets: from turnTargets(). equipment, limits: from the profile.
export function turnCoach(r, targets, options = {}) {
  return coach(turnRatings(r, targets), {
    ...options,
    categories: TURN_CATEGORIES,
    fixes: TURN_FIXES,
    titles: {
      seconds: { low: "A very fast time", high: "A slow 505" },
      stopSeconds: { high: "A long stop at the turn" },
      contactMs: { low: "A very short turn contact", high: "The turn foot does all the braking" },
      placementCm: { low: "Little braking before the turn", high: "A very long braking step" },
      kneeAngle: { low: "A very deep turn", high: "A high, upright turn" },
      lean: { low: "Still leaning into the run", high: "A big lean at the turn" },
      exitLean: { low: "Upright out of the turn", high: "A very big lean out" },
      exitStepRate: { low: "Slow first steps out" },
    },
    weight: { seconds: 0.5, lean: 0.8, exitStepRate: 0.8 }, // the time is the result: the other numbers say why
    tagged: false,
    rough: false,
  });
}
