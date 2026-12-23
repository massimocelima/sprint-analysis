"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { oneLegRatings, oneLegTargets } from "@/lib/oneLeg";
import { asOf } from "@/lib/targets";
import { listOneLegs, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, status, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupOneLeg from "./SetupOneLeg";

const h2 = "font-display text-2xl leading-tight font-semibold";
const SIDES = ["left", "right"];

export default function OneLegs() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listOneLegs, profile.id);
  return (
    <>
      <PageHeader
        photo={profile}
        title="One-leg jump"
        text={`The left leg of ${profile.name} against the right leg: how high, and how steady the landing is.`}
      >
        <Button asChild>
          <Link href="/one-leg/new">
            <Plus /> New one-leg jump
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupOneLeg />
        </section>
      )}
      {tests?.length > 0 && (
        <div className="space-y-5">
          <Summary tests={tests} />
          <List tests={tests} />
        </div>
      )}
    </>
  );
}

// The best jump of each leg, and if the same leg is lower in the last tests: one test alone does not say much.
function Summary({ tests }) {
  const best = (side) => {
    const all = tests.map((t) => t.result[side]?.heightCm).filter(Number.isFinite);
    return all.length ? Math.max(...all) : null;
  };
  const last = tests.filter((t) => t.result.weaker).slice(0, 3);
  const big = last.filter((t) => t.result.diffPct > 10);
  const same = last.length === 3 && big.length === 3 && new Set(big.map((t) => t.result.weaker)).size === 1;
  return (
    <section className={`${card} space-y-4`}>
      <h2 className={h2}>Best jumps</h2>
      <dl className="flex gap-12">
        {SIDES.map((side) => (
          <div key={side}>
            <dt className="text-sm text-muted-foreground">{side === "left" ? "Left" : "Right"} leg</dt>
            <dd className="font-display text-4xl font-semibold tabular-nums">{fmt(best(side), "cm")}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        {same
          ? `The ${big[0].result.weaker} leg jumped more than 10% lower in each of the last 3 tests. Train that leg first.`
          : "A small difference is normal, and it changes from day to day. Look for the same lower leg in 3 tests."}
      </p>
    </section>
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
            <TableHead className="h-14 pl-5 sm:pl-6">Date</TableHead>
            <TableHead>
              Score
              <span className="block text-xs font-normal text-muted-foreground">left / right</span>
            </TableHead>
            <TableHead>Height: left · right</TableHead>
            <TableHead className="hidden sm:table-cell">Difference</TableHead>
            <TableHead className="hidden xl:table-cell">Knee in, landing: left · right</TableHead>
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
                <Link href={`/one-leg/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)} · {r.jumps.length} jumps{video && " · video"}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {SIDES.map((side, i) => {
                  const score = oneLegRatings(
                    r,
                    oneLegTargets(asOf(profile, { createdAt, heightCm, level })),
                    side,
                  ).overall;
                  return (
                    <span key={side}>
                      {i > 0 && <span className="px-1 text-muted-foreground">/</span>}
                      <span
                        className="font-display text-2xl font-semibold"
                        style={{ color: score != null && status(score).color }}
                        title={`${side} leg: ${score == null ? "no jump" : status(score).label}`}
                      >
                        {score ?? "–"}
                      </span>
                    </span>
                  );
                })}
              </TableCell>
              <TableCell className="font-medium">
                {fmt(r.left?.heightCm, "cm")} · {fmt(r.right?.heightCm, "cm")}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {fmt(r.diffPct, "%")}
                {r.diffPct >= 0.5 && <span className="text-muted-foreground"> · {r.weaker} lower</span>}
              </TableCell>
              <TableCell className="hidden xl:table-cell">
                {fmt(r.left?.kneeInLanding, "cm")} · {fmt(r.right?.kneeInLanding, "cm")}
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
