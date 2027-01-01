"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { longJumpRatings, longJumpTargets } from "@/lib/longJump";
import { asOf } from "@/lib/targets";
import { listLongJumps, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupLongJump from "./SetupLongJump";

const h2 = "font-display text-2xl leading-tight font-semibold";

export default function LongJumps() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listLongJumps, profile.id);
  const best = tests?.length ? tests.reduce((a, b) => (b.result.distanceCm > a.result.distanceCm ? b : a)) : null;
  return (
    <>
      <PageHeader
        photo={profile}
        title="Standing long jump"
        text={`How hard ${profile.name} pushes to the front. The first steps of a sprint need this push.`}
      >
        <Button asChild>
          <Link href="/long-jump/new">
            <Plus /> New standing long jump
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupLongJump />
        </section>
      )}
      {best && (
        <div className="space-y-5">
          <section className={`${card} space-y-1`}>
            <h2 className={h2}>Longest jump</h2>
            <p className="font-display text-4xl font-semibold tabular-nums">{fmt(best.result.distanceCm, "cm")}</p>
            <p className="text-sm text-muted-foreground">
              On {dateText(best.createdAt)}, from the toes at the start to the nearest heel.
            </p>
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
            <TableHead>Distance</TableHead>
            <TableHead className="hidden sm:table-cell">Take-off angle</TableHead>
            <TableHead className="hidden md:table-cell">Hip at take-off</TableHead>
            <TableHead className="hidden xl:table-cell">Knee, landing</TableHead>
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
                <Link href={`/long-jump/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)}{video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell
                  score={longJumpRatings(r, longJumpTargets(asOf(profile, { createdAt, heightCm, level }))).overall}
                />
              </TableCell>
              <TableCell className="font-medium">{fmt(r.distanceCm, "cm")}</TableCell>
              <TableCell className="hidden sm:table-cell">{fmt(r.angle, "°")}</TableCell>
              <TableCell className="hidden md:table-cell">{fmt(r.hipExt, "°")}</TableCell>
              <TableCell className="hidden xl:table-cell">{fmt(r.kneeAngle, "°")}</TableCell>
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
