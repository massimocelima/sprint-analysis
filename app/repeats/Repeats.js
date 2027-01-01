"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { repeatRatings, repeatTargets, repeatWarnings } from "@/lib/repeat";
import { asOf } from "@/lib/targets";
import { listRepeats, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupRepeat from "./SetupRepeat";

export default function Repeats() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listRepeats, profile.id);
  return (
    <>
      <PageHeader
        photo={profile}
        title="Repeat sprints"
        text={`How fast ${profile.name} stays when the legs are tired: 6 sprints of 30 m, a new one each 30 s.`}
      >
        <Button asChild>
          <Link href="/repeats/new">
            <Plus /> New repeat sprints
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className="font-display text-2xl leading-tight font-semibold">How to set it up</h2>
          <SetupRepeat />
        </section>
      )}
      {tests?.length > 0 && <List tests={tests} />}
    </>
  );
}

// All the tests, as in the sprint history: a click anywhere on a row opens the test.
function List({ tests }) {
  const { profile } = useProfiles();
  return (
    <section className={`${card} p-0! sm:p-0!`}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-12 pl-5 sm:pl-6">Date</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Average 30 m</TableHead>
            <TableHead>Speed drop</TableHead>
            <TableHead className="hidden md:table-cell">Best 30 m</TableHead>
            <TableHead className="hidden lg:table-cell">Sprints</TableHead>
            <TableHead className="hidden w-10 sm:table-cell">
              <span className="sr-only">Open</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tests.map(({ id, createdAt, heightCm, level, video, result: r }) => (
            <TableRow key={id} className="relative tabular-nums">
              <TableCell className="py-4 pl-5 sm:pl-6">
                {/* the link covers the whole row */}
                <Link href={`/repeats/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)}
                  {video && " · video"}
                  {repeatWarnings(r).length > 0 && " · check the warning"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell
                  score={repeatRatings(r, repeatTargets(asOf(profile, { createdAt, heightCm, level }))).overall}
                />
              </TableCell>
              <TableCell className="font-medium">{fmt(r.meanSeconds, "s")}</TableCell>
              <TableCell>{`${r.dropPct.toFixed(1)}%`}</TableCell>
              <TableCell className="hidden md:table-cell">{fmt(r.bestSeconds, "s")}</TableCell>
              <TableCell className="hidden lg:table-cell">{r.count}</TableCell>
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
