"use client";

import { Plus, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { listFlying, listJumps, listTurns, useLoad } from "@/lib/store";
import { card, Loading, PageHeader, Problem } from "../bits";
import { useProfiles } from "../CurrentProfile";
import Chart from "./Chart";

// The charts of each test. A chart: its name, the unit, which tests it shows (optional), the value of one test,
// and whether lower is better.
const TESTS = {
  flying: {
    name: "Top speed",
    load: listFlying,
    add: ["/flying/new", "New flying 10 m"],
    charts: [
      { name: "Flying 10 m", unit: "s", value: (r) => r.result.seconds, lower: true },
      { name: "Top speed", unit: "m/s", value: (r) => r.result.speed },
    ],
  },
  turns: {
    name: "Change of direction",
    load: listTurns,
    add: ["/turns/new", "New 505 test"],
    charts: [
      { name: "505, left foot", unit: "s", only: (r) => r.side === "left", value: (r) => r.result.seconds, lower: true },
      { name: "505, right foot", unit: "s", only: (r) => r.side === "right", value: (r) => r.result.seconds, lower: true },
    ],
  },
  jumps: {
    name: "Jump",
    load: listJumps,
    add: ["/jumps/new", "New jump test"],
    charts: [{ name: "Jump height", unit: "cm", value: (r) => r.result.heightCm }],
  },
};

const h2 = "font-display text-2xl leading-tight font-semibold";

// The progress page of a test. test: a key of TESTS.
export default function TestProgress({ test }) {
  const { name, load, add, charts } = TESTS[test];
  const { profile } = useProfiles();
  const { data, error } = useLoad(load, profile.id);
  const tests = data?.toReversed(); // oldest first
  const span = tests?.length > 1 && [tests[0].createdAt.getTime(), tests.at(-1).createdAt.getTime()];
  return (
    <>
      <PageHeader photo={profile} title={`${name} progress`} text={`The results of ${profile.name} over time.`} />
      {error && <Problem>{error}</Problem>}
      {!error && !tests && <Loading />}
      {tests?.length < 2 && (
        <section className={`${card} flex flex-col items-center gap-4 py-14! text-center`}>
          <TrendingUp aria-hidden className="size-10 text-primary" />
          <p className="max-w-md text-muted-foreground">
            {profile.name} has {tests.length} {tests.length === 1 ? "test" : "tests"}. Save 2 or more, and the progress
            charts show here.
          </p>
          <Button asChild>
            <Link href={add[0]}>
              <Plus /> {add[1]}
            </Link>
          </Button>
        </section>
      )}
      {span && (
        <div className="grid gap-5 md:grid-cols-2">
          {charts.map((c) => {
            const points = tests
              .filter(c.only ?? (() => true))
              .map((r) => ({ id: r.id, at: r.createdAt, value: c.value(r) }));
            const values = points.map((p) => p.value);
            const best = values.length ? (c.lower ? Math.min : Math.max)(...values) : null;
            return (
              <section key={c.name} className={card}>
                <h2 className={h2}>{c.name}</h2>
                <p className="mt-1 mb-6 text-sm text-muted-foreground">
                  Best {fmt(best, c.unit)}. {c.lower ? "Lower" : "Higher"} is better. Each dot is one test.
                </p>
                {points.length > 1 ? (
                  <Chart label={c.name} points={points} unit={c.unit} span={span} />
                ) : (
                  <p className="flex h-36 items-center text-sm text-muted-foreground">Save 2 or more to see a chart.</p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
