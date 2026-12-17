"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { deleteJump, listJumps, useLoad } from "@/lib/store";
import { card, dateText, DeleteButton, Loading, PageHeader, Problem } from "../bits";
import { useProfiles } from "../CurrentProfile";
import SetupJump from "./SetupJump";

const h2 = "font-display text-2xl leading-tight font-semibold";
const cm = (v) => `${v.toFixed(1)} cm`;

export default function Jumps() {
  const { profile } = useProfiles();
  const { data: tests, error, reload } = useLoad(listJumps, profile.id);
  const best = tests?.length ? tests.reduce((a, b) => (b.result.heightCm > a.result.heightCm ? b : a)) : null;
  return (
    <>
      <PageHeader
        photo={profile}
        title="Jump"
        text={`The jump test: how high ${profile.name} jumps from standing. It shows leg power, and a lower jump than usual can mean the legs are tired.`}
      >
        <Button asChild>
          <Link href="/jumps/new">
            <Plus /> New jump test
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length === 0 && (
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>How to set it up</h2>
          <SetupJump />
        </section>
      )}
      {best && (
        <div className="space-y-5">
          <section className={`${card} space-y-1`}>
            <h2 className={h2}>Best</h2>
            <p className="font-display text-4xl font-semibold tabular-nums">{cm(best.result.heightCm)}</p>
            <p className="text-sm text-muted-foreground">On {dateText(best.createdAt)}.</p>
          </section>
          <List tests={tests} onChange={reload} />
        </div>
      )}
    </>
  );
}

function List({ tests, onChange }) {
  const [problem, setProblem] = useState(null);
  const remove = (id) =>
    deleteJump(id).then(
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
        {tests.map((j) => (
          <li key={j.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
            <span className="w-20 font-medium tabular-nums">{cm(j.result.heightCm)}</span>
            <span className="min-w-0 flex-1 text-muted-foreground">
              {dateText(j.createdAt)} · {j.result.jumps.length} {j.result.jumps.length === 1 ? "jump" : "jumps"}:{" "}
              {j.result.jumps.map((x) => cm(x.heightCm)).join(", ")}
            </span>
            <DeleteButton
              what="test"
              title="Delete this jump test?"
              text={`This deletes the jump test of ${cm(j.result.heightCm)} of ${dateText(j.createdAt)}.`}
              onDelete={() => remove(j.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
