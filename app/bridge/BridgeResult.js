import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRIDGE_CATEGORIES, BRIDGE_FIXES, bridgeRatings, bridgeTargets } from "@/lib/bridge";
import { fmt } from "@/lib/coachPayload";
import { bridgeCoach } from "@/lib/coaching";
import { bridgeMoments } from "@/lib/moments";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const h2 = "font-display text-2xl leading-tight font-semibold";
const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };

// Every number of one bridge test, with one leg. result: from analyseBridge(). side: the leg that works. onSeek (optional):
// jumps the video to a time. previous (optional): the test before with this leg, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function BridgeResult({ result: r, side, profile, previous, history, moments, poses, onSeek }) {
  const targets = bridgeTargets(profile ?? {});
  const { metrics, categories, overall } = bridgeRatings(r, targets);
  const coaching = bridgeCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  const newGoal = (
    <NewGoal profile={profile} metrics={metrics} keys={["reps"]}>
      Check first that the box is about 60 cm high, and that the other leg did not help.
    </NewGoal>
  );
  const groups = [
    [
      "The lifts",
      null,
      [
        ["Full lifts", fmt(r.reps, "lifts"), "The hips came all the way up. Only these count."],
        ["Low lifts", fmt(r.partial, "lifts"), "The hips did not come all the way up. These do not count."],
        ["Time for one lift", fmt(r.repSeconds, "s"), "From one top to the next. Good is 1 s up and 1 s down."],
      ],
    ],
    [
      "The form",
      "The average of all lifts.",
      [
        ["Hips at the top", fmt(r.topAngle, "°"), "180° = the shoulder, the hip and the knee are in one line."],
        ["Knee at the start", fmt(r.kneeAngle, "°"), "180° = a straight leg. Good is a little bend, about 160°."],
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
              ["Full lifts", r.reps],
              ["Hips at the top", fmt(r.topAngle, "°")],
              ["Knee at the start", fmt(r.kneeAngle, "°")],
              ["Time for one lift", fmt(r.repSeconds, "s")],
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
          <h2 className={h2}>Lifts with the {side} leg</h2>
          <p className="text-sm text-muted-foreground">
            This test shows how long the back of the thigh can work. It does not show its top strength, and it cannot tell
            if the athlete will get hurt.
          </p>
        </section>
        {moments && <KeyMoments moments={bridgeMoments(r, metrics)} links={moments} poses={poses} />}
        <NumberGroups groups={groups} />
        <LiftList lifts={r.lifts} onSeek={onSeek} />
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
              : "The number of lifts comes from the age and the level. All the targets are rough."}{" "}
            Set your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={BRIDGE_CATEGORIES} fixes={BRIDGE_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={BRIDGE_CATEGORIES}
        previous={previous && { ...previous, metrics: bridgeRatings(previous.result, targets).metrics }}
        note="The target for the lifts comes from the age and the level. It is the same for both legs. All the targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}

function LiftList({ lifts, onSeek }) {
  return (
    <section className={`${card} overflow-x-auto`}>
      <h2 className={`${h2} mb-3`}>Each lift</h2>
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="text-muted-foreground">
          <tr>
            {["Lift", "Hips at the top", "Counts"].map((name) => (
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
          {lifts.map((l, i) => (
            <tr key={l.at} className="border-t">
              <td className="py-1.5 pr-4">{i + 1}</td>
              <td className="pr-4 font-medium">{fmt(l.angle, "°")}</td>
              <td className="pr-4">{l.full ? "Yes" : "No, too low"}</td>
              {onSeek && (
                <td className="text-right">
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                    aria-label={`Watch lift ${i + 1}`}
                    onClick={() => onSeek(Math.max(0, l.at - 1))}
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
