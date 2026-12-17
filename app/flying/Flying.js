"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { deleteFlying, listFlying, useLoad } from "@/lib/store";
import { card, dateText, DeleteButton, Loading, PageHeader, Problem } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupFlying from "./SetupFlying";

const h2 = "font-display text-2xl leading-tight font-semibold";

export default function Flying() {
  const { profile } = useProfiles();
  const { data: runs, error, reload } = useLoad(listFlying, profile.id);
  const best = runs?.length ? runs.reduce((a, b) => (b.result.seconds < a.result.seconds ? b : a)) : null;
  return (
    <>
      <PageHeader
        photo={profile}
        title="Top speed"
        text={`The flying 10 m: how fast ${profile.name} runs at full speed. The player gets to full speed before the 10 m.`}
      >
        <Button asChild>
          <Link href="/flying/new">
            <Plus /> New flying 10 m
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !runs && <Loading />}
      {runs?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupFlying />
        </section>
      )}
      {best && (
        <div className="space-y-5">
          <section className={`${card} space-y-1`}>
            <h2 className={h2}>Best</h2>
            <p className="font-display text-4xl font-semibold tabular-nums">
              {fmt(best.result.seconds, "s")} · {fmt(best.result.speed, "m/s")}
            </p>
            <p className="text-sm text-muted-foreground">
              {Math.round(3.6 * best.result.speed)} km/h, on {dateText(best.createdAt)}.
            </p>
          </section>
          <List runs={runs} onChange={reload} />
        </div>
      )}
    </>
  );
}

function List({ runs, onChange }) {
  const [problem, setProblem] = useState(null);
  const remove = (id) =>
    deleteFlying(id).then(
      () => {
        setProblem(null);
        onChange();
      },
      (e) => setProblem(`Could not delete: ${e.message}`),
    );
  return (
    <section className={card}>
      <h2 className={`${h2} mb-2`}>All runs</h2>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <ul className="divide-y text-sm">
        {runs.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
            <span className="w-16 font-medium tabular-nums">{fmt(r.result.seconds, "s")}</span>
            <span className="w-20 tabular-nums">{fmt(r.result.speed, "m/s")}</span>
            <span className="min-w-0 flex-1 text-muted-foreground">
              {dateText(r.createdAt)} · first 5 m {fmt(r.result.firstHalf, "s")}, last 5 m{" "}
              {fmt(r.result.secondHalf, "s")}
            </span>
            <DeleteButton
              what="run"
              title="Delete this run?"
              text={`This deletes the flying 10 m in ${fmt(r.result.seconds, "s")} of ${dateText(r.createdAt)}.`}
              onDelete={() => remove(r.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
