import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { card } from "../bits";

const h2 = "font-display text-2xl leading-tight font-semibold";

// Every number of one 505, in groups. result: from analyseTurn(). side: the foot the athlete turns on.
// onSeek (optional): jumps the video to a time.
export default function TurnResult({ result: r, side, onSeek }) {
  const { plant, braking, exit } = r;
  const groups = [
    [
      "Time",
      null,
      [
        ["505 time", fmt(r.seconds, "s"), "From the hips at cone A, to the turn, and back past cone A. Lower is better."],
        ["In: braking", fmt(r.inSeconds, "s"), "From cone A to the turn."],
        ["Out: speeding up", fmt(r.outSeconds, "s"), "From the turn back to cone A."],
      ],
    ],
    [
      "Speed",
      "From the hips.",
      [
        ["Entry speed", fmt(r.entrySpeed, "m/s"), "At cone A on the way in. A slow entry makes the turn easy, and the 505 time looks better than the skill."],
        ["Braking power", fmt(r.brakeRate, "m/s²"), "How fast the speed drops from cone A to the turn. Higher is better: the player can stop hard."],
        ["Time stopped", fmt(r.stopSeconds, "s"), "How long the hips are almost still at the turn. Lower is better: a long stop is lost time."],
        ["Exit speed", fmt(r.exitSpeed, "m/s"), "At cone A on the way back. Higher is better."],
      ],
    ],
    [
      "The turn",
      plant ? `The ${plant.side} foot is on the ground at the turn.` : "The app could not find the foot on the ground at the turn. Keep the feet in the picture.",
      [
        ["Turn foot contact", fmt(plant?.contactMs, "ms"), "How long the turning foot stays on the ground. Lower is better: a quick turn, with the braking done before it."],
        ["Braking step", fmt(braking?.placementCm, "cm"), "How far ahead of the hips the step before the turn lands. Further ahead brakes more, so the turn foot has less to do."],
        ["Knee angle", fmt(plant?.kneeAngle, "°"), "The most the turning knee bends. 180° is straight. Lower = a lower, more stable turn."],
        ["Hip drop", fmt(r.hipDropCm, "cm"), "How much lower the hips get in the turn than at cone A."],
        ["Lean at the turn", fmt(plant?.lean, "°"), "The trunk away from upright. + = leaning towards the way back, ready to push off. − = still leaning into the run."],
      ],
    ],
    [
      "First 2 steps out",
      exit ? null : "The app could not find 2 steps after the turn.",
      [
        ["Lean out", fmt(exit?.lean, "°"), "The trunk towards the way back, as the feet land. A clear forward lean, as in a sprint start, pushes back to speed."],
        ["Step rate", fmt(exit?.stepRate, "steps/s"), "From the turn foot to the second step out. Higher is better."],
      ],
    ],
  ];
  return (
    <div className="space-y-5">
      <section className={`${card} space-y-2`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className={h2}>505, turning on the {side} foot</h2>
          {onSeek && (
            <Button variant="outline" onClick={() => onSeek(Math.max(0, r.at - 1))}>
              <Play /> Watch the turn
            </Button>
          )}
        </div>
        {plant && plant.side !== side && (
          <p className="text-sm text-muted-foreground">
            The app saw the {plant.side} foot at the turn. Check the foot chosen for this test, or the left and right in
            the video.
          </p>
        )}
        {!r.fits && (
          <p role="alert" className="flex gap-2 text-sm">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
            The hips turn {fmt(r.turnAtM, "m")} past cone A, not near cone B. Check that the cones are 5 m apart and
            that you marked cone A and cone B.
          </p>
        )}
      </section>
      {groups.map(([title, text, items]) => (
        <section key={title} className={`${card} space-y-4`}>
          <div>
            <h2 className={h2}>{title}</h2>
            {text && <p className="text-sm text-muted-foreground">{text}</p>}
          </div>
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(([label, value, about]) => (
              <div key={label} className="space-y-1">
                <dt className="text-sm font-medium">{label}</dt>
                <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{value}</dd>
                <dd className="text-sm text-muted-foreground">{about}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
