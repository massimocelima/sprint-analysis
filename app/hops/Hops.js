"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { hopRatings, hopTargets } from "@/lib/hop";
import { asOf } from "@/lib/targets";
import { listHops, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupHop from "./SetupHop";

const h2 = "font-display text-2xl leading-tight font-semibold";

export default function Hops() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listHops, profile.id);
  const best = tests?.length ? tests.reduce((a, b) => (b.result.rsi > a.result.rsi ? b : a)) : null;
  return (
    <>
      <PageHeader
        photo={profile}
        title="10-5 hop test"
        text={`How springy the legs of ${profile.name} are, from 10 quick, high hops. It needs no box.`}
      >
        <Button asChild>
          <Link href="/hops/new">
            <Plus /> New hop test
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupHop />
        </section>
      )}
      {best && (
        <div className="space-y-5">
          <section className={`${card} space-y-1`}>
            <h2 className={h2}>Best RSI</h2>
            <p className="font-display text-4xl font-semibold tabular-nums">{fmt(best.result.rsi, "")}</p>
            <p className="text-sm text-muted-foreground">
              On {dateText(best.createdAt)}. RSI is the jump height in m divided by the ground contact in s. This is the
              average of the best 5 hops.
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
            <TableHead>RSI</TableHead>
            <TableHead className="hidden sm:table-cell">Ground contact</TableHead>
            <TableHead className="hidden md:table-cell">Jump height</TableHead>
            <TableHead className="hidden xl:table-cell">Knee in: left · right</TableHead>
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
                <Link href={`/hops/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)} · {r.jumps.length} hops{video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell score={hopRatings(r, hopTargets(asOf(profile, { createdAt, heightCm, level }))).overall} />
              </TableCell>
              <TableCell className="font-medium">{fmt(r.rsi, "")}</TableCell>
              <TableCell className="hidden sm:table-cell">{fmt(r.contactMs, "ms")}</TableCell>
              <TableCell className="hidden md:table-cell">{fmt(r.heightCm, "cm")}</TableCell>
              <TableCell className="hidden xl:table-cell">
                {fmt(r.kneesIn?.left, "cm")} · {fmt(r.kneesIn?.right, "cm")}
              </TableCell>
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
