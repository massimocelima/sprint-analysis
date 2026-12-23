"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { coach, dropCoach, flyingCoach, hopCoach, jumpCoach, oneLegCoach, shotCoach, turnCoach } from "@/lib/coaching";
import { dropTargets } from "@/lib/drop";
import { hopTargets } from "@/lib/hop";
import { jumpTargets } from "@/lib/jump";
import { oneLegTargets } from "@/lib/oneLeg";
import { shows } from "@/lib/profile";
import {
  listDrops,
  listFlying,
  listHops,
  listJumps,
  listOneLegs,
  listRecordings,
  listShots,
  listTurns,
  useLoad,
} from "@/lib/store";
import { shotTargets } from "@/lib/shot";
import { rateSprint } from "@/lib/sprintTargets";
import { asOf } from "@/lib/targets";
import { turnTargets } from "@/lib/turn";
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
  ];
  const [out, setOut] = useState([]); // the keys of the tests that stay out of the plan
  const error = loads.find((l) => l.error)?.error;
  const [recordings, jumps, oneLegs, drops, hops, flying, turns, shots] = loads.map((l) => l.data);

  const opts = { equipment: profile.equipment, limits: profile.limits };
  const tests = [
    {
      key: "sprint",
      name: "Sprint acceleration",
      href: "/acceleration",
      test: rateSprint(recordings?.[0], profile),
      coaching: ({ result, pictures }) =>
        coach(result, { ...opts, seen: pictures && Math.round((100 * pictures.seen) / pictures.total) }),
    },
    {
      key: "jump",
      name: "Jump",
      href: "/jumps",
      test: jumps?.[0],
      coaching: ({ result }, p) => jumpCoach(result, jumpTargets(p), opts),
    },
    {
      key: "one-leg",
      name: "One-leg jump",
      href: "/one-leg",
      test: oneLegs?.[0],
      coaching: ({ result }, p) => oneLegCoach(result, oneLegTargets(p), opts),
    },
    {
      key: "drop",
      name: "Drop jump",
      href: "/drops",
      test: drops?.[0],
      coaching: ({ result }, p) => dropCoach(result, dropTargets(p), opts),
    },
    {
      key: "hop",
      name: "10-5 hop test",
      href: "/hops",
      test: hops?.[0],
      coaching: ({ result }, p) => hopCoach(result, hopTargets(p), opts),
    },
    {
      key: "flying",
      name: "Top speed",
      href: "/flying",
      test: flying?.[0],
      coaching: ({ result }, p) => flyingCoach(result, p),
    },
    ...["left", "right"].map((side) => ({
      key: `turn-${side}`,
      name: `Change of direction, ${side} foot`,
      href: "/turns",
      test: turns?.find((t) => t.side === side),
      coaching: ({ result }, p) => turnCoach(result, turnTargets(p), opts),
    })),
    ...["left", "right"].map((side) => ({
      key: `shot-${side}`,
      name: `Shooting, ${side} foot`,
      href: "/shots",
      test: shots?.find((t) => t.side === side),
      coaching: ({ result }, p) => shotCoach(result, shotTargets(p), opts),
    })),
  ]
    .filter((t) => t.test && shows(profile, t.href))
    .map((t) => ({ ...t, coaching: t.coaching(t.test, asOf(profile, t.test.createdAt)) }));
  const chosen = tests.filter((t) => !out.includes(t.key));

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
                  ? `It uses the coaching of: ${chosen.map((t) => t.name.toLowerCase()).join("; ")}. Your profile fills in the form. Change it here for this plan only.`
                  : "Tick at least one test."}
              </p>
              <Plan
                profile={profile}
                tests={chosen.map((t) => ({
                  test: t.name,
                  date: t.test.createdAt.toISOString().slice(0, 10),
                  summary: t.coaching.summary,
                  priorities: t.coaching.priorities,
                }))}
              />
            </section>
          )}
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
