import { fmt } from "./coachPayload.js";
import { drillsFor, fitDrills, nextDrills, NO_SAFE_DRILL, severityOf, stuckNote } from "./coaching.js";
import { ALL } from "./drills.js";
import { COACHES, historyOf } from "./history.js";
import { ONE_LEG_FIXES } from "./oneLeg.js";
import { shows } from "./profile.js";
import { newestRows, verdict } from "./sides.js";
import { asOf } from "./targets.js";

// One top 3 from all the tests. Faults of different tests often have one cause: long contacts in the sprint and a low
// RSI in the hop test are both "little spring in the feet". Rules, no AI.

// The tests: [the list in the store, key, name, address, the part of the body when each test has one side].
export const KINDS = [
  ["recordings", "sprint", "Sprint acceleration", "/acceleration"],
  ["jumps", "jump", "Jump", "/jumps"],
  ["longJumps", "long-jump", "Standing long jump", "/long-jump"],
  ["oneLegs", "one-leg", "One-leg jump", "/one-leg"],
  ["drops", "drop", "Drop jump", "/drops"],
  ["hops", "hop", "10-5 hop test", "/hops"],
  ["flying", "flying", "Top speed", "/flying"],
  ["turns", "turn", "Change of direction", "/turns", "foot"],
  ["repeats", "repeat", "Repeat sprints", "/repeats"],
  ["bridges", "bridge", "One-leg bridge", "/bridge", "leg"],
  ["shots", "shot", "Shooting", "/shots", "foot"],
];

// The latest test of each kind that is on in the profile, with its coaching: [{ key, name, href, test, coaching }].
// lists: from the store, newest first, by the names in KINDS. The older tests choose the drills: see history.js.
export function coachedTests(profile, lists) {
  return KINDS.filter(([, , , href]) => shows(profile, href)).flatMap(([kind, key, name, href, part]) =>
    (part ? ["left", "right"] : [null]).flatMap((side) => {
      const list = lists[kind];
      const test = side ? list?.find((t) => t.side === side) : list?.[0];
      if (!test) return [];
      const { equipment, limits } = profile;
      const history = historyOf(kind, list, test, profile);
      return {
        key: side ? `${key}-${side}` : key,
        name: side ? `${name}, ${side} ${part}` : name,
        href,
        test,
        coaching: COACHES[kind](test, asOf(profile, test), { equipment, limits, history }),
      };
    }),
  );
}

// The causes, and the faults that point to each, as "test metric side". A fault is in one cause at most. A fault that is
// not here stands alone. Which fault goes with which cause is a rough guess: tune with your coach.
export const CAUSES = [
  {
    title: "Knees fall in",
    text: 'This is linked to knee (ACL) injuries, so it comes before all else. Do no hard jumps until the knees stay out. Cue: "knees over the toes".',
    first: true,
    faults: [
      "jump kneesInDip high",
      "jump kneesInLanding high",
      "one-leg kneeInDip high",
      "one-leg kneeInLanding high",
      "drop kneesIn high",
      "hop kneesIn high",
    ],
  },
  {
    title: "Landings are not steady",
    text: 'The hips and the trunk do not hold the body still on landing. Cue: "land and freeze".',
    faults: ["jump landingDropCm high", "one-leg hipDrop high", "one-leg lean high", "one-leg holdSeconds low", "long-jump kneeAngle high"],
  },
  {
    title: "Little spring in the feet",
    text: 'The feet stay on the ground too long, or give way. Stiff ankles give the force back fast. Cue: "hot ground, touch and go".',
    faults: [
      "sprint contactTime high",
      "sprint footStrike low",
      "flying contactMs high",
      "drop rsi low",
      "drop contactMs high",
      "hop rsi low",
      "hop contactMs high",
    ],
  },
  {
    title: "The legs need more power",
    text: 'Each push is too small or ends too early. Get stronger, and push fast and all the way through. Cue: "push the ground away".',
    faults: [
      "sprint hipExt low",
      "sprint kneeExt low",
      "sprint ankleExt low",
      "sprint stepLength low",
      "flying flightMs low",
      "flying stepLength low",
      "jump heightCm low",
      "jump rsiMod low",
      "one-leg heightCm low",
      "drop heightCm low",
      "hop heightCm low",
      "long-jump distanceCm low",
      "long-jump hipExt low",
      "long-jump kneeExt low",
      "shot ballKmh low",
      "repeat meanSeconds high",
    ],
  },
  {
    title: "The speed goes away when tired",
    text: 'The first sprints are faster than the last ones. Once a week, do 2 sets of 5 sprints of 20 m, with 20 s rest, and 4 minutes between the sets. Cue: "first one fast, last one fast".',
    faults: ["repeat dropPct high"],
  },
  {
    title: "Weak back of the thigh",
    text: 'The back of the thigh (hamstring) gets tired early. Most hamstring injuries come in fast sprints. Train it 2 times a week. Cue: "push the heel down".',
    faults: ["bridge reps low", "bridge topAngle low"],
  },
  {
    title: "The foot lands too far in front",
    text: 'Each step brakes a little. Put the foot down under the hips. Cue: "strike down and back".',
    faults: [
      "sprint footPlacement high",
      "sprint footStrike high",
      "sprint stepLength high",
      "flying footPlacementCm high",
      "flying shinToGround high",
      "flying kneeTouchdown high",
      "flying stepLength high",
    ],
  },
  {
    title: "Too upright when speeding up",
    text: 'The push goes up, not back. Stay low in the first steps, in one line from head to heel. Cue: "push the ground back".',
    faults: [
      "sprint torso low",
      "sprint torsoRise high",
      "sprint bodyLine low",
      "sprint shin low",
      "sprint verticalOsc high",
      "long-jump angle high",
      "turn exitLean low",
    ],
  },
  {
    title: "Low knees and a slow leg swing",
    text: 'The leg comes through low or long, so the next step is weak. Cue: "knee up, toes up, step over the opposite knee".',
    faults: [
      "sprint kneeDrive low",
      "sprint recovery high",
      "sprint toesUp high",
      "flying kneeDrive low",
      "flying recovery high",
    ],
  },
  {
    title: "Slow steps",
    text: 'The feet are slow from one step to the next. Cue: "quick off the ground".',
    faults: ["sprint stepFreq low", "flying stepFreq low", "turn exitStepRate low"],
  },
  {
    title: "One leg does more work",
    text: "One side is weaker. Start each set with the weaker leg, and do the same number with the other leg. Check for an old injury.",
    faults: ["sprint symmetry high", "flying symmetry high", "one-leg diffPct high"],
  },
  {
    title: "The arms do not help enough",
    text: 'Swing from the shoulder, with about 90° at the elbow. Cue: "hammer down and back".',
    faults: [
      "sprint armSwing low",
      "sprint armSwing high",
      "sprint elbow low",
      "sprint elbow high",
      "flying elbow low",
      "flying elbow high",
    ],
  },
  {
    title: "Slow braking and turning",
    text: 'Brake early and low, then push out at once. Cue: "brake early, turn quick".',
    faults: [
      "turn seconds high",
      "turn stopSeconds high",
      "turn contactMs high",
      "turn placementCm low",
      "turn kneeAngle high",
      "turn lean low",
    ],
  },
  {
    title: "The shot needs a better set-up",
    text: 'The standing foot, the body and the swing back come before the speed of the ball. Cue: "foot next to the ball, chest over it".',
    faults: [
      "shot plantCm low",
      "shot plantCm high",
      "shot plantKnee low",
      "shot plantKnee high",
      "shot lean high",
      "shot backswing low",
    ],
  },
];
const LEGS = CAUSES.find((c) => c.faults.includes("one-leg diffPct high"));
const CAUSE_OF = new Map(CAUSES.flatMap((c) => c.faults.map((f) => [f, c])));

// Not while the knees fall in.
const HARD_JUMPS = [
  "jump-squat",
  "box-jump",
  "standing-long-jump",
  "rebound-jumps",
  "bounding",
  "single-leg-bounds",
  "side-jump-and-hold",
].map((slug) => ALL.find((d) => d.slug === slug).title);

const AGREE = 0.25; // how much the same cause in another test adds. Rough guess: tune with your coach.

// The drills for a weaker leg, best first. profile: for the equipment and the injuries.
export const weakLegDrills = (profile) => fitDrills(drillsFor("diffPct", "high", ONE_LEG_FIXES, false), profile);

// When the tests agree on a weaker leg (see sides.js): a fault for each of these tests. They take the place of the
// difference in the one-leg jump, so that it does not count twice.
function weakLeg(tests, profile) {
  const rows = newestRows(tests);
  const { side, clear } = verdict(rows);
  if (!clear) return null;
  const old = tests.find((t) => t.key === "one-leg")?.coaching.faults.find((f) => f.key === "diffPct");
  const faults = rows
    .filter((r) => r.counts && r.weaker === side)
    .map((r) => ({
      kind: r.key,
      test: r.name,
      cost: r.big ? 0.5 : 0.25, // rough guess: tune with your coach
      miss: 0,
      numbers: `${r.label}: left ${fmt(r.left, r.unit)}, right ${fmt(r.right, r.unit)}.`,
      drills: weakLegDrills(profile).map((d) => d.title),
      past: old?.past,
    }));
  return { cause: { ...LEGS, title: `The ${side} leg is weaker` }, faults };
}

// tests: from coachedTests(). profile: the one that they were made with. Gives { summary, priorities }, as coach() does, for
// the <Priorities> card.
export function topThree(tests, profile) {
  const weak = weakLeg(tests, profile);
  const groups = new Map(); // cause -> its faults
  for (const { key, name, coaching } of tests) {
    const kind = key.replace(/-(left|right)$/, ""); // two feet of one test are not two proofs
    for (const f of coaching.faults) {
      const id = `${kind} ${f.key} ${f.side}`;
      if (weak && id === "one-leg diffPct high") continue;
      let cause = CAUSE_OF.get(id) ?? id;
      if (weak && cause === LEGS) cause = weak.cause;
      if (!groups.has(cause)) groups.set(cause, []);
      groups.get(cause).push({ ...f, kind, test: name });
    }
  }

  if (weak) groups.set(weak.cause, [...(groups.get(weak.cause) ?? []), ...weak.faults]);

  const found = [...groups]
    .map(([cause, all]) => {
      const faults = all.sort((a, b) => b.cost - a.cost);
      const [best, ...others] = firstOf(faults, "kind").map((f) => Math.min(1, f.cost));
      const cost = best + AGREE * others.reduce((s, c) => s + c, 0);
      return { title: faults[0].title, text: faults[0].fix, ...cause, faults, cost };
    })
    .sort((a, b) => Boolean(b.first) - Boolean(a.first) || b.cost - a.cost);

  const noHardJumps = found.some((g) => g.first);
  const used = new Set();
  const priorities = found.slice(0, 3).map(({ title, text, first, faults, cost }) => {
    // the drill that is high in the lists of the worst faults
    const points = new Map();
    for (const f of faults)
      f.drills.forEach((d, i) => points.set(d, (points.get(d) ?? 0) + Math.min(1, f.cost) / (i + 1)));
    const ranked = [...points.keys()]
      .filter((d) => !(noHardJumps && HARD_JUMPS.includes(d)))
      .sort((a, b) => points.get(b) - points.get(a));
    const { past } = faults[0]; // the worst fault says if it gets better
    const drills = nextDrills(ranked, past);
    const own = drills.find((d) => !used.has(d)) ?? drills[0]; // another drill for each priority
    used.add(own);
    const shown = firstOf(faults, "test"); // the worst number of each test
    return {
      title,
      severity: first ? "high" : severityOf(cost),
      note: !ranked.length && faults.some((f) => f.unsafe) ? NO_SAFE_DRILL : stuckNote(ranked.length, past),
      numbers: shown.map((f) => `${f.test}: ${f.numbers}`).join("\n"),
      finding: [text, faults.some((f) => f.miss > 3) && "A number is very far from its target, so it can be a tracking error."]
        .filter(Boolean)
        .join(" "),
      drills: [...new Set([own, ...drills])].filter(Boolean).slice(0, 4),
    };
  });

  const from = tests.length === 1 ? "From your 1 latest test." : `From the latest ${tests.length} tests together.`;
  const summary = priorities.length
    ? `${from} A problem that more than one test shows counts more.`
    : `${from} No problem found in the numbers that were measured.`;
  return { summary, priorities };
}

// The first item for each value of a key.
const firstOf = (items, key) => [...new Map(items.toReversed().map((x) => [x[key], x])).values()].reverse();
