"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { compareMetrics } from "@/lib/compare";
import { keyMoments } from "@/lib/moments";
import { getRecording, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, Status, timeText, useOwnParam } from "../../../../bits";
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
function Two({ 0: before, 1: after }) {
  const { profiles } = useProfiles();
  const profile = profiles?.find((p) => p.id === after.profileId);
  const both = [before, after];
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
              {i === 1 && <Change before={before.result.overall} after={after.result.overall} points />}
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
                    {g.after ?? "–"} <Change before={g.before} after={g.after} short />
                  </TableCell>
                  <TableCell className="hidden pr-6 sm:table-cell">
                    <Change before={g.before} after={g.after} points />
                  </TableCell>
                </TableRow>,
                ...g.metrics.map((m) => (
                  <TableRow key={m.key}>
                    <TableCell className="pl-5 whitespace-normal text-muted-foreground sm:pl-6">{m.label}</TableCell>
                    <TableCell>{fmt(m.before, m.unit)}</TableCell>
                    <TableCell className="pr-5 sm:pr-2">
                      {fmt(m.after, m.unit)}{" "}
                      <Change before={m.beforeScore} after={m.afterScore} same={m.change === "same"} short />
                    </TableCell>
                    <TableCell className="hidden pr-6 sm:table-cell">
                      <Change before={m.beforeScore} after={m.afterScore} text={m.diff} same={m.change === "same"} />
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

// Better or worse, from two scores. points: say the change in points; else text says it (such as "+30 ms").
// same: the numbers on the screen are the same. short: only the arrow, for a phone; nothing when it is the same.
function Change({ before, after, points, text, same, short }) {
  const d = same || before == null || after == null ? null : after - before;
  if (short)
    return d ? (
      <span className="sm:hidden">
        <Arrow up={d > 0} label={d > 0 ? "better" : "worse"} />
      </span>
    ) : null;
  if (same) return "Same";
  if (d == null) return <span className="text-muted-foreground">{text ?? "–"}</span>;
  if (d === 0) return "Same";
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Arrow up={d > 0} />
      {d > 0 ? "Better" : "Worse"}
      <span className="hidden text-muted-foreground sm:inline">
        · {points ? `${d > 0 ? "+" : "−"}${Math.abs(d)} ${Math.abs(d) === 1 ? "point" : "points"}` : text}
      </span>
    </span>
  );
}

// label: for a screen reader, when no word is next to the arrow
function Arrow({ up, label }) {
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <Icon
      aria-hidden={!label}
      aria-label={label}
      className="inline size-4 align-[-3px]"
      style={{ color: up ? "var(--good)" : "var(--critical)" }}
    />
  );
}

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
