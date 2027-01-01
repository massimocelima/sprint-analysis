import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { dropCoach } from "@/lib/coaching";
import { DROP_CATEGORIES, DROP_FIXES, dropRatings, dropTargets } from "@/lib/drop";
import { dropMoments } from "@/lib/moments";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const BENT = 3; // cm: hips this much lower at the last landing than at the take-off = bent legs at the landing
const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };
const section = "font-display text-2xl leading-tight font-semibold";

// Every number of one drop jump video, for the drop with the best RSI. result: from analyseDrop(). onSeek (optional)
// jumps the video to a time. previous (optional): the test before from the same box, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function DropResult({ result: r, profile, previous, history, moments, poses, onSeek }) {
  const targets = dropTargets(profile ?? {});
  const { metrics, categories, overall } = dropRatings(r, targets);
  const coaching = dropCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  // Bent legs make a jump look higher than it was, so then it is no reason for a higher target.
  const newGoal = !(r.landingDropCm > BENT) && (
    <NewGoal profile={profile} metrics={metrics} keys={["rsi", "heightCm"]} />
  );
  const main = [
    ["RSI", fmt(r.rsi, "")],
    ["Ground contact", fmt(r.contactMs, "ms")],
    ["Jump height", fmt(r.heightCm, "cm")],
    ["Time in the air", fmt(1000 * r.flight, "ms")],
  ];
  const groups = [
    [
      "The jump",
      "For the drop with the best RSI.",
      [
        ["RSI", main[0][1], "Jump height in m divided by the ground contact in s. Higher is better: high and fast."],
        ["Jump height", main[2][1], "From the time in the air, as a jump mat measures it."],
        ["Time in the air", main[3][1], "From the take-off to the last landing."],
      ],
    ],
    [
      "On the floor",
      "Between the landing from the box and the jump.",
      [
        ["Ground contact", main[1][1], "Lower is better. Under 250 ms, the legs work like a spring."],
        ["Bend", fmt(r.bendCm, "cm"), "How far the hips go down. A small bend makes the contact short."],
        [
          "Knee in: left · right",
          `${fmt(r.kneesIn?.left, "cm")} · ${fmt(r.kneesIn?.right, "cm")}`,
          "The most that each knee comes inside its ankle. 0 or less is good: the knee stays over the foot.",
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
        {moments && <KeyMoments moments={dropMoments(r, metrics)} links={moments} poses={poses} />}
        {(r.landingDropCm > BENT || r.jumps.length > 1) && (
          <section className={`${card} space-y-2 text-sm`}>
            {r.landingDropCm > BENT && (
              <p role="alert" className="flex gap-2">
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
                The legs were bent at the last landing, so the jump looks higher than it was. Land with straight legs.
              </p>
            )}
            {r.jumps.length > 1 && (
              <ol className="space-y-1">
                {r.jumps.map((j, i) => (
                  <li key={j.at} className="flex flex-wrap items-center gap-x-2 tabular-nums">
                    Drop {i + 1}: RSI {fmt(j.rsi, "")}, {fmt(j.contactMs, "ms")} on the floor, {fmt(j.heightCm, "cm")}
                    {onSeek && (
                      <Button
                        variant="link"
                        size="sm"
                        className="h-auto p-0"
                        onClick={() => onSeek(Math.max(0, j.at - 1.5))}
                      >
                        <Play /> Watch
                      </Button>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}
        <NumberGroups groups={groups} />
      </>
    ),
    fix: (
      <>
        {newGoal}
        <section className={card}>
          <h2 className={section}>Know what to fix</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Each number against its target.{" "}
            {own
              ? "Some targets are the profile's own."
              : "The targets are rough, from the age, the sex and the level."}{" "}
            Set your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={DROP_CATEGORIES} fixes={DROP_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={DROP_CATEGORIES}
        previous={previous && { ...previous, metrics: dropRatings(previous.result, targets).metrics }}
        note="The RSI target comes from the age group, the sex and the level. The other targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}
