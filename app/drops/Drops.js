"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { dropRatings, dropTargets } from "@/lib/drop";
import { asOf } from "@/lib/targets";
import { listDrops, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupDrop from "./SetupDrop";

const h2 = "font-display text-2xl leading-tight font-semibold";

export default function Drops() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listDrops, profile.id);
  const best = tests?.length ? tests.reduce((a, b) => (b.result.rsi > a.result.rsi ? b : a)) : null;
  return (
    <>
      <PageHeader
        photo={profile}
        title="Drop jump"
        text={`How fast the legs of ${profile.name} turn a landing into a jump. Sprinting needs this spring.`}
      >
        <Button asChild>
          <Link href="/drops/new">
            <Plus /> New drop jump
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupDrop />
        </section>
      )}
      {best && (
        <div className="space-y-5">
          <section className={`${card} space-y-1`}>
            <h2 className={h2}>Best RSI</h2>
            <p className="font-display text-4xl font-semibold tabular-nums">{fmt(best.result.rsi, "")}</p>
            <p className="text-sm text-muted-foreground">
              On {dateText(best.createdAt)}, from a {best.boxCm} cm box. RSI is the jump height in m divided by the
              ground contact in s.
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
          {tests.map(({ id, createdAt, heightCm, level, video, boxCm, result: r }) => (
            <TableRow key={id} className="relative tabular-nums">
              <TableCell className="py-4 pl-5 sm:pl-6">
                {/* the link covers the whole row */}
                <Link href={`/drops/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)} · {boxCm} cm box{video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell score={dropRatings(r, dropTargets(asOf(profile, { createdAt, heightCm, level }))).overall} />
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
