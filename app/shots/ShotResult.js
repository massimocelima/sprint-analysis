import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { shotCoach } from "@/lib/coaching";
import { shotMoments } from "@/lib/moments";
import { SHOT_CATEGORIES, SHOT_FIXES, shotRatings, shotTargets } from "@/lib/shot";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const h2 = "font-display text-2xl leading-tight font-semibold";
const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };

// Every number of one shooting test, with one foot. result: from analyseShot(). side: the kicking foot. onSeek (optional):
// jumps the video to a time. previous (optional): the test before with this foot, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function ShotResult({ result: r, side, profile, previous, history, moments, poses, onSeek }) {
  const targets = shotTargets(profile ?? {});
  const { metrics, categories, overall } = shotRatings(r, targets);
  const coaching = shotCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  const newGoal = r.fits && (
    <NewGoal profile={profile} metrics={metrics} keys={["ballKmh"]}>
      Check first that the flat cones are 3 m apart.
    </NewGoal>
  );
  const groups = [
    [
      "The ball",
      "Of the fastest shot.",
      [
        ["Ball speed", fmt(r.ballKmh, "km/h"), "Just after the kick. A shot to the side looks slower than it is."],
        [
          "Launch angle",
          fmt(r.launch, "°"),
          "How steep the ball goes up. 0° is along the ground. There is no best number: it depends on the shot.",
        ],
      ],
    ],
    [
      "The standing leg",
      r.count > 1 ? `The average of ${r.count} shots.` : null,
      [
        [
          "Standing foot",
          fmt(r.plantCm, "cm"),
          "How far the middle of the foot is behind the middle of the ball. A minus number = in front of the ball.",
        ],
        ["Knee bend", fmt(r.plantKnee, "°"), "At the kick. 0° is a straight leg."],
      ],
    ],
    [
      "The body and the swing",
      r.count > 1 ? `The average of ${r.count} shots.` : null,
      [
        ["Lean back", fmt(r.lean, "°"), "How far the body leans back at the kick. A minus number = over the ball."],
        [
          "Swing back",
          fmt(r.backswing, "°"),
          "The most the kicking knee bends before the kick. More bend = more speed.",
        ],
      ],
    ],
  ];
  const panels = {
    overview: (
      <>
        <section className={`${card} grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12`}>
          <ScoreRing score={overall} />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {[
              ["Ball speed", fmt(r.ballKmh, "km/h")],
              ["Launch angle", fmt(r.launch, "°")],
              ["Standing foot", fmt(r.plantCm, "cm")],
              ["Swing back", fmt(r.backswing, "°")],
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
          <h2 className={h2}>Shots with the {side} foot</h2>
          <p className="text-sm text-muted-foreground">
            The ball speed is of the fastest shot. A hard shot is not always a good shot: shots on target are often
            slower. This test does not check if the ball hits the target.
          </p>
          {!r.fits && (
            <p role="alert" className="flex gap-2 text-sm">
              <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />A ball speed of{" "}
              {fmt(r.ballKmh, "km/h")} cannot be right. Check the video speed, the 3 m between the flat cones, and the
              taps on the ball.
            </p>
          )}
        </section>
        {moments && <KeyMoments moments={shotMoments(r, metrics)} links={moments} poses={poses} />}
        <NumberGroups groups={groups} />
        <ShotList shots={r.shots} onSeek={onSeek} />
      </>
    ),
    fix: (
      <>
        {newGoal}
        <section className={card}>
          <h2 className={h2}>Know what to fix</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Each number against its target.{" "}
            {own
              ? "Some targets are the profile's own."
              : "The ball speed target comes from the age, the sex and the level. The others are rough: good players do not all shoot the same way."}{" "}
            Set your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={SHOT_CATEGORIES} fixes={SHOT_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={SHOT_CATEGORIES}
        previous={previous && { ...previous, metrics: shotRatings(previous.result, targets).metrics }}
        note="The ball speed target comes from the age, the sex and the level. It is the same for both feet, but the weaker foot is often 10 to 15% slower. All the targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}

function ShotList({ shots, onSeek }) {
  return (
    <section className={`${card} overflow-x-auto`}>
      <h2 className={`${h2} mb-3`}>Each shot</h2>
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="text-muted-foreground">
          <tr>
            {["Shot", "Ball speed", "Launch angle", "Standing foot", "Lean back"].map((name) => (
              <th key={name} className="py-1.5 pr-4 font-normal">
                {name}
              </th>
            ))}
            {onSeek && (
              <th>
                <span className="sr-only">Video</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {shots.map((s, i) => (
            <tr key={s.at} className="border-t">
              <td className="py-1.5 pr-4">{i + 1}</td>
              <td className="pr-4 font-medium">{fmt(s.ballKmh, "km/h")}</td>
              <td className="pr-4">{fmt(s.launch, "°")}</td>
              <td className="pr-4">{fmt(s.plantCm, "cm")}</td>
              <td className="pr-4">{fmt(s.lean, "°")}</td>
              {onSeek && (
                <td className="text-right">
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                    aria-label={`Watch shot ${i + 1}`}
                    onClick={() => onSeek(Math.max(0, s.at - 1))}
                  >
                    <Play /> Watch
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
