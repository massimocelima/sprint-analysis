"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { jumpRatings, jumpTargets } from "@/lib/jump";
import { asOf } from "@/lib/targets";
import { listJumps, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupJump from "./SetupJump";

const h2 = "font-display text-2xl leading-tight font-semibold";
const cm = (v) => `${v.toFixed(1)} cm`;

export default function Jumps() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listJumps, profile.id);
  const best = tests?.length ? tests.reduce((a, b) => (b.result.heightCm > a.result.heightCm ? b : a)) : null;
  return (
    <>
      <PageHeader
        photo={profile}
        title="Jump"
        text={`The jump test: how high ${profile.name} jumps from standing. It shows leg power, and a lower jump than usual can mean the legs are tired.`}
      >
        <Button asChild>
          <Link href="/jumps/new">
            <Plus /> New jump test
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupJump />
        </section>
      )}
      {best && (
        <div className="space-y-5">
          <section className={`${card} space-y-1`}>
            <h2 className={h2}>Best</h2>
            <p className="font-display text-4xl font-semibold tabular-nums">{cm(best.result.heightCm)}</p>
            <p className="text-sm text-muted-foreground">On {dateText(best.createdAt)}.</p>
          </section>
          <List tests={tests} />
        </div>
      )}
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
            <TableHead>Best jump</TableHead>
            <TableHead className="hidden sm:table-cell">RSI-modified</TableHead>
            <TableHead className="hidden md:table-cell">Time to take-off</TableHead>
            <TableHead className="hidden lg:table-cell">Dip depth</TableHead>
            <TableHead className="hidden lg:table-cell">Peak power</TableHead>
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
                <Link href={`/jumps/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)} · {r.jumps.length} {r.jumps.length === 1 ? "jump" : "jumps"}
                  {video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell score={jumpRatings(r, jumpTargets(asOf(profile, { createdAt, heightCm, level }))).overall} />
              </TableCell>
              <TableCell className="font-medium">{cm(r.heightCm)}</TableCell>
              <TableCell className="hidden sm:table-cell">{fmt(r.rsiMod, "")}</TableCell>
              <TableCell className="hidden md:table-cell">
                {r.takeOffSeconds == null ? "–" : `${Math.round(1000 * r.takeOffSeconds)} ms`}
              </TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.depthCm, "cm")}</TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.powerW, "W")}</TableCell>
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
