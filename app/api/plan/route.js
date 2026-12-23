import { generateText, Output } from "ai";
import { z } from "zod";
import { handle, model } from "@/lib/ai";
import { ALL, DRILLS, drillPage } from "@/lib/drills";
import { TARGETS } from "@/lib/sprint";
import { BALL_GROUP, EXERCISES } from "@/lib/strength";

export const maxDuration = 300; // a 4-week plan can take more than a minute; give the model time when deployed

const Drill = z.object({
  name: z.string(),
  dose: z.string().describe("Sets × reps or distance, and rest"),
  cue: z.string().describe("One short coaching cue"),
});

const Session = z.object({
  day: z.string().describe('Short label, e.g. "Day 1"'),
  focus: z.string().describe("The fault this session works on"),
  warmup: z.string().describe("Warm-up in one or two lines"),
  drills: z.array(Drill).describe("2 to 4 technique drills. No strength exercises here"),
  sprints: z.string().describe("Main sprint work: distances, reps, full rest. Or 'None' on a light day"),
  strength: z.array(Drill).describe("2 or 3 strength exercises for after the sprints, or [] in a session without"),
  cooldown: z.string(),
});

// weeks: how many weeks the plan has, 1 to 4
const planSchema = (weeks) =>
  z.object({
    overview: z.string().describe("2-3 plain sentences: what the plan fixes and why"),
    weeks: z
      .array(z.object({ week: z.number(), goal: z.string(), sessions: z.array(Session) }))
      .length(weeks)
      .describe(`Exactly ${weeks} week(s)`),
    retest: z.string().describe(`Which tests to do again at the end of week ${weeks}, and how to film them`),
    safety: z.string().describe("One or two lines on load and stopping if something hurts"),
  });

// "Sled sprints (needs Sled): torso angle, shin angle"
const DRILL_LIST = DRILLS.map(
  ({ title, equipment, metrics, onlyWhenNamed }) =>
    `${title}${equipment ? ` (needs ${equipment.join(" or ")})` : ""}: ${onlyWhenNamed ? "braking and turning for the 505" : metrics.map((key) => TARGETS[key].label.replace(/ \(.*/, "").toLowerCase()).join(", ")}`,
).join("\n  ");

const systemPrompt = (weeks) => `You are a sprint and speed coach writing a ${weeks}-week training plan.
You get the athlete's details and the latest video tests that the coach chose. They can be: sprint acceleration (first 10 m), jump (countermovement jump), one-leg jump (left against right), drop jump (step off a box, land and jump at once), 10-5 hop test (one jump, then 10 quick, high hops), top speed (flying 10 m), change of direction (505 test, one per turning foot) and shooting (hard soccer shots, one per kicking foot).
Each test has its date, a summary, and up to 3 ranked priorities: the fault, the numbers against the target, and the drills that fit it.
- Each week has exactly the number of sessions the athlete can train. Label them Day 1, Day 2, ...
- Work on the high-severity priorities most, across all the tests. Every session says which fault it targets.
- Give each test its own kind of work: acceleration sprints of 10-30 m for acceleration, flying sprints (a 20-30 m run-in, then 10-20 m fast) for top speed, 505 turns on the weaker foot for change of direction, jumps or plyometrics for the jump, one-leg strength and still one-leg landings for the one-leg jump (the weaker leg starts each set, and both legs do the same number), and short, stiff contacts (pogo jumps, ankle hops, rebound jumps) for the drop jump and the 10-5 hop test (one share of this work, also when both are in the list). For shooting: the ball drills, first slow for the technique, then hard shots: at most 15 hard shots in a session, also with the weaker foot, never on a sore groin, hip or thigh; and Copenhagen planks 1 or 2 times a week for the groin, never on the day before hard shots. Leave out the kind of a test that is not in the list.
- If the knees fall in on a jump, one-leg jump, drop jump or hop, train soft landings with the knees over the toes first, and give no hard jumps that week.
- Technique drills: use only the drills in this list, with exactly these names. Each line says what the drill helps.
  ${DRILL_LIST}
  Pogo jumps, Ankle hops and Rebound jumps are also allowed as technique drills (ground contact time). Rebound jumps are harder: only when the drop jump or hop test coaching names them, and at most 3 × 5.
  Only when a shooting test is in the list, these ball drills are also allowed as technique drills: ${EXERCISES.filter(
    (e) => e.group === BALL_GROUP,
  )
    .map((e) => e.name)
    .join(", ")}.
  - Start from the "drills" of the priorities: they fit the fault. Take another drill from the list only as an easier version or to prepare for one of these.
  - Fit the drill to the level: no Single-leg bounds for beginners.
- Use only the equipment listed. With none, use bodyweight, a wall and cones.
- Fit the volume to the level. Rest about 1 minute per 10 m of sprint, and 1-2 minutes between turns.
  Keep total sprint distance per session under about 300 m for beginners.
- Never put two hard sprint sessions on back-to-back days without saying to rest between them.
${weeks > 1 ? "- Each week builds on the week before: slightly more volume or harder versions of the same drills.\n" : ""}- Strength training, only if the athlete's strengthTraining is "Yes" (if "No", every strength list is []):
  - Put it in 1 session a week, or in 2 when there are 3 or more sessions. Use the days with sprints: it comes after them. Light days stay light.
  - Never put it on the day before a hard sprint session.
  - Use only these exercises, with exactly these names: ${EXERCISES.filter((e) => e.group !== BALL_GROUP)
    .map((e) => e.name)
    .join(", ")}.
  - Choose what helps the top priorities. Fit the level and the equipment: without gym weights, use bodyweight only. Beginners use bodyweight or light weights, and no Power clean, Nordic curl or Bounding.
  - Keep 2 repetitions in reserve: never to failure. Nordic curl at most once a week, 2 × 3-5.
- A sore or injured hamstring: none of these: ${ALL.filter((d) => d.avoidWithSoreHamstring)
  .map((d) => d.title)
  .join(", ")}. Sprints only with no pain, at 80% or less, and not longer than 20 m.
- Respect injuries and limits. Leave out anything that loads an injured area and say to see a physio.
- End with a re-test of the same tests, filmed as before with a still camera, and compare.
- Write plainly for an athlete. Say how hard in words or percent, not RPE. This is a suggestion for a coach to check.`;

const text = (v, max = 300) => String(v ?? "").slice(0, max);

export const POST = (req) =>
  handle(req, async ({ tests = [], athlete = {} }) => {
    if (!tests.length) throw new Error("pick at least one test.");
    const weeks = Math.min(4, Math.max(1, Math.round(Number(athlete.weeks)) || 2));
    const details = {
      sessionsPerWeek: Math.min(6, Math.max(1, Math.round(Number(athlete.sessionsPerWeek)) || 3)),
      level: text(athlete.level, 20) || "Representative",
      equipment: text(athlete.equipment) || "None",
      injuriesOrLimits: text(athlete.limits) || "None",
      strengthTraining: athlete.strength ? "Yes" : "No",
    };
    const { output } = await generateText({
      model,
      system: systemPrompt(weeks),
      prompt: JSON.stringify({ athlete: details, tests }),
      output: Output.object({ schema: planSchema(weeks) }),
    });
    for (const s of output.weeks.flatMap((w) => w.sessions)) {
      if (!athlete.strength) s.strength = [];
      // leave out a drill that the app does not know, but never all of them
      const known = s.drills.filter((d) => drillPage(d.name));
      if (known.length) s.drills = known;
    }
    return output;
  });
