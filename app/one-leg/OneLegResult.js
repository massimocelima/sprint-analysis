import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { oneLegCoach } from "@/lib/coaching";
import { oneLegMoments } from "@/lib/moments";
import { ONE_LEG_CATEGORIES, ONE_LEG_FIXES, ONE_LEG_TARGETS, oneLegRatings, oneLegTargets } from "@/lib/oneLeg";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, SplitRing, Status } from "../bits";

const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };
const section = "font-display text-2xl leading-tight font-semibold";
const SIDES = ["left", "right"];
const ABOUT = {
  heightCm: "The best jump on this leg, from the time in the air.",
  kneeInDip: "How far the knee goes inside the line from the hip to the ankle, before the jump. 0 or less is good.",
  kneeInLanding: "The same, in the first 0.4 s after the landing.",
  hipDrop: "How much the hip of the free leg is lower than the other hip at the landing. Level is good.",
  lean: "How far the body leans to a side at the landing. Tall is good.",
  holdSeconds: "How long the athlete stands still on this leg after the landing, up to 2 s.",
};

// Every number of one one-leg jump test. result: from analyseOneLeg(). onSeek (optional) jumps the video to a time.
// previous (optional): the test before, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function OneLegResult({ result: r, profile, previous, history, moments, poses, onSeek }) {
  const targets = oneLegTargets(profile ?? {});
  const { metrics, categories } = oneLegRatings(r, targets);
  const legs = Object.fromEntries(SIDES.map((side) => [side, oneLegRatings(r, targets, side)]));
  const coaching = oneLegCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  const newGoal = <NewGoal profile={profile} metrics={metrics} keys={["heightCm"]} />;
  const missing = SIDES.find((side) => !r[side]);
  const main = [
    ["Left leg", fmt(r.left?.heightCm, "cm")],
    ["Right leg", fmt(r.right?.heightCm, "cm")],
    ["Difference", fmt(r.diffPct, "%")],
    ["Lower jump", r.weaker && r.diffPct >= 0.5 ? r.weaker[0].toUpperCase() + r.weaker.slice(1) : "–"],
  ];
  const panels = {
    overview: (
      <>
        <section className={`${card} grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12`}>
          <SplitRing left={legs.left.overall} right={legs.right.overall} />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {main.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-display text-3xl leading-tight font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <CategoryBars categories={categories} />
        </section>
        {newGoal}
        {missing && (
          <p role="alert" className={`${card} flex gap-2 text-sm`}>
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
            The app found no jump on the {missing} leg, so it cannot compare the two legs. Keep the free foot clearly
            off the floor.
          </p>
        )}
        <section className={`${card} overflow-x-auto`}>
          <h2 className={section}>Left against right</h2>
          <p className="mb-3 text-sm text-muted-foreground">
            The height is the best jump on each leg. The other numbers are the average of the jumps on that leg.
          </p>
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                <th className="py-2 pr-4 font-normal">Metric</th>
                <th className="py-2 pr-4 font-normal">Left leg</th>
                <th className="py-2 pr-4 font-normal">Right leg</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(ABOUT).map(([key, about]) => (
                <tr key={key} className="border-t align-top">
                  <td className="py-2.5 pr-4">
                    <span className="font-medium">{ONE_LEG_TARGETS[key].label}</span>
                    <span className="block max-w-prose text-muted-foreground">{about}</span>
                  </td>
                  {SIDES.map((side) => {
                    const x = legs[side].metrics[key];
                    return (
                      <td key={side} className="py-2.5 pr-4 whitespace-nowrap tabular-nums">
                        {x.value == null ? "–" : <Status score={x.score} label={fmt(x.value, x.unit)} />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        {moments && <KeyMoments moments={oneLegMoments(r, legs)} links={moments} poses={poses} />}
        <JumpList jumps={r.jumps} onSeek={onSeek} />
      </>
    ),
    fix: (
      <>
        {newGoal}
        <section className={card}>
          <h2 className={section}>Know what to fix</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            The number of the worse leg against its target.{" "}
            {own ? "Some targets are the profile's own." : "The targets are rough."} Set your own on the profile page.
            Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={ONE_LEG_CATEGORIES} fixes={ONE_LEG_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={ONE_LEG_CATEGORIES}
        previous={previous && { ...previous, metrics: oneLegRatings(previous.result, targets).metrics }}
        note="Each value is of the worse leg. The jump height target comes from the age, the sex and the level. All the targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}

function JumpList({ jumps, onSeek }) {
  return (
    <section className={`${card} overflow-x-auto`}>
      <h2 className={`${section} mb-3`}>Each jump</h2>
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="text-muted-foreground">
          <tr>
            {["Jump", "Leg", "Height", "Knee in, landing", "Hold"].map((name) => (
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
          {jumps.map((j, i) => (
            <tr key={j.at} className="border-t">
              <td className="py-1.5 pr-4">{i + 1}</td>
              <td className="pr-4 capitalize">{j.side}</td>
              <td className="pr-4 font-medium">{fmt(j.heightCm, "cm")}</td>
              <td className="pr-4">{fmt(j.kneeInLanding, "cm")}</td>
              <td className="pr-4">{fmt(j.holdSeconds, "s")}</td>
              {onSeek && (
                <td className="text-right">
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0"
                    aria-label={`Watch jump ${i + 1}`}
                    onClick={() => onSeek(Math.max(0, j.at - 1))}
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
