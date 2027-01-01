import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { repeatCoach } from "@/lib/coaching";
import { REPEAT_CATEGORIES, REPEAT_FIXES, repeatRatings, repeatTargets, repeatWarnings } from "@/lib/repeat";
import { FixList, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const h2 = "font-display text-2xl leading-tight font-semibold";
const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };

// Every number of one repeat sprint test. result: from analyseRepeat(). onSeek (optional): jumps the video to a time.
// previous (optional): the test before, for the last column of All metrics.
// history (optional): what the older tests say about the faults, from historyOf().
export default function RepeatResult({ result: r, profile, previous, history, onSeek }) {
  const targets = repeatTargets(profile ?? {});
  const { metrics, categories, overall } = repeatRatings(r, targets);
  const coaching = repeatCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  const warnings = repeatWarnings(r);
  const newGoal = (
    <NewGoal profile={profile} metrics={metrics} keys={["meanSeconds"]}>
      Check first that the cones are 30 m apart.
    </NewGoal>
  );
  const groups = [
    [
      "The speed",
      null,
      [
        ["Average 30 m", fmt(r.meanSeconds, "s"), "Of all the sprints. This is the best number to compare over time."],
        ["Best 30 m", fmt(r.bestSeconds, "s"), "The fastest sprint of this test."],
      ],
    ],
    [
      "Staying fast",
      null,
      [
        ["Speed drop", `${r.dropPct.toFixed(1)}%`, "How much slower the average is than the best sprint. 0% = all the same."],
        ["A new sprint each", `${Math.round(r.everySeconds)} s`, "From start to start. The test needs 30 s."],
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
              ["Average 30 m", fmt(r.meanSeconds, "s")],
              ["Best 30 m", fmt(r.bestSeconds, "s")],
              ["Speed drop", `${r.dropPct.toFixed(1)}%`],
              ["Sprints", r.count],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-display text-3xl leading-tight font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <CategoryBars categories={categories} />
        </section>
        {warnings.length > 0 && (
          <section role="alert" className={`${card} space-y-2 text-sm`}>
            {warnings.map((text) => (
              <p key={text} className="flex gap-2">
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
                {text}
              </p>
            ))}
          </section>
        )}
        {newGoal}
        <SprintList sprints={r.sprints} onSeek={onSeek} />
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
              : "The target for the average comes from the 30 m target of the sprint times. Both targets are rough."}{" "}
            Set your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={REPEAT_CATEGORIES} fixes={REPEAT_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={REPEAT_CATEGORIES}
        previous={previous && { ...previous, metrics: repeatRatings(previous.result, targets).metrics }}
        note="The target for the average comes from the 30 m target of the sprint times. A small speed drop is good only when the best sprint is fast. Set your own targets on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}

function SprintList({ sprints, onSeek }) {
  const most = Math.max(...sprints.map((s) => s.slowerPct), 1);
  return (
    <section className={`${card} overflow-x-auto`}>
      <h2 className={`${h2} mb-3`}>Each sprint</h2>
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="text-muted-foreground">
          <tr>
            <th className="py-1.5 pr-4 font-normal">Sprint</th>
            <th className="pr-4 font-normal">30 m</th>
            <th className="w-1/2 pr-4 font-normal">Slower than the best</th>
            {onSeek && (
              <th>
                <span className="sr-only">Video</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {sprints.map((s, i) => (
            <tr key={s.at} className="border-t">
              <td className="py-1.5 pr-4">{i + 1}</td>
              <td className="pr-4 font-medium">{fmt(s.seconds, "s")}</td>
              <td className="pr-4">
                <span className="flex items-center gap-3">
                  <span className="w-12 shrink-0">{s.slowerPct ? `+${s.slowerPct.toFixed(1)}%` : "Best"}</span>
                  <span
                    aria-hidden
                    className="h-2 rounded-full bg-[var(--series-2)]"
                    style={{ width: `${(60 * s.slowerPct) / most}%` }}
                  />
                </span>
              </td>
              {onSeek && (
                <td className="text-right">
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                    aria-label={`Watch sprint ${i + 1}`}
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
