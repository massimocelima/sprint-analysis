import { ChevronRight, Info as InfoIcon, Play, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { ALL } from "@/lib/drills";
import { FLYING_CATEGORIES, FLYING_DRILLS, FLYING_FIXES, flyingRatings } from "@/lib/flying";
import { flyingCoach } from "@/lib/coaching";
import { FixList, Priority, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, ScoreRing, Status, status } from "../bits";

const section = "font-display text-2xl leading-tight font-semibold";
const kmh = (speed) => (speed == null ? "–" : `${Math.round(3.6 * speed)} km/h`);
const pair = (s, unit) => s && `Left ${fmt(s.left, unit)} · right ${fmt(s.right, unit)}`;
const TABS = {
  overview: "Overview",
  fix: "What to fix",
  metrics: "All metrics",
  coach: "Coach",
};

// Every number of one flying 10 m, in tabs as on the sprint acceleration page. result: from analyseFlying().
// onSeek (optional) jumps the video to a time. Runs saved before the steps were measured show "–" for them.
export default function FlyingResult({ result: r, profile, onSeek }) {
  const coaching = flyingCoach(r, { equipment: profile?.equipment, limits: profile?.limits });
  const { metrics: m, categories, overall } = flyingRatings(r);
  const s = r.steps;
  const notes = [
    s && {
      text: `The step numbers are the average of the ${s.count} steps between the cones.`,
    },
    s && {
      text: "The step targets are elite sprinter values, so team players often score lower. The technique targets are rough: tune them with your coach.",
    },
    r.heightCm && {
      text: `The step length target uses a height of ${r.heightCm} cm.`,
    },
    r.speedingUp && {
      warn: true,
      text: "The last 5 m is much faster than the first 5 m. The player was still speeding up: use a longer run-in.",
    },
    !r.fits && {
      warn: true,
      text: "This speed is not possible over 10 m. Check that the cones are 10 m apart and that you marked both.",
    },
    s === null && {
      warn: true,
      text: "The app could not find the steps between the cones. Keep the whole body and the feet in the picture.",
    },
    s?.count < 4 && {
      warn: true,
      text: "Only a few steps between the cones, so the step numbers are rough. Use slow motion (120 or 240 fps) if you can.",
    },
  ].filter(Boolean);
  const headlines = [
    ["Flying 10 m", fmt(r.seconds, "s")],
    ["Top speed", fmt(r.speed, "m/s")],
    ["Ground contact", fmt(m.contactMs.value, "ms")],
    ["Step frequency", fmt(m.stepFreq.value, "steps/s")],
  ];

  // For the fix list: the target as lo and hi, and the legs on their own where the app has them.
  const fixMetrics = Object.fromEntries(
    Object.entries(m).map(([key, x]) => [
      key,
      {
        ...x,
        lo: x.target?.lo,
        hi: x.target?.hi,
        sides: key === "contactMs" || key === "stepLength" ? s?.sides[key] : null,
      },
    ]),
  );

  const panels = {
    overview: (
      <>
        <section className={`${card} grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12`}>
          <ScoreRing score={overall} />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {headlines.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-display text-3xl leading-tight font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <CategoryBars categories={categories} />
        </section>

        <section className={`${card} flex flex-wrap items-center gap-x-8 gap-y-4`}>
          <div>
            <h2 className={section}>Speed</h2>
            <p className="text-sm text-muted-foreground">From the hips at cone A to the hips at cone B.</p>
          </div>
          <dl className="flex flex-1 flex-wrap gap-x-8 gap-y-3 tabular-nums">
            {[
              ["Top speed", kmh(r.speed)],
              ["First 5 m", fmt(r.firstHalf, "s")],
              ["Last 5 m", fmt(r.secondHalf, "s")],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-display text-3xl leading-tight font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {onSeek && (
            <Button variant="outline" onClick={() => onSeek(Math.max(0, r.at - 1))}>
              <Play /> Watch the 10 m
            </Button>
          )}
        </section>
        <section className={`${card} space-y-2 text-sm`}>
          <h2 className={section}>About this run</h2>
          {notes.map((n) => (
            <p key={n.text} className={`flex gap-2 ${n.warn ? "" : "text-muted-foreground"}`}>
              {n.warn ? (
                <TriangleAlert aria-label="Warning" className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
              ) : (
                <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              )}
              {n.text}
            </p>
          ))}
        </section>
      </>
    ),
    fix: (
      <>
        <section className={card}>
          <h2 className={section}>Know what to fix</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Each metric against its target, with a cue for what to work on. Open a row to see the fix.
          </p>
          <FixList metrics={fixMetrics} categories={categories} keys={FLYING_CATEGORIES} fixes={FLYING_FIXES} />
        </section>
        <Drills metrics={m} />
      </>
    ),
    metrics: (
      <section className={`${card} overflow-x-auto`}>
        <h2 className={`${section} mb-3`}>All metrics (between the cones)</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-2 pr-4 font-normal">Metric</th>
              <th className="py-2 pr-4 font-normal">Value</th>
              <th className="py-2 pr-4 font-normal">Target</th>
              <th className="py-2 pr-4 font-normal">Status</th>
              <th className="py-2 font-normal">Watch for</th>
            </tr>
          </thead>
          {categories.map((c) => (
            <tbody key={c.name}>
              <tr className="border-t border-border bg-muted">
                <th scope="rowgroup" colSpan={3} className="px-2 py-2 font-semibold">
                  {c.name}
                </th>
                <td colSpan={2} className="py-2 whitespace-nowrap tabular-nums">
                  <Status score={c.score} />{" "}
                  <span className="ml-1 text-muted-foreground">{c.score ?? "–"}/100 average</span>
                </td>
              </tr>
              {FLYING_CATEGORIES[c.name].map((key) => {
                const x = m[key];
                const sides =
                  key === "contactMs"
                    ? pair(s?.sides.contactMs, "ms")
                    : key === "stepLength" && pair(s?.sides.stepLength, "m");
                return (
                  <tr key={key} className="border-t border-border">
                    <td className="py-2 pr-4 pl-2 font-medium">{x.label}</td>
                    <td className="py-2 pr-4 tabular-nums">
                      {fmt(x.value, x.unit)}
                      {sides && <span className="block text-xs whitespace-nowrap text-muted-foreground">{sides}</span>}
                    </td>
                    <td className="py-2 pr-4 whitespace-nowrap tabular-nums text-muted-foreground">
                      {x.target ? `${fmt(x.target.lo, x.unit)} to ${fmt(x.target.hi, x.unit)}` : "Add a height"}
                    </td>
                    <td className="py-2 pr-4">
                      <Status score={x.score} />
                    </td>
                    <td className="py-2 text-muted-foreground">{x.issue}</td>
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
        <p className="mt-3 text-xs text-muted-foreground">
          The step targets are elite sprinter values. The technique targets are rough: check them with your coach.
        </p>
      </section>
    ),
    coach: (
      <section className={`${card} space-y-4`}>
        <h2 className={section}>Priority improvements</h2>
        <p className="max-w-prose text-muted-foreground">{coaching.summary}</p>
        {profile?.limits && (
          <p className="flex max-w-prose gap-2 text-sm">
            <TriangleAlert aria-label="Warning" className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
            The profile says: “{profile.limits}”. Read “Stop if it hurts” on the page of a drill before you use it.
          </p>
        )}
        {coaching.priorities.length > 0 && (
          <ol className="divide-y border-t">
            {coaching.priorities.map((p, i) => (
              <Priority key={p.title} number={i + 1} {...p} />
            ))}
          </ol>
        )}
      </section>
    ),
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}

// The top speed drills, the ones for numbers that need work first. metrics: from flyingRatings().
function Drills({ metrics }) {
  const needsWork = (key) => metrics[key].score != null && status(metrics[key].score).label !== "Good";
  const list = FLYING_DRILLS.map((d) => ({ ...d, needs: d.for.filter(needsWork) })).sort(
    (a, b) => b.needs.length - a.needs.length,
  );
  return (
    <section className={card}>
      <h2 className={section}>What to train</h2>
      <p className="mb-2 text-sm text-muted-foreground">
        Drills for top speed. The ones at the top help the numbers that need work.
      </p>
      <ul className="divide-y">
        {list.map((d) => (
          <li key={d.name} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
            <div className="min-w-60 flex-1 space-y-1">
              <p className="font-medium">{d.name}</p>
              <p className="text-sm text-muted-foreground">
                {d.trains}. Cue: “{d.cue}”.
              </p>
              {d.needs.length > 0 && (
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  For:
                  {d.needs.map((key) => (
                    <span key={key} className="inline-flex items-center gap-1.5">
                      <Status score={metrics[key].score} label={metrics[key].label} />
                    </span>
                  ))}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {d.slugs.map((slug) => {
                const drill = ALL.find((x) => x.slug === slug);
                return (
                  drill && (
                    <Button key={slug} asChild variant="outline" size="sm">
                      <Link href={drill.href}>
                        {drill.title} <ChevronRight />
                      </Link>
                    </Button>
                  )
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
