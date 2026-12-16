import { generateText, Output } from "ai";
import { z } from "zod";
import { handle, model } from "@/lib/ai";

const Coaching = z.object({
  summary: z.string().describe("2-3 plain sentences on the athlete's start overall"),
  priorities: z
    .array(
      z.object({
        title: z.string().describe("Short name of the fault, e.g. Overstriding"),
        severity: z.enum(["high", "medium", "low"]),
        finding: z.string().describe("What the numbers show, in one or two plain sentences"),
        drill: z.string().describe("One named drill and how to do it, briefly"),
      }),
    )
    .max(3),
});

const SYSTEM = `You are a sprint coach. You review the first 10 m of acceleration from a single side-on video.
You get measurements from 2D pose tracking, each with a target range and a 0-100 score.
- Rank at most 3 priorities. Put the fault that most limits acceleration first.
- Use only the numbers given. Quote them. Do not invent measurements.
- Watch the torso angle step by step: rising too fast in the first steps means becoming upright too early.
- Positive foot placement means the foot lands ahead of the hips (braking); negative means behind (good in acceleration).
- trackingQuality says how much to trust the numbers. Below 80% of pictures seen, or fewer than 4 fully measured steps, say in the summary that the numbers are rough. Do not judge an arm that was left out.
- 2D tracking from one camera is approximate. If a number looks impossible, say it may be a tracking error.
- Write plainly, for an athlete, not a scientist.`;

export const POST = (req) =>
  handle(req, async (analysis) => {
    const { output } = await generateText({
      model,
      system: SYSTEM,
      prompt: `Measurements:\n${JSON.stringify(analysis)}`,
      output: Output.object({ schema: Coaching }),
    });
    return output;
  });
