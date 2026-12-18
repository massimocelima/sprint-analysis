"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { flyingRatings } from "@/lib/flying";
import { listFlying, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, Status, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupFlying from "./SetupFlying";

const h2 = "font-display text-2xl leading-tight font-semibold";

export default function Flying() {
  const { profile } = useProfiles();
  const { data: runs, error } = useLoad(listFlying, profile.id);
  const best = runs?.length ? runs.reduce((a, b) => (b.result.seconds < a.result.seconds ? b : a)) : null;
  return (
    <>
      <PageHeader
        photo={profile}
        title="Top speed"
        text={`The flying 10 m: how fast ${profile.name} runs at full speed. The player gets to full speed before the 10 m.`}
      >
        <Button asChild>
          <Link href="/flying/new">
            <Plus /> New flying 10 m
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !runs && <Loading />}
      {runs?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupFlying />
        </section>
      )}
      {best && (
        <div className="space-y-5">
          <section className={`${card} space-y-1`}>
            <h2 className={h2}>Best</h2>
            <p className="font-display text-4xl font-semibold tabular-nums">
              {fmt(best.result.seconds, "s")} · {fmt(best.result.speed, "m/s")}
            </p>
            <p className="text-sm text-muted-foreground">
              {Math.round(3.6 * best.result.speed)} km/h, on {dateText(best.createdAt)}.
            </p>
          </section>
          <List runs={runs} />
        </div>
      )}
    </>
  );
}

// All the runs, as in the sprint history: a click anywhere on a row opens the run.
function List({ runs }) {
  return (
    <section className={`${card} p-0! sm:p-0!`}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-12 pl-5 sm:pl-6">Date</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Flying 10 m</TableHead>
            <TableHead className="hidden sm:table-cell">Top speed</TableHead>
            <TableHead className="hidden md:table-cell">Ground contact</TableHead>
            <TableHead className="hidden lg:table-cell">Step frequency</TableHead>
            <TableHead className="hidden lg:table-cell">Step length</TableHead>
            <TableHead className="hidden w-10 sm:table-cell">
              <span className="sr-only">Open</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {runs.map(({ id, createdAt, video, result: r }) => (
            <TableRow key={id} className="relative tabular-nums">
              <TableCell className="py-4 pl-5 sm:pl-6">
                {/* the link covers the whole row */}
                <Link href={`/flying/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)}
                  {video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <Score result={r} />
              </TableCell>
              <TableCell className="font-medium">{fmt(r.seconds, "s")}</TableCell>
              <TableCell className="hidden sm:table-cell">{fmt(r.speed, "m/s")}</TableCell>
              <TableCell className="hidden md:table-cell">{fmt(r.steps?.contactMs, "ms")}</TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.steps?.stepFreq, "steps/s")}</TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.steps?.stepLength, "m")}</TableCell>
              <TableCell className="hidden sm:table-cell">
                <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

// The overall score of a run, as in the sprint history.
function Score({ result }) {
  const { overall } = flyingRatings(result);
  return (
    <span className="flex items-center gap-3">
      <span className="w-7 font-display text-2xl font-semibold">{overall ?? "–"}</span>
      <Status score={overall} />
    </span>
  );
}
