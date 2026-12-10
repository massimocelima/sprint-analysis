import { generateText, Output } from "ai";
import { z } from "zod";
import { handle, model } from "@/lib/ai";

export const maxDuration = 60; // plans are long; give the model time when deployed

const Session = z.object({
  day: z.string().describe('Short label, e.g. "Day 1"'),
  focus: z.string().describe("The fault this session works on"),
  warmup: z.string().describe("Warm-up in one or two lines"),
  drills: z
    .array(
      z.object({
        name: z.string(),
        dose: z.string().describe("Sets × reps or distance, and rest"),
        cue: z.string().describe("One short coaching cue"),
      }),
    )
    .describe("2 to 4 technique drills"),
  sprints: z.string().describe("Main sprint work: distances, reps, full rest. Or 'None' on a light day"),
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

const SYSTEM = `You are a sprint coach writing a 2-week training plan to fix acceleration faults (first 10 m).
You get: video measurements with targets, the ranked coaching priorities, and the athlete's details.
- Each week has exactly the number of sessions the athlete can train. Label them Day 1, Day 2, ...
- Work on the top priority most. Every session says which fault it targets.
- Use only the equipment listed. With none, use bodyweight, a wall and cones.
- Fit the volume to the level. Acceleration sprints are 10-30 m, with about 1 minute of rest per 10 m.
  Keep total sprint distance per session under about 300 m for beginners and school athletes.
- Never put two hard sprint sessions on back-to-back days without saying to rest between them.
- Week 2 builds on week 1: slightly more volume or harder versions of the same drills.
- Respect injuries and limits. Leave out anything that loads an injured area and say to see a physio.
- End with a re-test: film the start again, side-on with a still camera, and compare.
- Write plainly for an athlete. This is a suggestion for a coach to check.`;

const text = (v, max = 300) => String(v ?? "").slice(0, max);

export const POST = (req) =>
  handle(req, async ({ analysis, coaching, athlete = {} }) => {
    const details = {
      sessionsPerWeek: Math.min(6, Math.max(1, Math.round(Number(athlete.sessionsPerWeek)) || 3)),
      level: text(athlete.level, 20) || "Club",
      equipment: text(athlete.equipment) || "None",
      injuriesOrLimits: text(athlete.limits) || "None",
    };
    const { output } = await generateText({
      model,
      system: SYSTEM,
      prompt: JSON.stringify({ athlete: details, coachingPriorities: coaching, measurements: analysis }),
      output: Output.object({ schema: Plan }),
    });
    return output;
  });
