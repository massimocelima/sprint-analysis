"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { footDifference, shotRatings, shotTargets } from "@/lib/shot";
import { asOf } from "@/lib/targets";
import { listShots, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupShot from "./SetupShot";

const h2 = "font-display text-2xl leading-tight font-semibold";
const foot = (side) => (side === "left" ? "Left foot" : "Right foot");

export default function Shots() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listShots, profile.id);
  return (
    <>
      <PageHeader
        photo={profile}
        title="Shooting"
        text={`How hard ${profile.name} shoots, and the technique. Test both feet: one video for each foot.`}
      >
        <Button asChild>
          <Link href="/shots/new">
            <Plus /> New shooting test
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupShot />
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

function Summary({ tests }) {
  const { diffPct, slower, ...best } = footDifference(tests);
  return (
    <section className={`${card} space-y-4`}>
      <h2 className={h2}>Fastest shots</h2>
      <dl className="flex gap-12">
        {["left", "right"].map((side) => (
          <div key={side}>
            <dt className="text-sm text-muted-foreground">{foot(side)}</dt>
            <dd className="font-display text-4xl font-semibold tabular-nums">{fmt(best[side], "km/h")}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        {diffPct == null
          ? "Test both feet to see the difference."
          : diffPct < 1
            ? "Both feet shoot equally hard."
            : `The ${slower} foot is ${Math.round(diffPct)}% slower. ${diffPct > 15 ? "That is more than the usual 10 to 15%: practise more with this foot." : "10 to 15% is common."}`}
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
            <TableHead className="h-12 pl-5 sm:pl-6">Date</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Kicks with</TableHead>
            <TableHead>Ball speed</TableHead>
            <TableHead className="hidden md:table-cell">Launch angle</TableHead>
            <TableHead className="hidden lg:table-cell">Standing foot</TableHead>
            <TableHead className="hidden xl:table-cell">Swing back</TableHead>
            <TableHead className="hidden w-10 sm:table-cell">
              <span className="sr-only">Open</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tests.map(({ id, createdAt, heightCm, level, side, video, result: r }) => (
            <TableRow key={id} className="relative tabular-nums">
              <TableCell className="py-4 pl-5 sm:pl-6">
                {/* the link covers the whole row */}
                <Link href={`/shots/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)} · {r.count} {r.count === 1 ? "shot" : "shots"}
                  {video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell score={shotRatings(r, shotTargets(asOf(profile, { createdAt, heightCm, level }))).overall} />
              </TableCell>
              <TableCell>{foot(side)}</TableCell>
              <TableCell className="font-medium">{fmt(r.ballKmh, "km/h")}</TableCell>
              <TableCell className="hidden md:table-cell">{fmt(r.launch, "°")}</TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.plantCm, "cm")}</TableCell>
              <TableCell className="hidden xl:table-cell">{fmt(r.backswing, "°")}</TableCell>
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
