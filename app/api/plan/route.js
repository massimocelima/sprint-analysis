import { generateText, Output } from "ai";
import { z } from "zod";
import { handle, model } from "@/lib/ai";
import { DRILL_GROUPS } from "@/lib/drillGroups";
import { ALL, DRILLS } from "@/lib/drills";
import { planWeeks, sessionCounts } from "@/lib/planWeeks";
import { safeFor, soreIn, soreNames } from "@/lib/profile";
import { TARGETS } from "@/lib/sprint";
import { BALL_GROUP, EXERCISES } from "@/lib/strength";

export const maxDuration = 300; // a 4-week plan can take more than a minute; give the model time when deployed

const Drill = z.object({
  name: z.string(),
  dose: z.string().describe("Sets × reps or distance, and rest"),
  cue: z.string().describe("One short coaching cue"),
});

const focus = z.string().describe("The fault this session works on, with no day and no rest days");
const warmup = z.string().describe("Warm-up in one or two lines");
const cooldown = z.string();
const FieldSession = z.object({
  focus,
  warmup,
  drills: z.array(Drill).describe("2 to 4 technique drills. No strength exercises here"),
  sprints: z.string().describe("Main sprint work: distances, reps, full rest. Or 'None' on a light day"),
  strength: z.array(Drill).describe("2 or 3 strength exercises for after the sprints, or [] in a session without"),
  cooldown,
});
const GymSession = z.object({
  focus,
  warmup,
  drills: z.array(Drill).describe("0 to 3 technique drills, jumps or landings for before the strength work"),
  strength: z.array(Drill).describe("3 to 5 strength exercises"),
  cooldown,
});

// weeks: how many weeks the plan has, 1 to 4. field, gym: how many sessions of each kind a week has
const planSchema = ({ weeks, field, gym }) =>
  z.object({
    overview: z.string().describe("2-3 plain sentences: what the plan fixes and why"),
    weeks: z
      .array(
        z.object({
          week: z.number(),
          goal: z.string(),
          ...(field && { field: z.array(FieldSession).describe(`Exactly ${field} field session(s)`) }),
          ...(gym && { gym: z.array(GymSession).describe(`Exactly ${gym} gym session(s)`) }),
        }),
      )
      .length(weeks)
      .describe(`Exactly ${weeks} week(s)`),
    retest: z.string().describe(`Which tests to do again at the end of week ${weeks}, and how to film them`),
    safety: z.string().describe("One or two lines on load and stopping if something hurts"),
  });

// "Sled sprints (needs Sled): torso angle, shin angle"
const drillList = (place) =>
  DRILLS.filter((d) => d.places.includes(place))
    .map(
      ({ title, equipment, metrics, onlyWhenNamed, helps }) =>
        `${title}${equipment ? ` (needs ${equipment.join(" or ")})` : ""}: ${onlyWhenNamed ? helps.map(([, test, numbers]) => `${test.toLowerCase()} (${numbers.join(", ")})`).join(", ") : metrics.map((key) => TARGETS[key].label.replace(/ \(.*/, "").toLowerCase()).join(", ")}`,
    )
    .join("\n  ");
const names = (exercises) => exercises.map((e) => e.name).join(", ");
const BALL = EXERCISES.filter((e) => e.group === BALL_GROUP);
const JUMPS = DRILL_GROUPS.find((g) => g.slug === "plyometrics").drills;
const inPlace = (place, only) => {
  const slugs = ALL.filter((d) => d.places.includes(place)).map((d) => d.slug);
  return names(
    EXERCISES.filter((e) => e.group !== BALL_GROUP && slugs.includes(e.slug) && (!only || only.includes(e.slug))),
  );
};

// Only the rules for the kinds of session that this plan has. fieldStrength: strength work with no gym, on the field.
const fieldRules = ({ gym, fieldStrength }) => `
Field sessions (outside, on grass or a track):
- Give each test its own kind of work: acceleration sprints of 10-30 m for acceleration, flying sprints (a 20-30 m run-in, then 10-20 m fast) for top speed, 505 turns on the weaker foot for change of direction, and the ball drills for shooting: first slow for the technique, then hard shots, at most 15 hard shots in a session, also with the weaker foot, never on a sore groin, hip or thigh.
- Technique drills: use only the drills in this list, with exactly these names. Each line says what the drill helps.
  ${drillList("field")}
  These jumps are also allowed as technique drills: ${inPlace("field", JUMPS)}.
  Only when a shooting test is in the list, these ball drills are also allowed as technique drills: ${names(BALL)}.
- Rest about 1 minute per 10 m of sprint, and 1-2 minutes between turns. Flying sprints in "drills" are sprints: count their distance, and do not write them again in "sprints". Keep total sprint distance per session under about 300 m for beginners.
- Never put two hard sprint sessions on back-to-back days without saying to rest between them.
- Strength exercises in a field session: ${
  fieldStrength
    ? `in 1 session a week, or in 2 when there are 3 or more. They come after the sprints. Light days stay light. Use bodyweight; a medicine ball only when it is in the equipment; and only these exercises, with exactly these names: ${inPlace("field")}.`
    : `none, every strength list is [].${gym ? " The gym sessions have the strength work." : ""}`
}`;
const gymRules = ({ field }) => `
Gym sessions (inside):
- No sprints, no running and no ball. The gym has weights, kettlebells, bars, benches, boxes and mats, also when they are not in the athlete's equipment.
- Strength exercises: use only these, with exactly these names: ${inPlace("gym")}.
- Technique drills, for before the strength work: use only the drills in this list, with exactly these names. Each line says what the drill helps.
  ${drillList("gym")}
  These jumps are also allowed as technique drills: ${inPlace("gym", JUMPS)}.
- Never the same drill in "drills" and in "strength".
- Short repeat sprints for a big speed drop in the repeat sprint test: 2 sets of 5 x 20 m with 20 s rest, 4 minutes between the sets, once a week, at the end of a field session, never the day before a game or a hard sprint day. If the average time is the problem, train speed with full rest first.
- Hamstring strength for the one-leg bridge: 2 times a week, a little more each week, never on the day before a hard sprint day. The weaker leg starts each set of a one-leg exercise, and both legs do the same number.
- Copenhagen plank for a shooting test: at most 2 times a week, and never before hard shots, on the same day or the day before.
- At most 2 gym sessions a week have heavy leg work. The others are light: core, hips, shins, landings and technique.${field ? " Put the heavy leg work on the days with hard sprints, and keep the gym session of a light day light. On a day with both sessions, the gym session has 3 or 4 exercises and none of the drills of the field session." : ""}
- ${field ? "Never heavy leg work on the day before a hard sprint day, when there is no rest day between them." : "The plan has no field work, so work on the faults with strength, jumps, landings and technique on the spot. Say in the overview that the sprints, turns and shots need the field."}`;

const systemPrompt = ({
  weeks,
  field,
  gym,
  fieldStrength,
  limits,
  sore = soreIn(limits),
}) => `You are a sprint and speed coach writing a ${weeks}-week training plan.
You get the athlete's details and the latest video tests that the coach chose. They can be: sprint acceleration (first 10 m), jump (countermovement jump), standing long jump (from two feet, as far as possible), one-leg jump (left against right), one-leg hamstring bridge (full lifts with one heel on a 60 cm box until tired, one test per leg), drop jump (step off a box, land and jump at once), 10-5 hop test (one jump, then 10 quick, high hops), top speed (flying 10 m), repeat sprints (6 x 30 m, a new one each 30 s: the average time and the speed drop), change of direction (505 test, one per turning foot) and shooting (hard soccer shots, one per kicking foot).
Each test has its date, a summary, and up to 3 ranked priorities: the fault, the numbers against the target, and the drills that fit it. "top" has the main priorities over all these tests together, the most important first.
- Each week has exactly ${[field && `${field} field session(s)`, gym && `${gym} gym session(s)`].filter(Boolean).join(" and ")}${field && gym ? ": one of each on every training day. The first field session and the first gym session are both on day 1, and so on. The athlete does the field session first" : ", each on its own day"}.
- Work on the priorities in "top" most, the first one the most. Then on the other high-severity priorities of the tests. Every session says which fault it targets.
- Jumps and plyometrics for the jump, jumps to the front, hip strength and short hard starts for the standing long jump (one share of the jump work, also when both are in the list), one-leg strength and still one-leg landings for the one-leg jump (the weaker leg starts each set, and both legs do the same number), and short, stiff contacts (pogo jumps, ankle hops, rebound jumps) for the drop jump and the 10-5 hop test (one share of this work, also when both are in the list).
- Leave out the kind of work of a test that is not in the list.
- If the knees fall in on a jump, one-leg jump, drop jump or hop, train soft landings with the knees over the toes first, and give no hard jumps that week.
- Start from the "drills" of the priorities in "top", then of the tests: they fit the fault. Take another drill from the lists only as an easier version or to prepare for one of these. Leave out a drill that is not in the list for the place of the session.
- A "note" on a priority says that the fault did not get better. Use the first drill in its list, not only the ones at the end. If the note says that it is another drill, say in the overview that the drill is new. If the note says that no session with a drill for it is marked as done, keep the drill and ask the athlete to do it.
- "training" has the last 4 weeks: the sessions that were planned and done, and the average effort from 1 to 10. Null: not known, so leave this out. Done less than half: keep the sessions short and simple, with no more than 2 drills each. Average effort of 8 or more: about a third less volume in week 1. Never add volume to make up for missed sessions.
- "drills" in "training" has the drills of the last 4 weeks, with the last dose and a "move". When you use one of these drills, week 1 starts from that dose, and the move says how: "more" = one small step up, in one thing only: 1 more set, or 1-2 more repetitions, or a little more distance or weight. "harder" = use the drill in "to" in its place, with a small dose. "same" = the same dose. "easier" = use the drill in "to" in its place, or with no "to" about half of the dose. "stop" = do not use it: it loads a sore place. These drills do not have to be in the plan: the priorities in "top" choose first. All the other rules (the lists with the allowed drills, equipment, level, injuries, knees that fall in, less volume in week 1) go before a move up. Say in the overview which drills are harder or easier than before, and why.
- "Hurts a little" in the injuries: easy work for that area, and stop when it gets worse. "Hurts a lot": nothing that loads that area, no sprints and no jumps if it is in the legs, hips or back, and say first to see a physio.
- Rebound jumps are hard: only when the drop jump or hop test coaching names them, and at most 3 × 5.
- Fit the drill and the volume to the level. Beginners: bodyweight or light weights, and no Single-leg bounds, Power clean, Nordic curl or Bounding. Hamstring slides are the easier exercise in place of the Nordic curl.
- Use only the equipment listed. With none, use bodyweight, a wall and cones.
- Strength exercises: choose what helps the top priorities. Keep 2 repetitions in reserve: never to failure. Nordic curl at most once a week, 2 × 3-5.
${weeks > 1 ? "- Each week builds on the week before: slightly more volume or harder versions of the same drills.\n" : ""}${sore.length ? `- These places are sore now: ${soreNames(limits).join(", ")}. Never use these drills, and no other exercise that loads these places: ${ALL.filter((d) => !safeFor(d, sore))
  .map((d) => d.title)
  .join(", ")}.${sore.some((s) => s !== "back") ? " Sprints only with no pain, at 80% or less, and not longer than 20 m." : ""}\n` : ""}- Respect injuries and limits. Leave out anything that loads an injured area and say to see a physio.
- End with a re-test of the same tests, filmed as before with a still camera, and compare.
- Write plainly for an athlete. Say how hard in words or percent, not RPE. This is a suggestion for a coach to check.
${field ? fieldRules({ gym, fieldStrength }) : ""}${gym ? gymRules({ field }) : ""}`;

const text = (v, max = 300) => String(v ?? "").slice(0, max);

export const POST = (req) =>
  handle(req, async ({ tests = [], top = [], training = null, athlete = {} }) => {
    if (!tests.length) throw new Error("pick at least one test.");
    const weeks = Math.min(4, Math.max(1, Math.round(Number(athlete.weeks)) || 2));
    const counts = sessionCounts(athlete);
    const shape = { weeks, ...counts, fieldStrength: !counts.gym && Boolean(athlete.fieldStrength) };
    const details = {
      level: text(athlete.level, 20) || "Representative",
      equipment: text(athlete.equipment) || "None",
      injuriesOrLimits: text(athlete.limits, 1000) || "None",
    };
    const { output } = await generateText({
      model,
      system: systemPrompt({ ...shape, limits: details.injuriesOrLimits }),
      prompt: JSON.stringify({ athlete: details, training, top, tests }),
      output: Output.object({ schema: planSchema(shape) }),
    });
    const made = planWeeks(output.weeks, counts, soreIn(details.injuriesOrLimits));
    if (counts.field && !shape.fieldStrength) {
      for (const s of made.flatMap((w) => w.sessions)) if (s.place === "field") s.strength = [];
    }
    return { ...output, weeks: made };
  });
