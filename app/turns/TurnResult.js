import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { turnCoach } from "@/lib/coaching";
import { turnMoments } from "@/lib/moments";
import { TURN_CATEGORIES, TURN_FIXES, turnRatings, turnTargets } from "@/lib/turn";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const h2 = "font-display text-2xl leading-tight font-semibold";
const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };

// Every number of one 505, in groups. result: from analyseTurn(). side: the foot the athlete turns on.
// onSeek (optional): jumps the video to a time.
// previous (optional): the test before, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function TurnResult({ result: r, side, profile, previous, history, moments, poses, onSeek }) {
  const targets = turnTargets(profile ?? {});
  const { metrics, categories, overall } = turnRatings(r, targets);
  const coaching = turnCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  const newGoal = r.fits && (
    <NewGoal profile={profile} metrics={metrics} keys={["seconds"]}>
      Check first that the cones are 5 m apart.
    </NewGoal>
  );
  const { plant, braking, exit } = r;
  const groups = [
    [
      "Time",
      null,
      [
        [
          "505 time",
          fmt(r.seconds, "s"),
          "From the hips at cone A, to the turn, and back past cone A. Lower is better.",
        ],
        ["In: braking", fmt(r.inSeconds, "s"), "From cone A to the turn."],
        ["Out: speeding up", fmt(r.outSeconds, "s"), "From the turn back to cone A."],
      ],
    ],
    [
      "Speed",
      "From the hips.",
      [
        [
          "Entry speed",
          fmt(r.entrySpeed, "m/s"),
          "At cone A on the way in. A slow entry makes the turn easy, and the 505 time looks better than the skill.",
        ],
        [
          "Braking power",
          fmt(r.brakeRate, "m/s²"),
          "How fast the speed drops from cone A to the turn. Higher is better: the player can stop hard.",
        ],
        [
          "Time stopped",
          fmt(r.stopSeconds, "s"),
          "How long the hips are almost still at the turn. Lower is better: a long stop is lost time.",
        ],
        ["Exit speed", fmt(r.exitSpeed, "m/s"), "At cone A on the way back. Higher is better."],
      ],
    ],
    [
      "The turn",
      plant
        ? `The ${plant.side} foot is on the ground at the turn.`
        : "The app could not find the foot on the ground at the turn. Keep the feet in the picture.",
      [
        [
          "Turn foot contact",
          fmt(plant?.contactMs, "ms"),
          "How long the turning foot stays on the ground. Lower is better: a quick turn, with the braking done before it.",
        ],
        [
          "Braking step",
          fmt(braking?.placementCm, "cm"),
          "How far ahead of the hips the step before the turn lands. Further ahead brakes more, so the turn foot has less to do.",
        ],
        [
          "Knee angle",
          fmt(plant?.kneeAngle, "°"),
          "The most the turning knee bends. 180° is straight. Lower = a lower, more stable turn.",
        ],
        ["Hip drop", fmt(r.hipDropCm, "cm"), "How much lower the hips get in the turn than at cone A."],
        [
          "Lean at the turn",
          fmt(plant?.lean, "°"),
          "The trunk away from upright. + = leaning towards the way back, ready to push off. − = still leaning into the run.",
        ],
      ],
    ],
    [
      "First 2 steps out",
      exit ? null : "The app could not find 2 steps after the turn.",
      [
        [
          "Lean out",
          fmt(exit?.lean, "°"),
          "The trunk towards the way back, as the feet land. A clear forward lean, as in a sprint start, pushes back to speed.",
        ],
        ["Step rate", fmt(exit?.stepRate, "steps/s"), "From the turn foot to the second step out. Higher is better."],
      ],
    ],
  ];
  const overview = (
    <>
      <section className={`${card} grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12`}>
        <ScoreRing score={overall} />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
          {[
            ["505 time", fmt(r.seconds, "s")],
            ["Time stopped", fmt(r.stopSeconds, "s")],
            ["Turn foot contact", fmt(plant?.contactMs, "ms")],
            ["Exit speed", fmt(r.exitSpeed, "m/s")],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-display text-3xl leading-tight font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <CategoryBars categories={categories} />
      </section>
      {newGoal}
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
      {moments && <KeyMoments moments={turnMoments(r, metrics)} links={moments} poses={poses} />}
      <NumberGroups groups={groups} />
    </>
  );
  const panels = {
    overview,
    fix: (
      <>
        {newGoal}
        <section className={card}>
          <h2 className={h2}>Know what to fix</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Each number against its target.{" "}
            {own
              ? "Some targets are the profile's own."
              : "The 505 time target comes from the age, the sex and the level. The others are rough."}{" "}
            Set your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={TURN_CATEGORIES} fixes={TURN_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={TURN_CATEGORIES}
        previous={previous && { ...previous, metrics: turnRatings(previous.result, targets).metrics }}
        note="The 505 time target comes from the age, the sex and the level. The other targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}
