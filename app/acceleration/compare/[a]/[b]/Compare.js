"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { change, compareMetrics } from "@/lib/compare";
import { keyMoments } from "@/lib/moments";
import { rateSprint } from "@/lib/sprintTargets";
import { getRecording, useLoad } from "@/lib/store";
import { card, Change, dateText, Loading, PageHeader, Problem, Status, timeText, useOwnParam } from "../../../../bits";
import { useProfiles } from "../../../../CurrentProfile";

const getTwo = (ids) => Promise.all(ids.split(",").map(getRecording));

export default function Compare() {
  const ids = `${useOwnParam("a")},${useOwnParam("b")}`;
  const { data, error } = useLoad(getTwo, ids);
  if (error) return <Problem>{error}</Problem>;
  if (!data) return <Loading />;
  if (data.includes(null)) {
    return (
      <div className={`${card} space-y-4`}>
        <p>One of these recordings does not exist. Maybe you deleted it.</p>
        <Button asChild variant="outline">
          <Link href="/acceleration">Back to history</Link>
        </Button>
      </div>
    );
  }
  return <Two {...(data[0].createdAt <= data[1].createdAt ? [data[0], data[1]] : [data[1], data[0]])} />;
}

// 0: the older recording, 1: the newer one.
function Two(two) {
  const { profiles } = useProfiles();
  const profile = profiles?.find((p) => p.id === two[1].profileId);
  const both = [two[0], two[1]].map((r) => rateSprint(r, profile));
  const [before, after] = both;
  const groups = compareMetrics(before.result, after.result);
  return (
    <>
      <PageHeader title="Compare two sprints" text={`${profile ? `${profile.name}. ` : ""}The older recording first.`}>
        <Button asChild variant="outline">
          <Link href="/acceleration">Back to history</Link>
        </Button>
      </PageHeader>
      <div className="space-y-5">
        <section className={`${card} grid grid-cols-2 gap-4`}>
          {both.map((r, i) => (
            <div key={i}>
              <Link href={`/acceleration/${r.id}`} className="font-medium underline-offset-4 hover:underline">
                {dateText(r.createdAt)}
              </Link>
              <p className="text-sm text-muted-foreground">{timeText(r.createdAt)}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-display text-4xl font-semibold tabular-nums">{r.result.overall ?? "–"}</span>
                <Status score={r.result.overall} />
              </p>
              {i === 1 && (
                <Change
                  is={change(before.result.overall, after.result.overall)}
                  text={points(before.result.overall, after.result.overall)}
                />
              )}
            </div>
          ))}
        </section>
        <Moments before={before} after={after} />
        <section className={`${card} p-0! sm:p-0!`}>
          <Table className="tabular-nums">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-12 pl-5 sm:pl-6">Metric</TableHead>
                {both.map((r, i) => (
                  <TableHead key={i}>
                    {r.createdAt.toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                  </TableHead>
                ))}
                <TableHead className="hidden pr-6 sm:table-cell">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((g) => [
                <TableRow key={g.name} className="bg-muted/50 hover:bg-muted/50">
                  <TableCell className="pl-5 font-medium sm:pl-6">{g.name}</TableCell>
                  <TableCell>{g.before ?? "–"}</TableCell>
                  <TableCell className="pr-5 sm:pr-2">
                    {g.after ?? "–"} <Change is={change(g.before, g.after)} short />
                  </TableCell>
                  <TableCell className="hidden pr-6 sm:table-cell">
                    <Change is={change(g.before, g.after)} text={points(g.before, g.after)} />
                  </TableCell>
                </TableRow>,
                ...g.metrics.map((m) => (
                  <TableRow key={m.key}>
                    <TableCell className="pl-5 whitespace-normal text-muted-foreground sm:pl-6">{m.label}</TableCell>
                    <TableCell>{fmt(m.before, m.unit)}</TableCell>
                    <TableCell className="pr-5 sm:pr-2">
                      {fmt(m.after, m.unit)} <Change is={m.change} short />
                    </TableCell>
                    <TableCell className="hidden pr-6 sm:table-cell">
                      <Change is={m.change} text={m.diff} />
                    </TableCell>
                  </TableRow>
                )),
              ])}
            </TableBody>
          </Table>
        </section>
      </div>
    </>
  );
}

// The change of a score, as text: "+3 points".
const points = (before, after) => {
  const d = after - before;
  return `${d > 0 ? "+" : "−"}${Math.abs(d)} ${Math.abs(d) === 1 ? "point" : "points"}`;
};

// The pictures of the key moments, the older one on the left. Only moments that both recordings have.
function Moments({ before, after }) {
  if (!before.moments || !after.moments) return null;
  const old = Object.fromEntries(keyMoments(before.result).map((m) => [m.key, m]));
  const rows = keyMoments(after.result).filter((m) => old[m.key] && before.moments[m.key] && after.moments[m.key]);
  if (!rows.length) return null;
  return (
    <section className={`${card} grid gap-6 lg:grid-cols-2`}>
      <h2 className="font-display text-2xl leading-tight font-semibold lg:col-span-2">Key moments</h2>
      {rows.map((m) => (
        <div key={m.key}>
          <h3 className="mb-2 font-medium">{m.label}</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              [before, old[m.key]],
              [after, m],
            ].map(([r, moment], i) => (
              <figure key={i}>
                <a href={r.moments[m.key]} target="_blank" rel="noreferrer" className="block">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small picture from Storage, already sized */}
                  <img
                    src={r.moments[m.key]}
                    alt={`${m.label}, ${dateText(r.createdAt)}`}
                    loading="lazy"
                    className="aspect-square w-full rounded-lg bg-black object-cover"
                  />
                </a>
                <figcaption className="mt-2 space-y-1 text-sm">
                  <p className="text-muted-foreground">{moment.step}</p>
                  {moment.numbers.map((n) => (
                    <p key={n.label} className="tabular-nums">
                      <Status score={n.score} label={`${n.label} ${n.text}`} />
                    </p>
                  ))}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
