import { generateText, Output } from "ai";
import { z } from "zod";
import { handle, model } from "@/lib/ai";
import { ALL, DRILLS, drillPage } from "@/lib/drills";
import { TARGETS } from "@/lib/sprint";
import { EXERCISES } from "@/lib/strength";

export const maxDuration = 180; // a plan can take more than a minute; give the model time when deployed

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

const Plan = z.object({
  overview: z.string().describe("2-3 plain sentences: what the 2 weeks fix and why"),
  weeks: z
    .array(z.object({ week: z.number(), goal: z.string(), sessions: z.array(Session) }))
    .describe("Exactly 2 weeks"),
  retest: z.string().describe("How to film and re-test at the end of week 2"),
  safety: z.string().describe("One or two lines on load and stopping if something hurts"),
});

// "Sled sprints (needs Sled): torso angle, shin angle"
const DRILL_LIST = DRILLS.map(
  ({ title, equipment, metrics }) =>
    `${title}${equipment ? ` (needs ${equipment.join(" or ")})` : ""}: ${metrics.map((key) => TARGETS[key].label.replace(/ \(.*/, "").toLowerCase()).join(", ")}`,
).join("\n  ");

const SYSTEM = `You are a sprint coach writing a 2-week training plan to fix acceleration faults (first 10 m).
You get: video measurements with targets, the ranked coaching priorities with the drills that fit each one, and the athlete's details.
- Each week has exactly the number of sessions the athlete can train. Label them Day 1, Day 2, ...
- Work on the top priority most. Every session says which fault it targets.
- Technique drills: use only the drills in this list, with exactly these names. Each line says what the drill helps.
  ${DRILL_LIST}
  Pogo jumps and Ankle hops are also allowed as technique drills (ground contact time).
  - Start from the "drills" of the priorities: they fit the fault. Take another drill from the list only as an easier version or to prepare for one of these.
  - Fit the drill to the level: no Single-leg bounds for beginners and school athletes.
- Use only the equipment listed. With none, use bodyweight, a wall and cones.
- Fit the volume to the level. Acceleration sprints are 10-30 m, with about 1 minute of rest per 10 m.
  Keep total sprint distance per session under about 300 m for beginners and school athletes.
- Never put two hard sprint sessions on back-to-back days without saying to rest between them.
- Week 2 builds on week 1: slightly more volume or harder versions of the same drills.
- Strength training, only if the athlete's strengthTraining is "Yes" (if "No", every strength list is []):
  - Put it in 1 session a week, or in 2 when there are 3 or more sessions. Use the days with sprints: it comes after them. Light days stay light.
  - Never put it on the day before a hard sprint session.
  - Use only these exercises, with exactly these names: ${EXERCISES.map((e) => e.name).join(", ")}.
  - Choose what helps the top priorities. Fit the level and the equipment: without gym weights, use bodyweight only. Beginners and school athletes use bodyweight or light weights, and no Power clean, Nordic curl or Bounding.
  - Keep 2 repetitions in reserve: never to failure. Nordic curl at most once a week, 2 × 3-5.
- A sore or injured hamstring: none of these: ${ALL.filter((d) => d.avoidWithSoreHamstring)
  .map((d) => d.title)
  .join(", ")}. Sprints only with no pain, at 80% or less, and not longer than 20 m.
- Respect injuries and limits. Leave out anything that loads an injured area and say to see a physio.
- End with a re-test: film the start again, side-on with a still camera, and compare.
- Write plainly for an athlete. Say how hard in words or percent, not RPE. This is a suggestion for a coach to check.`;

const text = (v, max = 300) => String(v ?? "").slice(0, max);

export const POST = (req) =>
  handle(req, async ({ analysis, coaching, athlete = {} }) => {
    const details = {
      sessionsPerWeek: Math.min(6, Math.max(1, Math.round(Number(athlete.sessionsPerWeek)) || 3)),
      level: text(athlete.level, 20) || "Club",
      equipment: text(athlete.equipment) || "None",
      injuriesOrLimits: text(athlete.limits) || "None",
      strengthTraining: athlete.strength ? "Yes" : "No",
    };
    const { output } = await generateText({
      model,
      system: SYSTEM,
      prompt: JSON.stringify({ athlete: details, coachingPriorities: coaching, measurements: analysis }),
      output: Output.object({ schema: Plan }),
    });
    for (const s of output.weeks.flatMap((w) => w.sessions)) {
      if (!athlete.strength) s.strength = [];
      // leave out a drill that the app does not know, but never all of them
      const known = s.drills.filter((d) => drillPage(d.name));
      if (known.length) s.drills = known;
    }
    return output;
  });
