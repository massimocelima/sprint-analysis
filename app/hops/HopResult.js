import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { hopCoach } from "@/lib/coaching";
import { BEST, HOP_CATEGORIES, HOP_FIXES, HOPS, hopRatings, hopTargets } from "@/lib/hop";
import { hopMoments } from "@/lib/moments";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };
const section = "font-display text-2xl leading-tight font-semibold";

// Every number of one 10-5 hop test. result: from analyseHops(). onSeek (optional) jumps the video to a time.
// previous (optional): the test before, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function HopResult({ result: r, profile, previous, history, moments, poses, onSeek }) {
  const targets = hopTargets(profile ?? {});
  const { metrics, categories, overall } = hopRatings(r, targets);
  const best = r.jumps.find((h) => h.at === r.at); // the pictures are of this hop, so they get its numbers
  const coaching = hopCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  const newGoal = <NewGoal profile={profile} metrics={metrics} keys={["rsi", "heightCm"]} />;
  const main = [
    ["RSI", fmt(r.rsi, "")],
    ["Ground contact", fmt(r.contactMs, "ms")],
    ["Jump height", fmt(r.heightCm, "cm")],
    ["Hops", String(r.jumps.length)],
  ];
  const groups = [
    [
      "The hops",
      `The average of the best ${BEST} hops.`,
      [
        ["RSI", main[0][1], "Jump height in m divided by the ground contact in s. Higher is better: high and fast."],
        ["Jump height", main[2][1], "From the time in the air, as a jump mat measures it."],
      ],
    ],
    [
      "On the floor",
      "Between two jumps.",
      [
        ["Ground contact", main[1][1], "Lower is better. Under 250 ms, the legs work like a spring."],
        ["Bend", fmt(r.bendCm, "cm"), "How far the hips go down. A small bend makes the contact short."],
        [
          "Knee in: left · right",
          `${fmt(r.kneesIn.left, "cm")} · ${fmt(r.kneesIn.right, "cm")}`,
          "How far each knee comes inside its ankle: the average of all the hops. 0 or less is good.",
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
        {r.jumps.length < HOPS && (
          <p role="alert" className={`${card} flex gap-2 text-sm`}>
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
            The app found {r.jumps.length} hops, not {HOPS}. The best hops are often the last ones, so a full test can
            give a higher score.
          </p>
        )}
        <HopList hops={r.jumps} onSeek={onSeek} />
        {moments && (
          <KeyMoments moments={hopMoments(r, hopRatings(best, targets).metrics)} links={moments} poses={poses} />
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
          <FixList metrics={metrics} categories={categories} keys={HOP_CATEGORIES} fixes={HOP_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={HOP_CATEGORIES}
        previous={previous && { ...previous, metrics: hopRatings(previous.result, targets).metrics }}
        note="The RSI target comes from the age group, the sex and the level. The other targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}

// The RSI of each hop as a bar, and all its numbers in a table. The hops that count are blue.
function HopList({ hops, onSeek }) {
  const top = Math.max(...hops.map((h) => h.rsi));
  const colour = (counts) => (counts ? "bg-(--series-1)" : "bg-muted-foreground/35");
  return (
    <section className={`${card} space-y-5`}>
      <div>
        <h2 className={section}>Each hop</h2>
        <p className="text-sm text-muted-foreground">The RSI of each hop, in the order of the video.</p>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {[
          [true, `The best ${BEST}: they make the score`],
          [false, "The other hops"],
        ].map(([counts, label]) => (
          <li key={label} className="flex items-center gap-2">
            <span aria-hidden className={`size-3 rounded-sm ${colour(counts)}`} />
            {label}
          </li>
        ))}
      </ul>
      {/* the table below has the same numbers */}
      <div aria-hidden className="flex h-44 items-end gap-2 border-b">
        {hops.map((h, i) => (
          <div
            key={h.at}
            title={`Hop ${i + 1}: RSI ${fmt(h.rsi, "")}`}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1 hover:bg-muted"
          >
            {h.counts && <span className="text-xs tabular-nums">{fmt(h.rsi, "")}</span>}
            <span
              className={`w-full max-w-8 rounded-t ${colour(h.counts)}`}
              style={{ height: `${(85 * h.rsi) / top}%` }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden className="-mt-4 flex gap-2 text-center text-xs text-muted-foreground tabular-nums">
        {hops.map((h, i) => (
          <span key={h.at} className="flex-1">
            {i + 1}
          </span>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              {["Hop", "RSI", "Ground contact", "Jump height"].map((name) => (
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
            {hops.map((h, i) => (
              <tr key={h.at} className="border-t">
                <td className="py-1.5 pr-4">
                  {i + 1}
                  {h.counts && <span className="text-muted-foreground"> · counts</span>}
                </td>
                <td className="pr-4 font-medium">{fmt(h.rsi, "")}</td>
                <td className="pr-4">{fmt(h.contactMs, "ms")}</td>
                <td className="pr-4">{fmt(h.heightCm, "cm")}</td>
                {onSeek && (
                  <td className="text-right">
                    <Button
                      variant="link"
                      size="sm"
                      className="h-auto p-0"
                      aria-label={`Watch hop ${i + 1}`}
                      onClick={() => onSeek(Math.max(0, h.at - 0.5))}
                    >
                      <Play /> Watch
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
