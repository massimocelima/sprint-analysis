"use client";

import { ChevronRight, GitCompareArrows, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { rateSprint } from "@/lib/sprintTargets";
import { listRecordings, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, Status, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import Runner from "../Runner";
import SetupSprint from "./SetupSprint";

export default function History() {
  const { profile } = useProfiles();
  const { data, error } = useLoad(listRecordings, profile.id);
  const recordings = data?.map((r) => rateSprint(r, profile));
  const [ticked, setTicked] = useState([]); // up to two recording ids to compare
  const tick = (id) => setTicked(ticked.includes(id) ? ticked.filter((t) => t !== id) : [...ticked.slice(-1), id]);
  return (
    <>
      <PageHeader title="Sprint acceleration" text={`The first 10 m. All recordings of ${profile.name}, newest first.`}>
        {recordings?.length > 1 &&
          (ticked.length === 2 ? (
            <Button asChild variant="outline">
              <Link href={`/acceleration/compare/${ticked[0]}/${ticked[1]}`}>
                <GitCompareArrows /> Compare
              </Link>
            </Button>
          ) : (
            <Button variant="outline" disabled title="Tick two recordings to compare them">
              <GitCompareArrows /> Tick two to compare
            </Button>
          ))}
        {recordings?.length > 0 && (
          <Button asChild>
            <Link href="/acceleration/new">
              <Plus /> New recording
            </Link>
          </Button>
        )}
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !recordings && <Loading />}
      {recordings?.length === 0 && (
        <div className="space-y-5">
          <First />
          <section className={`${card} space-y-3`}>
            <h2 className="font-display text-2xl leading-tight font-semibold">How to set it up</h2>
            <SetupSprint />
          </section>
        </div>
      )}
      {recordings?.length > 0 && (
        <section className={`${card} p-0! sm:p-0!`}>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-12 w-10 pl-5 sm:pl-6">
                  <span className="sr-only">Compare</span>
                </TableHead>
                <TableHead className="h-12">Date</TableHead>
                <TableHead>Score</TableHead>
                <TableHead className="hidden sm:table-cell">Ground contact</TableHead>
                <TableHead className="hidden md:table-cell">Step frequency</TableHead>
                <TableHead className="hidden lg:table-cell">Step length</TableHead>
                <TableHead className="hidden lg:table-cell">Torso lean</TableHead>
                <TableHead className="hidden w-10 sm:table-cell">
                  <span className="sr-only">Open</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recordings.map(({ id, createdAt, result: { overall, metrics: m } }) => (
                <TableRow key={id} className="relative tabular-nums">
                  <TableCell className="pl-5 sm:pl-6">
                    {/* above the link that covers the row */}
                    <input
                      type="checkbox"
                      aria-label={`Compare ${dateText(createdAt)}, ${timeText(createdAt)}`}
                      checked={ticked.includes(id)}
                      onChange={() => tick(id)}
                      className="relative z-10 size-4 accent-primary"
                    />
                  </TableCell>
                  <TableCell className="py-4">
                    {/* the link covers the whole row */}
                    <Link href={`/acceleration/${id}`} className="font-medium after:absolute after:inset-0">
                      {dateText(createdAt)}
                    </Link>
                    <span className="block text-muted-foreground">{timeText(createdAt)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-3">
                      <span className="w-7 font-display text-2xl font-semibold">{overall ?? "–"}</span>
                      <Status score={overall} />
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{fmt(m.contactTime.value, "ms")}</TableCell>
                  <TableCell className="hidden md:table-cell">{fmt(m.stepFreq.value, "steps/s")}</TableCell>
                  <TableCell className="hidden lg:table-cell">{fmt(m.stepLength.value, "m")}</TableCell>
                  <TableCell className="hidden lg:table-cell">{fmt(m.torso.value, "°")}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </>
  );
}

// Also on the overview, when there is nothing to show yet.
export function First() {
  const { profile } = useProfiles();
  return (
    <section className="grid items-center gap-8 rounded-xl bg-sidebar p-6 text-sidebar-foreground sm:p-10 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-5">
        <h2 className="font-display text-4xl leading-none font-semibold text-balance text-white">
          Record the first sprint acceleration for {profile.name}
        </h2>
        <p>
          Film the first 10 m of a start from the side. You get a score, your angles at each step, and what to fix
          first.
        </p>
        <Button
          asChild
          size="lg"
          className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
        >
          <Link href="/acceleration/new">
            <Plus /> New recording
          </Link>
        </Button>
      </div>
      <Runner className="w-full text-sidebar-primary" />
    </section>
  );
}
