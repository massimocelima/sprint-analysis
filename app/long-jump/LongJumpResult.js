import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { longJumpCoach } from "@/lib/coaching";
import { LONG_JUMP_CATEGORIES, LONG_JUMP_FIXES, longJumpRatings, longJumpTargets } from "@/lib/longJump";
import { longJumpMoments } from "@/lib/moments";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const h2 = "font-display text-2xl leading-tight font-semibold";
const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };

// Every number of one standing long jump video, for the longest jump. result: from analyseLongJump(). onSeek (optional):
// jumps the video to a time. previous (optional): the test before, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function LongJumpResult({ result: r, profile, previous, history, moments, poses, onSeek }) {
  const targets = longJumpTargets(profile ?? {});
  const { metrics, categories, overall } = longJumpRatings(r, targets);
  const coaching = longJumpCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  const newGoal = r.fits && (
    <NewGoal profile={profile} metrics={metrics} keys={["distanceCm"]}>
      Check first that the two marks are 3 m apart.
    </NewGoal>
  );
  const groups = [
    [
      "The jump",
      "For the longest jump.",
      [
        ["Jump distance", fmt(r.distanceCm, "cm"), "From the toes at the start to the heel that lands nearest."],
        ...(profile?.heightCm
          ? [
              [
                "Against the height",
                `${(r.distanceCm / profile.heightCm).toFixed(2)} ×`,
                "The distance divided by the height of the athlete. Use it to compare a tall and a short athlete.",
              ],
            ]
          : []),
        [
          "Take-off angle",
          fmt(r.angle, "°"),
          "How steep the hips go up. 0° is flat. Most people jump at 30 to 40°. A little flatter is often as good.",
        ],
      ],
    ],
    [
      "The push",
      "When the feet leave the ground. 180° is straight.",
      [
        ["Hip", fmt(r.hipExt, "°"), "A straight hip means that the push goes all the way."],
        ["Knee", fmt(r.kneeExt, "°"), "A straight knee means that the push goes all the way."],
      ],
    ],
    [
      "The landing",
      null,
      [
        ["Heels ahead of the hips", fmt(r.placementCm, "cm"), "Feet that reach to the front make the jump longer."],
        ["Knee angle", fmt(r.kneeAngle, "°"), "The deepest bend after the landing. 180° is straight. Lower is softer."],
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
              ["Jump distance", fmt(r.distanceCm, "cm")],
              ["Take-off angle", fmt(r.angle, "°")],
              ["Hip at take-off", fmt(r.hipExt, "°")],
              ["Knee, landing", fmt(r.kneeAngle, "°")],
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
        {!r.fits && (
          <p role="alert" className={`${card} flex gap-2 text-sm`}>
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
            The distance cannot be right: with these marks, the legs have an impossible length. Check that the marks are 3
            m apart, and mark them again.
          </p>
        )}
        {moments && <KeyMoments moments={longJumpMoments(r, metrics)} links={moments} poses={poses} />}
        {r.jumps.length > 1 && (
          <section className={`${card} text-sm`}>
            <h2 className={`${h2} mb-3`}>Each jump</h2>
            <ol className="space-y-1">
              {r.jumps.map((j, i) => (
                <li key={j.at} className="flex flex-wrap items-center gap-x-2 tabular-nums">
                  Jump {i + 1}: {fmt(j.distanceCm, "cm")}, {fmt(j.angle, "°")} up
                  {onSeek && (
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto p-0"
                      aria-label={`Watch jump ${i + 1}`}
                      onClick={() => onSeek(Math.max(0, j.at - 1.5))}
                    >
                      <Play /> Watch
                    </Button>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}
        <NumberGroups groups={groups} />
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
              : "The distance target comes from the age, the sex and the level. The others are rough."}{" "}
            Set your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={LONG_JUMP_CATEGORIES} fixes={LONG_JUMP_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={LONG_JUMP_CATEGORIES}
        previous={previous && { ...previous, metrics: longJumpRatings(previous.result, targets).metrics }}
        note="The distance target comes from the age, the sex and the level. The other targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}
