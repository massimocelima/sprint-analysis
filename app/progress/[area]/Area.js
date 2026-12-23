"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { AREAS } from "@/lib/progress";
import { rateSprint } from "@/lib/sprintTargets";
import { listRecordings, useLoad } from "@/lib/store";
import { Info } from "../../acceleration/Results";
import { card, Loading, PageHeader, Problem, Status, useOwnParam } from "../../bits";
import { useProfiles } from "../../CurrentProfile";
import Chart, { AsTable } from "../Chart";
import { areaPoints, areaScore, ChartNote, GOOD, sinceFirst, TooFew } from "../Progress";

export default function Area() {
  const slug = useOwnParam("area");
  const { profile } = useProfiles();
  const { data, error } = useLoad(listRecordings, profile.id);
  const recordings = data?.map((r) => rateSprint(r, profile)).toReversed(); // oldest first
  const area = AREAS.find((a) => a.slug === slug);
  if (!area) return <Problem>This area does not exist.</Problem>;

  return (
    <>
      <PageHeader photo={profile} title={area.name} text={`The progress of ${profile.name}, metric by metric.`}>
        <Button asChild variant="outline">
          <Link href="/progress">All areas</Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !recordings && <Loading />}
      {recordings?.length < 2 && <TooFew count={recordings.length} />}
      {recordings?.length > 1 && (
        <>
          <nav aria-label="Areas" className="mb-5 flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <Link
                key={a.slug}
                href={`/progress/${a.slug}`}
                aria-current={a === area ? "page" : undefined}
                className="rounded-full border border-input bg-card px-4 py-1.5 text-sm transition-colors hover:bg-accent aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
              >
                {a.name}
              </Link>
            ))}
          </nav>
          <Details area={area} recordings={recordings} />
        </>
      )}
    </>
  );
}

function Details({ area, recordings }) {
  const scores = areaPoints(recordings, area.name);
  const now = scores.findLast((p) => p.value != null)?.value ?? null;
  const change = sinceFirst(scores);
  // the newest recording that has the metric gives its name and target (the stride length target follows the height)
  const metrics = area.metrics.map((key) => ({
    key,
    info: recordings.findLast((r) => r.result.metrics[key])?.result.metrics[key],
    points: recordings.map((r) => ({ id: r.id, at: r.createdAt, value: r.result.metrics[key]?.value ?? null })),
  }));
  return (
    <div className="space-y-5">
      <ChartNote>the green band is the target. Click a dot to open that sprint</ChartNote>
      <section className={card}>
        <h2 className="font-display text-2xl leading-tight font-semibold">Score</h2>
        <p className="mt-1 mb-6 flex flex-wrap items-center gap-x-3 text-sm">
          <span className="font-display text-4xl leading-none font-semibold">{now ?? "–"}</span>
          <Status score={now} />
          {change && <span className="text-muted-foreground">{change}</span>}
        </p>
        <Chart linked label={`${area.name} score`} points={scores} target={GOOD} range={[0, 100]} />
      </section>
      <div className="grid gap-5 lg:grid-cols-2">
        {metrics
          .filter((m) => m.info)
          .map((m) => (
            <Metric key={m.key} id={m.key} info={m.info} points={m.points} recordings={recordings} />
          ))}
      </div>
      <AsTable
        recordings={recordings}
        columns={[
          { name: "Score", value: (r) => areaScore(r, area.name) ?? "–" },
          ...metrics
            .filter((m) => m.info)
            .map(({ key, info }) => ({ name: info.label, value: (r) => fmt(r.result.metrics[key]?.value, info.unit) })),
        ]}
      />
    </div>
  );
}

function Metric({ id, info: { label, unit, lo, hi, noMin, noMax }, points, recordings }) {
  const measured = points.filter((p) => p.value != null);
  const last = measured.at(-1);
  const score = last && recordings.find((r) => r.id === last.id).result.metrics[id].score;
  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 font-display text-xl leading-tight font-semibold">
        {label} <Info id={id} label={label} />
      </h2>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
        <span className="font-display text-3xl leading-tight font-semibold">{fmt(last?.value, unit)}</span>
        <Status score={score} />
      </p>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Target {fmt(lo, unit)} to {fmt(hi, unit)}
        {measured.length > 1 && `. First sprint: ${fmt(measured[0].value, unit)}`}
      </p>
      <Chart linked label={label} points={points} unit={unit} target={{ lo, hi, noMin, noMax }} />
    </section>
  );
}
