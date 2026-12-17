"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { deleteTurn, listRecordings, listTimes, listTurns, useLoad } from "@/lib/store";
import { videoTimes } from "@/lib/times";
import { card, dateText, DeleteButton, Loading, PageHeader, Problem } from "../bits";
import { useProfiles } from "../CurrentProfile";
import Setup505 from "./Setup505";

const h2 = "font-display text-2xl leading-tight font-semibold";
const SIDES = ["left", "right"];

export default function Turns() {
  const { profile } = useProfiles();
  const { data: turns, error, reload } = useLoad(listTurns, profile.id);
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
          <List turns={turns} onChange={reload} />
        </div>
      )}
    </>
  );
}

function Summary({ turns, best10 }) {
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
              <td className="py-2 pr-4 capitalize">{side} foot</td>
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
          <>
            Add a 10 m time in{" "}
            <Link href="/times" className="font-medium text-primary hover:underline">
              Sprint times
            </Link>{" "}
            to see the COD deficit: the 505 time minus the 10 m time.
          </>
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

function List({ turns, onChange }) {
  const [problem, setProblem] = useState(null);
  const remove = (id) =>
    deleteTurn(id).then(
      () => {
        setProblem(null);
        onChange();
      },
      (e) => setProblem(`Could not delete: ${e.message}`),
    );
  return (
    <section className={card}>
      <h2 className={`${h2} mb-2`}>All tests</h2>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <ul className="divide-y text-sm">
        {turns.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
            <span className="w-16 font-medium tabular-nums">{fmt(t.result.seconds, "s")}</span>
            <span className="w-20 capitalize">{t.side} foot</span>
            <span className="min-w-0 flex-1 text-muted-foreground">
              {dateText(t.createdAt)} · in {fmt(t.result.inSeconds, "s")}, out {fmt(t.result.outSeconds, "s")} · entry{" "}
              {fmt(t.result.entrySpeed, "m/s")} · hip drop {fmt(t.result.hipDropCm, "cm")}
            </span>
            <DeleteButton
              what="test"
              title="Delete this 505?"
              text={`This deletes the 505 in ${fmt(t.result.seconds, "s")} of ${dateText(t.createdAt)}.`}
              onDelete={() => remove(t.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
