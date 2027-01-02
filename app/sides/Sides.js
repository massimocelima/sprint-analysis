"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fmt } from "@/lib/coachPayload";
import { withSessions } from "@/lib/planning";
import { newestRows, rowsBefore, verdict } from "@/lib/sides";
import { listBridges, listOneLegs, listSessions, listShots, listTurns, useLoad } from "@/lib/store";
import { coachedTests, weakLegDrills } from "@/lib/topThree";
import { card, Loading, PageHeader, Problem } from "../bits";
import { useProfiles } from "../CurrentProfile";

const h2 = "font-display text-2xl leading-tight font-semibold";

// The left leg against the right leg, in all the tests that measure each side.
export default function Sides() {
  const { profile } = useProfiles();
  const loads = [
    useLoad(listOneLegs, profile.id),
    useLoad(listBridges, profile.id),
    useLoad(listTurns, profile.id),
    useLoad(listShots, profile.id),
    useLoad(listSessions, profile.id),
  ];
  const error = loads.find((l) => l.error)?.error;
  const ready = loads.every((l) => l.data);
  return (
    <>
      <PageHeader
        photo={profile}
        title="Left against right"
        text="Is one leg weaker than the other? One test can be wrong. Look for the same leg in 2 or 3 tests."
      />
      {error && <Problem>{error}</Problem>}
      {!error && !ready && <Loading />}
      {!error && ready && <Compare profile={profile} lists={loads.map((l) => l.data)} />}
    </>
  );
}

function Compare({ profile, lists: [oneLegs, bridges, turns, shots, sessions] }) {
  const tests = coachedTests(profile, { oneLegs, bridges, turns, shots });
  const rows = newestRows(tests);
  const before = rowsBefore({ "one-leg": oneLegs, bridge: bridges, turn: turns, shot: shots });
  const { clear, side, text } = verdict(rows);
  return (
    <div className="space-y-5">
      <section className={`${card} space-y-4`}>
        <h2 className={h2}>{text}</h2>
        {clear && (
          <>
            <p className="max-w-prose text-muted-foreground">
              Start each set with the {side} leg, and do the same number with the other leg. Check for an old injury. Test
              again after 4 to 6 weeks.
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="Drills for this">
              {weakLegDrills(withSessions(profile, sessions)).map((d) => (
                <li key={d.slug}>
                  <Button asChild variant="outline" size="sm">
                    <Link href={d.href}>{d.title}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <section className={`${card} p-0! sm:p-0!`}>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-12 pl-5 sm:pl-6">Test</TableHead>
              <TableHead>Left</TableHead>
              <TableHead>Right</TableHead>
              <TableHead>Weaker side</TableHead>
              <TableHead className="pr-5 sm:pr-6">The test before</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => (
              <TableRow key={r.key}>
                <TableCell className="py-4 pl-5 whitespace-normal sm:pl-6">
                  <Link href={r.href} className="font-medium text-primary hover:underline">
                    {r.name}
                  </Link>
                  <span className="block text-muted-foreground">{r.label}</span>
                </TableCell>
                {["left", "right"].map((s) => (
                  <TableCell
                    key={s}
                    className={`font-display text-xl tabular-nums ${r.weaker === s ? "font-semibold text-(--critical)" : "font-medium"}`}
                  >
                    {fmt(r[s], r.unit)}
                  </TableCell>
                ))}
                <TableCell className={`whitespace-normal ${r.big ? "font-semibold" : ""}`}>
                  {sideText(r)}
                  {!r.counts && <span className="block font-normal text-muted-foreground">Does not count</span>}
                </TableCell>
                <TableCell className="pr-5 whitespace-normal text-muted-foreground sm:pr-6">
                  {before[i].pct == null ? "–" : sideText(before[i])}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <p className="max-w-prose text-sm text-muted-foreground">
        This uses the newest test of each leg, when they are 4 weeks apart or less. A small difference is normal. Bold: a
        big difference. Shooting does not count, because nearly all players have a better foot.
      </p>
    </div>
  );
}

const sideText = ({ pct, weaker, apart }) => {
  if (apart) return "The tests are too far apart. Test both legs again.";
  if (pct == null) return "Test both legs";
  return weaker ? `${weaker === "left" ? "Left" : "Right"}, ${Math.round(pct)}%` : "About the same";
};
