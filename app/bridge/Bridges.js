"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { bridgeRatings, bridgeTargets, legDifference, MAX_DIFFERENCE } from "@/lib/bridge";
import { fmt } from "@/lib/coachPayload";
import { asOf } from "@/lib/targets";
import { listBridges, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupBridge from "./SetupBridge";

const h2 = "font-display text-2xl leading-tight font-semibold";
const leg = (side) => (side === "left" ? "Left leg" : "Right leg");

export default function Bridges() {
  const { profile } = useProfiles();
  const { data: tests, error } = useLoad(listBridges, profile.id);
  return (
    <>
      <PageHeader
        photo={profile}
        title="One-leg bridge"
        text={`How long the back of ${profile.name}'s thigh can work. Test both legs: one video for each leg.`}
      >
        <Button asChild>
          <Link href="/bridge/new">
            <Plus /> New one-leg bridge
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupBridge />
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
  const { diff, weaker, ...last } = legDifference(tests);
  return (
    <section className={`${card} space-y-4`}>
      <h2 className={h2}>Left against right, newest tests</h2>
      <dl className="flex gap-12">
        {["left", "right"].map((side) => (
          <div key={side}>
            <dt className="text-sm text-muted-foreground">{leg(side)}</dt>
            <dd className="font-display text-4xl font-semibold tabular-nums">{fmt(last[side], "lifts")}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        {diff == null
          ? "Test both legs to see the difference."
          : !diff
            ? "Both legs do the same number of lifts."
            : `The ${weaker} leg does ${diff} fewer. ${diff > MAX_DIFFERENCE ? `More than ${MAX_DIFFERENCE} is too much: start each set of a one-leg exercise with this leg.` : `Up to ${MAX_DIFFERENCE} is normal.`}`}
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
            <TableHead>Leg</TableHead>
            <TableHead>Full lifts</TableHead>
            <TableHead className="hidden md:table-cell">Hips at the top</TableHead>
            <TableHead className="hidden lg:table-cell">Knee at the start</TableHead>
            <TableHead className="hidden xl:table-cell">Time for one lift</TableHead>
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
                <Link href={`/bridge/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)}
                  {video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell
                  score={bridgeRatings(r, bridgeTargets(asOf(profile, { createdAt, heightCm, level }))).overall}
                />
              </TableCell>
              <TableCell>{leg(side)}</TableCell>
              <TableCell className="font-medium">{r.reps}</TableCell>
              <TableCell className="hidden md:table-cell">{fmt(r.topAngle, "°")}</TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.kneeAngle, "°")}</TableCell>
              <TableCell className="hidden xl:table-cell">{fmt(r.repSeconds, "s")}</TableCell>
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
