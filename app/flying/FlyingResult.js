import { ChevronRight, Info as InfoIcon, Play, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { ALL } from "@/lib/drills";
import { FLYING_CATEGORIES, FLYING_DRILLS, FLYING_FIXES, flyingRatings } from "@/lib/flying";
import { flyingCoach } from "@/lib/coaching";
import { flyingMoments } from "@/lib/moments";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, ScoreRing, Status, status } from "../bits";

const section = "font-display text-2xl leading-tight font-semibold";
const kmh = (speed) => (speed == null ? "–" : `${Math.round(3.6 * speed)} km/h`);
const TABS = {
  overview: "Overview",
  fix: "What to fix",
  metrics: "All metrics",
  coach: "Coach",
};

// Every number of one flying 10 m, in tabs as on the sprint acceleration page. result: from analyseFlying().
// onSeek (optional) jumps the video to a time. Runs saved before the steps were measured show "–" for them.
// previous (optional): the test before, for the last column of All metrics.
// moments, poses (optional): the pictures, and the body in them, of a saved test.
// history (optional): what the older tests say about the faults, from historyOf().
export default function FlyingResult({ result: r, profile, previous, history, moments, poses, onSeek }) {
  const coaching = flyingCoach(r, profile, history);
  const { metrics: m, categories, overall } = flyingRatings(r, profile);
  const own = Object.values(m).some((x) => x.own);
  const newGoal = r.fits && (
    <NewGoal profile={profile} metrics={m} keys={["seconds"]}>
      Check first that the cones are 10 m apart.
    </NewGoal>
  );
  const s = r.steps;
  const notes = [
    s && {
      text: `The step numbers are the average of the ${s.count} steps between the cones.`,
    },
    {
      text: "The time target comes from the age, the sex and the level, and the step targets from the level. The technique targets are rough. Set your own on the profile page.",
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

  // For the fix list: the legs on their own where the app has them.
  const fixMetrics = Object.fromEntries(
    Object.entries(m).map(([key, x]) => [
      key,
      {
        ...x,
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
        {newGoal}
        {moments && <KeyMoments moments={flyingMoments(r, m)} links={moments} poses={poses} />}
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
            Each metric against its target, with a cue for what to work on.{" "}
            {own
              ? "Some targets are the profile's own."
              : "The time and step targets come from the profile. The others are rough."}{" "}
            Set your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={fixMetrics} categories={categories} keys={FLYING_CATEGORIES} fixes={FLYING_FIXES} />
        </section>
        <Drills metrics={m} />
      </>
    ),
    metrics: (
      <MetricsTable
        title="All metrics (between the cones)"
        metrics={fixMetrics}
        categories={categories}
        keys={FLYING_CATEGORIES}
        previous={previous && { ...previous, metrics: flyingRatings(previous.result, profile).metrics }}
        note="The time target comes from the age, the sex and the level, and the step targets from the level. The other targets are rough. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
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
