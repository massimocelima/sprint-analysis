"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { listRecordings, listTimes, listTurns, useLoad } from "@/lib/store";
import { shows } from "@/lib/profile";
import { videoTimes } from "@/lib/times";
import { turnRatings, turnTargets } from "@/lib/turn";
import { asOf } from "@/lib/targets";
import { card, dateText, Loading, PageHeader, Problem, ScoreCell, timeText } from "../bits";
import { useProfiles } from "../CurrentProfile";
import Setup505 from "./Setup505";

const h2 = "font-display text-2xl leading-tight font-semibold";
const SIDES = ["left", "right"];
const foot = (side) => (side === "left" ? "Left foot" : "Right foot");

export default function Turns() {
  const { profile } = useProfiles();
  const { data: turns, error } = useLoad(listTurns, profile.id);
  const { data: times } = useLoad(listTimes, profile.id);
  const { data: recordings } = useLoad(listRecordings, profile.id);
  const tens = [...(times ?? []), ...videoTimes(recordings ?? [])].filter((t) => t.metres === 10).map((t) => t.seconds);
  return (
    <>
      <PageHeader
        photo={profile}
        title="Change of direction"
        text={`The 505 test: how fast ${profile.name} stops, turns 180° and goes again. Test both turns: on the left foot and on the right foot.`}
      >
        <Button asChild>
          <Link href="/turns/new">
            <Plus /> New 505 test
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !turns && <Loading />}
      {turns?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <Setup505 />
        </section>
      )}
      {turns?.length > 0 && (
        <div className="space-y-5">
          <Summary turns={turns} best10={tens.length ? Math.min(...tens) : null} />
          <List turns={turns} />
        </div>
      )}
    </>
  );
}

function Summary({ turns, best10 }) {
  const { profile } = useProfiles();
  const best = Object.fromEntries(
    SIDES.map((side) => {
      const list = turns.filter((t) => t.side === side).map((t) => t.result.seconds);
      return [side, list.length ? Math.min(...list) : null];
    }),
  );
  const [l, r] = [best.left, best.right];
  const diff = l && r ? (100 * Math.abs(l - r)) / ((l + r) / 2) : null;
  return (
    <section className={`${card} space-y-4`}>
      <h2 className={h2}>Best times</h2>
      <table className="w-full max-w-lg text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="py-2 pr-4 font-normal">Turn on</th>
            <th className="py-2 pr-4 font-normal">Best 505</th>
            <th className="py-2 font-normal">COD deficit</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {SIDES.map((side) => (
            <tr key={side}>
              <td className="py-2 pr-4">{foot(side)}</td>
              <td className="py-2 pr-4 font-display text-2xl font-semibold tabular-nums">{fmt(best[side], "s")}</td>
              <td className="py-2 font-display text-2xl font-semibold tabular-nums">
                {fmt(best[side] && best10 && best[side] - best10, "s")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground">
        {best10 ? (
          <>
            COD deficit = best 505 minus the best 10 m time ({fmt(best10, "s")}). It shows the turn skill without the
            straight speed. Lower is better.
          </>
        ) : (
          shows(profile, "/times") && (
            <>
              Add a 10 m time in{" "}
              <Link href="/times" className="font-medium text-primary hover:underline">
                Sprint times
              </Link>{" "}
              to see the COD deficit: the 505 time minus the 10 m time.
            </>
          )
        )}
      </p>
      {diff != null && (
        <p className="text-sm">
          {diff < 0.5
            ? "Both turns are equally fast."
            : `The turn on the ${l > r ? "left" : "right"} foot is ${Math.round(diff)}% slower.`}{" "}
          {diff >= 10 && "Over 10% is worth a look: a weaker side, or an old injury."}
        </p>
      )}
    </section>
  );
}

// All the tests, as in the sprint history: a click anywhere on a row opens the test.
function List({ turns }) {
  const { profile } = useProfiles();
  return (
    <section className={`${card} p-0! sm:p-0!`}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-12 pl-5 sm:pl-6">Date</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Turn on</TableHead>
            <TableHead>505 time</TableHead>
            <TableHead className="hidden sm:table-cell">Braking power</TableHead>
            <TableHead className="hidden md:table-cell">Turn foot contact</TableHead>
            <TableHead className="hidden lg:table-cell">Exit speed</TableHead>
            <TableHead className="hidden lg:table-cell">Hip drop</TableHead>
            <TableHead className="hidden w-10 sm:table-cell">
              <span className="sr-only">Open</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {turns.map(({ id, createdAt, heightCm, level, side, video, result: r }) => (
            <TableRow key={id} className="relative tabular-nums">
              <TableCell className="py-4 pl-5 sm:pl-6">
                {/* the link covers the whole row */}
                <Link href={`/turns/${id}`} className="font-medium after:absolute after:inset-0">
                  {dateText(createdAt)}
                </Link>
                <span className="block text-muted-foreground">
                  {timeText(createdAt)}
                  {video && " · video"}
                </span>
              </TableCell>
              <TableCell>
                <ScoreCell score={turnRatings(r, turnTargets(asOf(profile, { createdAt, heightCm, level }))).overall} />
              </TableCell>
              <TableCell>{foot(side)}</TableCell>
              <TableCell className="font-medium">{fmt(r.seconds, "s")}</TableCell>
              <TableCell className="hidden sm:table-cell">{fmt(r.brakeRate, "m/s²")}</TableCell>
              <TableCell className="hidden md:table-cell">{fmt(r.plant?.contactMs, "ms")}</TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.exitSpeed, "m/s")}</TableCell>
              <TableCell className="hidden lg:table-cell">{fmt(r.hipDropCm, "cm")}</TableCell>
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
