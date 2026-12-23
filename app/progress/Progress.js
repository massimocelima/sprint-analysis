"use client";

import { ChevronRight, Plus, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AREAS } from "@/lib/progress";
import { rateSprint } from "@/lib/sprintTargets";
import { listRecordings, useLoad } from "@/lib/store";
import { First } from "../acceleration/History";
import { card, Loading, PageHeader, Problem, Status } from "../bits";
import { useProfiles } from "../CurrentProfile";
import Chart, { AsTable } from "./Chart";

export const GOOD = { lo: 80, hi: 100 }; // the scores that count as good, see status() in bits.js
export const areaScore = (recording, name) => recording.result.categories.find((c) => c.name === name)?.score ?? null;
export const areaPoints = (recordings, name) =>
  recordings.map((r) => ({ id: r.id, at: r.createdAt, value: areaScore(r, name) }));

export default function Progress() {
  const { profile } = useProfiles();
  const { data, error } = useLoad(listRecordings, profile.id);
  const recordings = data?.map((r) => rateSprint(r, profile)).toReversed(); // oldest first
  return (
    <>
      <PageHeader
        photo={profile}
        title="Progress"
        text={`The scores of ${profile.name} over time. Click an area to see its details.`}
      />
      {error && <Problem>{error}</Problem>}
      {!error && !recordings && <Loading />}
      {recordings?.length < 2 && <TooFew count={recordings.length} />}
      {recordings?.length > 1 && (
        <div className="space-y-5">
          <ChartNote>the green band is a good score</ChartNote>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {AREAS.map((area) => (
              <Area key={area.slug} area={area} recordings={recordings} />
            ))}
          </div>
          <AsTable
            recordings={recordings}
            columns={AREAS.map(({ name }) => ({ name, value: (r) => areaScore(r, name) ?? "–" }))}
          />
        </div>
      )}
    </>
  );
}

// Progress needs two sprints to compare.
export function TooFew({ count }) {
  const { profile } = useProfiles();
  if (!count) return <First />;
  return (
    <section className={`${card} flex flex-col items-center gap-4 py-14! text-center`}>
      <TrendingUp aria-hidden className="size-10 text-primary" />
      <div className="max-w-md space-y-1">
        <h2 className="font-display text-2xl leading-tight font-semibold">One more sprint to go</h2>
        <p className="text-muted-foreground">
          {profile.name} has 1 recording. Save a second one, and the progress charts show here.
        </p>
      </div>
      <Button asChild>
        <Link href="/acceleration/new">
          <Plus /> New recording
        </Link>
      </Button>
    </section>
  );
}

export function ChartNote({ children }) {
  return <p className="text-sm text-muted-foreground">Each dot is one sprint, and {children}.</p>;
}

// How far a score moved since the first sprint. null with fewer than two scores.
export function sinceFirst(points) {
  const scores = points.filter((p) => p.value != null).map((p) => p.value);
  if (scores.length < 2) return null;
  const change = scores.at(-1) - scores[0];
  if (!change) return "Same as the first sprint";
  return `${Math.abs(change)} points ${change > 0 ? "up" : "down"} since the first sprint`;
}

function Area({ area: { name, slug }, recordings }) {
  const points = areaPoints(recordings, name);
  const now = points.findLast((p) => p.value != null)?.value ?? null;
  return (
    <Link
      href={`/progress/${slug}`}
      aria-label={`${name}, ${now == null ? "no score" : `score ${now}`}. See the details`}
      className={`${card} block transition-colors hover:border-primary/50`}
    >
      <h2 className="flex items-center justify-between gap-2 font-display text-2xl leading-tight font-semibold">
        {name}
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </h2>
      <p className="mt-1 flex items-center gap-3 text-sm">
        <span className="font-display text-4xl leading-none font-semibold">{now ?? "–"}</span>
        <Status score={now} />
      </p>
      <p className="mt-1 mb-6 min-h-5 text-sm text-muted-foreground">{sinceFirst(points)}</p>
      <Chart label={name} points={points} target={GOOD} range={[0, 100]} />
    </Link>
  );
}
