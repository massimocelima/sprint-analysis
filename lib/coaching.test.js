import assert from "node:assert";
import test from "node:test";
import { coach, drillsFor, dropCoach, flyingCoach, hopCoach, oneLegCoach, shotCoach, TITLES } from "./coaching.js";
import drills from "./drills.json" with { type: "json" };
import { DROP_FIXES, dropTargets } from "./drop.js";
import { HOP_FIXES, hopTargets } from "./hop.js";
import { oneLegMoments } from "./moments.js";
import { SHOT_FIXES, shotTargets } from "./shot.js";
import { ONE_LEG_FIXES, oneLegRatings, oneLegTargets } from "./oneLeg.js";
import { analysePerfectStart } from "./perfectStart.js";
import { EQUIPMENT } from "./profile.js";
import { CATEGORIES, FIXES, score, TARGETS } from "./sprint.js";
import { FLYING_FIXES } from "./flying.js";
import { TURN_FIXES } from "./turn.js";

// A result where all metrics are in the middle of the target, with some changed.
const result = (changed) => ({
  metrics: Object.fromEntries(
    Object.entries(TARGETS).map(([key, t]) => {
      const value = key in changed ? changed[key] : t.lo == null ? null : (t.lo + t.hi) / 2;
      return [key, { ...t, value, score: score(value, t) }];
    }),
  ),
  categories: Object.keys(CATEGORIES).map((name) => ({ name, score: 90 })),
  steps: Array(5).fill({ contactTime: 150 }),
});

test("a perfect start has nothing to work on", () => {
  assert.deepStrictEqual(coach(analysePerfectStart("3-point")).priorities, []);
});

test("the top 3 are the biggest faults, one for each area, each with its own drill", () => {
  const { summary, priorities } = coach(
    result({ footPlacement: 30, torso: 25, shin: 15, elbow: 135, kneeDrive: 50, armSwing: null }),
  );
  assert.deepStrictEqual(
    priorities.map((p) => [p.title, p.severity]),
    [
      ["Pushing up, not back", "high"],
      ["Overstriding", "high"],
      ["Low knee lift", "medium"],
    ],
  );
  assert.match(priorities[0].numbers, /^Shin angle \(steps 1–4\): 15°\. Target: 35° to 50°\.$/);
  assert.match(priorities[0].finding, /Also off target in this area: torso angle \(25°\)\.$/);
  assert.match(priorities[0].finding, /^The shin is too upright/);
  assert.doesNotMatch(priorities[0].finding, /Drills?:/);
  assert.strictEqual(new Set(priorities.map((p) => p.drills[0])).size, 3);
  assert.doesNotMatch(summary, /rough/);
  assert.match(coach(result({}), { seen: 70 }).summary, /rough/);
});

test("a drill that needs equipment shows only for an athlete who has it", () => {
  const first = (equipment) => coach(result({ hipExt: 130 }), { equipment }).priorities[0].drills[0];
  assert.strictEqual(first(["Sled"]), "Sled pushes");
  assert.strictEqual(first([]), "Hill sprints");
  for (const { title, equipment = [] } of drills)
    for (const e of equipment) assert.ok(EQUIPMENT.includes(e), `${title}: ${e}`);
});

test("a sore hamstring: no drill that is hard on it", () => {
  const faults = result({ footPlacement: 30, hipExt: 130, stepFreq: 3 });
  const names = (limits) => coach(faults, { limits }).priorities.flatMap((p) => p.drills);
  assert.ok(names("").includes("Falling starts"));
  for (const limits of ["Sore left hamstring", "pain at the back of my right thigh"])
    assert.ok(!names(limits).some((n) => drills.find((d) => d.title === n).avoidIfSore?.includes("hamstring")), limits);
});

test("each fault has a name, and a fix text with drills finds them", () => {
  for (const [key, sides] of Object.entries(FIXES))
    for (const [side, text] of Object.entries(sides)) {
      assert.ok(TITLES[key][side], `${key} ${side}`);
      if (/Drills?: /.test(text)) assert.ok(drillsFor(key, side).length, `${key} ${side}`);
    }
  // off the other way: no drill that makes it worse
  assert.deepStrictEqual(drillsFor("kneeDrive", "high"), []);
  assert.ok(!drillsFor("stepFreq", "high").some((d) => d.slug === "quick-step-line-drill"));
});

test("top speed coaching: the worst numbers first, with top speed titles and named drills", () => {
  const r = {
    heightCm: 180,
    steps: { count: 8, contactMs: 130, flightMs: 120, stepFreq: 4.6, stepLength: 2.2, symmetry: 4 },
    technique: {
      footPlacementCm: 50,
      shinToGround: 94,
      kneeTouchdown: 150,
      torso: 4,
      bounceCm: 5,
      kneeDrive: 75,
      recovery: 35,
      elbow: 90,
    },
  };
  const { priorities, summary } = flyingCoach(r, { level: "Elite" });
  assert.deepStrictEqual(
    priorities.map((p) => p.title),
    ["Too long on the ground", "Overstriding"],
  );
  assert.ok(priorities[0].drills.includes("Pogo jumps"), priorities[0].drills.join());
  assert.doesNotMatch(summary, /rough/);
  assert.match(flyingCoach({ ...r, steps: { ...r.steps, count: 2 } }).summary, /rough/);
});

test("a slow 505 and a slow turn give the stop-and-turn drill first", () => {
  for (const key of ["seconds", "stopSeconds", "contactMs", "kneeAngle"])
    assert.strictEqual(drillsFor(key, "high", TURN_FIXES, false)[0]?.slug, "stop-and-turn", key);
});

test("a slow top speed step frequency gives the fast leg drill first", () => {
  assert.strictEqual(drillsFor("stepFreq", "low", FLYING_FIXES, false)[0]?.slug, "fast-leg");
});

test("the sprint coaching adds no drill of another test, and none the wrong way", () => {
  const slugs = (key, side) => drillsFor(key, side).map((d) => d.slug);
  assert(!slugs("footPlacement", "high").includes("sprint-and-stop"));
  assert(!slugs("torso", "low").includes("stop-and-turn"));
  assert(!slugs("bodyLine", "low").includes("jump-and-stick"));
  assert.deepStrictEqual(slugs("recovery", "low"), ["wall-lean-knee-drive", "a-march"]);
});

test("drop jump coaching: a drill for each fault, and the knees come first", () => {
  const first = (key, side) => drillsFor(key, side, DROP_FIXES, false).map((d) => d.slug);
  assert.deepStrictEqual(first("rsi", "low"), ["pogo-jumps", "ankle-hops", "rebound-jumps"]);
  assert.deepStrictEqual(first("heightCm", "low"), ["jump-squat", "box-jump", "squat", "kettlebell-swing"]);
  assert.deepStrictEqual(first("contactMs", "high"), ["ankle-hops", "pogo-jumps", "calf-raises"]);
  assert.deepStrictEqual(first("kneesIn", "high"), ["jump-and-stick", "snap-down", "lateral-band-walk"]);

  const r = { rsi: 0.5, heightCm: 20, contactMs: 400, kneesIn: { left: 2, right: 12 } };
  const { priorities } = dropCoach(r, dropTargets({ sex: "Male" }));
  assert.deepStrictEqual(
    priorities.map((p) => p.title),
    ["Knees fall in on the floor", "Little spring in the legs"],
  );
  assert.match(priorities[0].finding, /Also off target in this area: ground contact \(400 ms\)/);
  const good = { rsi: 1.5, heightCm: 35, contactMs: 190, kneesIn: { left: 0, right: 1 } };
  assert.deepStrictEqual(dropCoach(good, dropTargets({ sex: "Male" })).priorities, []);
});

test("hop test coaching: a drill for each fault, and the knees come first", () => {
  const first = (key, side) => drillsFor(key, side, HOP_FIXES, false).map((d) => d.slug);
  assert.deepStrictEqual(first("rsi", "low"), ["pogo-jumps", "ankle-hops", "rebound-jumps"]);
  assert.deepStrictEqual(first("heightCm", "low"), ["jump-squat", "squat", "kettlebell-swing", "rebound-jumps"]);
  assert.deepStrictEqual(first("contactMs", "high"), ["ankle-hops", "pogo-jumps", "calf-raises"]);
  assert.deepStrictEqual(first("kneesIn", "high"), ["jump-and-stick", "snap-down", "lateral-band-walk"]);

  const targets = hopTargets({ sex: "Male" });
  const coached = (r) => hopCoach(r, targets).priorities.map((p) => p.title);
  assert.deepStrictEqual(coached({ rsi: 0.5, heightCm: 20, contactMs: 400, kneesIn: { left: 2, right: 12 } }), [
    "Knees fall in on the floor",
    "Little spring in the legs",
  ]);
  assert.strictEqual(
    coached({ rsi: 0.5, heightCm: 20, contactMs: 293, kneesIn: { left: 3, right: 8 } })[0],
    "Knees fall in on the floor",
  );
  assert.deepStrictEqual(coached({ rsi: 1.3, heightCm: 5, contactMs: 200, kneesIn: { left: 0, right: 0 } }), [
    "Low hops",
  ]);
  assert.deepStrictEqual(coached({ rsi: 1.7, heightCm: 30, contactMs: 180, kneesIn: { left: 0, right: 1 } }), []);
});

test("a low RSI from a low jump gives a power drill, and from a long contact gives a spring drill", () => {
  const kneesIn = { left: 0, right: 0 };
  for (const [coached, targets] of [
    [hopCoach, hopTargets({ sex: "Male" })],
    [dropCoach, dropTargets({ sex: "Male" })],
  ]) {
    const drills = (heightCm, contactMs) =>
      coached({ rsi: (10 * heightCm) / contactMs, heightCm, contactMs, kneesIn }, targets).priorities.map(
        (p) => p.drills[0],
      );
    assert.deepStrictEqual(drills(12, 180), ["Jump squat"]); // quick but low
    assert.ok(drills(targets.heightCm.lo, 330).includes("Ankle hops")); // high but slow
    assert.ok(!drills(targets.heightCm.lo, 330).includes("Jump squat"));
    assert.ok(drills(12, 330).includes("Ankle hops")); // both
  }
});

test("one-leg coaching: a drill for each fault, it names the leg, and the knee at the landing comes first", () => {
  for (const [key, sides] of Object.entries(ONE_LEG_FIXES))
    for (const side of Object.keys(sides))
      assert.ok(drillsFor(key, side, ONE_LEG_FIXES, false).length >= 2, `${key} ${side}`);
  const good = { heightCm: 22, kneeInDip: 0, kneeInLanding: 1, hipDrop: 2, lean: 3, holdSeconds: 2 };
  const targets = oneLegTargets({ sex: "Male" });
  const coached = (r) => oneLegCoach(r, targets).priorities.map((p) => p.title);
  const weak = { ...good, heightCm: 16, kneeInLanding: 8, lean: 14 };
  assert.deepStrictEqual(coached({ left: good, right: weak, diffPct: 27, weaker: "right" }), [
    "The right knee falls in at the landing",
    "The right leg is weaker",
    "The body leans over on the right leg",
  ]);
  const slugs = (key, side) => drillsFor(key, side, ONE_LEG_FIXES, false).map((d) => d.slug);
  assert.deepStrictEqual(slugs("holdSeconds", "low"), [
    "one-leg-hop-and-hold",
    "jump-and-stick",
    "snap-down",
    "one-leg-kettlebell-deadlift",
    "side-jump-and-hold",
  ]);
  assert.strictEqual(slugs("kneeInLanding", "high").at(-1), "one-leg-hop-and-hold"); // two legs first
  assert.deepStrictEqual(coached({ left: good, right: good, diffPct: 0, weaker: "left" }), []);
  const one = {
    left: { ...good, heightCm: 8, times: { dip: 1, landing: 2 } },
    right: null,
    diffPct: null,
    weaker: null,
  };
  assert.deepStrictEqual(coached(one), ["A low jump on the left leg"]);

  const moments = oneLegMoments(one, { left: oneLegRatings(one, targets, "left") });
  assert.deepStrictEqual(
    moments.map((m) => [m.key, m.time, m.step, m.numbers.map((n) => n.text)]),
    [
      ["left-dip", 1, "left leg", ["0 cm"]],
      ["left-landing", 2, "left leg", ["1 cm", "2°", "3°"]],
    ],
  );
});

test("shooting coaching: a drill for each fault, the technique before the speed, and no hard shots with a sore hamstring", () => {
  for (const [key, sides] of Object.entries(SHOT_FIXES))
    for (const side of Object.keys(sides)) assert.ok(drillsFor(key, side, SHOT_FIXES, false).length, `${key} ${side}`);
  const good = { ballKmh: 90, plantCm: 10, plantKnee: 26, lean: 8, backswing: 105 };
  const targets = shotTargets({ sex: "Male" });
  const coached = (r, options) => shotCoach({ ...good, ...r }, targets, options).priorities;
  assert.deepStrictEqual(coached({}), []);
  assert.deepStrictEqual(
    coached({ ballKmh: 55, plantCm: 32, backswing: 60 }).map((p) => p.title),
    ["A short swing back", "The standing foot is far behind the ball", "A slow ball"],
  );
  assert.deepStrictEqual(coached({ lean: 35 })[0].drills, ["Low drive", "Plant and freeze", "One-step shot"]);
  assert.deepStrictEqual(coached({ lean: 35 }, { limits: "sore hamstring" })[0].drills, ["Plant and freeze"]);
});

test("the newer drills are in the coaching of the faults that they help", () => {
  const slugs = (key, side, fixes, tagged = false) => drillsFor(key, side, fixes, tagged).map((d) => d.slug);
  assert.strictEqual(slugs("seconds", "high", FLYING_FIXES)[0], "flying-sprints");
  assert.ok(slugs("exitStepRate", "low", TURN_FIXES).includes("side-shuffle-and-go"));
  assert.ok(slugs("kneeAngle", "high", TURN_FIXES).includes("side-jump-and-hold"));
  assert.ok(slugs("placementCm", "low", TURN_FIXES).includes("hamstring-slides"));
  assert.ok(slugs("recovery", "high", FIXES, true).includes("hamstring-slides"));
});
