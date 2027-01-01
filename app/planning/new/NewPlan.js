"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  listBridges,
  listDrops,
  listFlying,
  listHops,
  listJumps,
  listLongJumps,
  listOneLegs,
  listRecordings,
  listRepeats,
  listShots,
  listTurns,
  useLoad,
} from "@/lib/store";
import { coachedTests, topThree } from "@/lib/topThree";
import { Priorities } from "../../acceleration/Results";
import { card, dateText, Loading, PageHeader, Problem } from "../../bits";
import { useProfiles } from "../../CurrentProfile";
import Plan from "../Plan";

// Make a plan from the coaching of the latest test of each kind. A test that is ticked off stays out of it.
export default function NewPlan() {
  const { profile } = useProfiles();
  const loads = [
    useLoad(listRecordings, profile.id),
    useLoad(listJumps, profile.id),
    useLoad(listOneLegs, profile.id),
    useLoad(listDrops, profile.id),
    useLoad(listHops, profile.id),
    useLoad(listFlying, profile.id),
    useLoad(listTurns, profile.id),
    useLoad(listShots, profile.id),
    useLoad(listLongJumps, profile.id),
    useLoad(listBridges, profile.id),
    useLoad(listRepeats, profile.id),
  ];
  const [out, setOut] = useState([]); // the keys of the tests that stay out of the plan
  const error = loads.find((l) => l.error)?.error;
  const [recordings, jumps, oneLegs, drops, hops, flying, turns, shots, longJumps, bridges, repeats] = loads.map((l) => l.data);

  const tests = coachedTests(profile, { recordings, jumps, longJumps, oneLegs, drops, hops, flying, turns, shots, bridges, repeats });
  const chosen = tests.filter((t) => !out.includes(t.key));
  const top = topThree(chosen);

  return (
    <>
      <PageHeader
        photo={profile}
        title="New training plan"
        text={`An AI writes it from the coaching of the latest tests of ${profile.name}. Untick a test to leave it out.`}
      >
        <Button asChild variant="outline">
          <Link href="/planning">
            <ArrowLeft /> Planning
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && loads.some((l) => !l.data) && <Loading />}
      {!error && loads.every((l) => l.data) && (
        <div className="space-y-5">
          {!tests.length && (
            <section className={card}>
              <p className="text-muted-foreground">
                Do a test first. A test that is off in the profile does not show here.
              </p>
            </section>
          )}
          {tests.length > 0 && (
            <section className={card}>
              <h2 className="mb-1 font-display text-2xl leading-tight font-semibold">Make the plan</h2>
              <p className="mb-5 text-sm text-muted-foreground">
                {chosen.length
                  ? `It works on the top 3 from all tests first, and uses the coaching of: ${chosen.map((t) => t.name.toLowerCase()).join("; ")}. Your profile fills in the form. Change it here for this plan only.`
                  : "Tick at least one test."}
              </p>
              <Plan
                profile={profile}
                top={top.priorities}
                tests={chosen.map((t) => ({
                  test: t.name,
                  date: t.test.createdAt.toISOString().slice(0, 10),
                  summary: t.coaching.summary,
                  priorities: t.coaching.priorities,
                }))}
              />
            </section>
          )}
          {chosen.length > 1 && <Priorities title="Top 3 from all tests" coaching={top} profile={profile} />}
          {tests.map((t) => {
            const on = !out.includes(t.key);
            return (
              <Priorities
                key={t.key}
                title={t.name}
                coaching={t.coaching}
                className={on ? "" : "opacity-50"}
                action={
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <Link
                      href={`${t.href}/${t.test.id}`}
                      className="text-muted-foreground underline underline-offset-4"
                    >
                      Test of {dateText(t.test.createdAt)}
                    </Link>
                    <label className="flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={on}
                        aria-label={`Use ${t.name.toLowerCase()} in the plan`}
                        onChange={() => setOut(on ? [...out, t.key] : out.filter((k) => k !== t.key))}
                        className="size-4 accent-primary"
                      />
                      Use in the plan
                    </label>
                  </div>
                }
              />
            );
          })}
        </div>
      )}
    </>
  );
}
