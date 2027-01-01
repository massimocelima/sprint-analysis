"use client";

import { Plus, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { bridgeTargets } from "@/lib/bridge";
import { fmt } from "@/lib/coachPayload";
import { dropTargets } from "@/lib/drop";
import { flyingTargets } from "@/lib/flying";
import { hopTargets } from "@/lib/hop";
import { longJumpTargets } from "@/lib/longJump";
import { oneLegTargets } from "@/lib/oneLeg";
import { jumpTargets } from "@/lib/jump";
import { repeatTargets } from "@/lib/repeat";
import { shotTargets } from "@/lib/shot";
import { turnTargets } from "@/lib/turn";
import { listBridges, listDrops, listFlying, listHops, listJumps, listLongJumps, listOneLegs, listRepeats, listShots, listTurns, useLoad } from "@/lib/store";
import { card, Loading, PageHeader, Problem } from "../bits";
import { useProfiles } from "../CurrentProfile";
import Chart from "./Chart";

// The charts of each test. A chart: its name, the unit, which tests it shows (optional), the value of one test,
// better: "lower" or "higher" (optional: some numbers are not better or worse, only different), and target
// (optional): (profile) => { lo, hi }, drawn as a band. note (optional): more text under the title of the page.
const jt = (profile) => jumpTargets(profile ?? {}); // the jump targets of a profile
const ft = (profile) => flyingTargets(profile ?? {}); // the top speed targets of a profile
const tt = (profile) => turnTargets(profile ?? {}); // the 505 targets of a profile
// The charts of a test with a short contact. targets(profile): dropTargets or hopTargets.
const springCharts = (targets) => [
  { name: "RSI", unit: "", value: (r) => r.result.rsi, better: "higher", target: (p) => targets(p).rsi },
  {
    name: "Jump height",
    unit: "cm",
    value: (r) => r.result.heightCm,
    better: "higher",
    target: (p) => targets(p).heightCm,
  },
  {
    name: "Ground contact",
    unit: "ms",
    value: (r) => r.result.contactMs,
    better: "lower",
    target: (p) => targets(p).contactMs,
  },
  { name: "Knee bend on the floor", unit: "cm", value: (r) => r.result.bendCm },
  {
    name: "Left knee in",
    unit: "cm",
    value: (r) => r.result.kneesIn?.left,
    better: "lower",
    target: (p) => targets(p).kneesIn,
  },
  {
    name: "Right knee in",
    unit: "cm",
    value: (r) => r.result.kneesIn?.right,
    better: "lower",
    target: (p) => targets(p).kneesIn,
  },
];
const TESTS = {
  flying: {
    name: "Top speed",
    load: listFlying,
    add: ["/flying/new", "New flying 10 m"],
    charts: [
      {
        name: "Flying 10 m",
        unit: "s",
        value: (r) => r.result.seconds,
        better: "lower",
        target: (p) => ft(p).seconds,
      },
      { name: "Top speed", unit: "m/s", value: (r) => r.result.speed, better: "higher" },
      {
        name: "Ground contact",
        unit: "ms",
        value: (r) => r.result.steps?.contactMs,
        better: "lower",
        target: (p) => ft(p).contactMs,
      },
      {
        name: "Step frequency",
        unit: "steps/s",
        value: (r) => r.result.steps?.stepFreq,
        better: "higher",
        target: (p) => ft(p).stepFreq,
      },
      {
        name: "Step length",
        unit: "m",
        value: (r) => r.result.steps?.stepLength,
        better: "higher",
        target: (p) => ft(p).stepLength,
      },
      {
        name: "Foot placement",
        unit: "cm",
        value: (r) => r.result.technique?.footPlacementCm,
        better: "lower",
        target: (p) => ft(p).footPlacementCm,
      },
      { name: "Trunk lean", unit: "°", value: (r) => r.result.technique?.torso, target: (p) => ft(p).torso },
      {
        name: "Thigh drive",
        unit: "°",
        value: (r) => r.result.technique?.kneeDrive,
        better: "higher",
        target: (p) => ft(p).kneeDrive,
      },
      {
        name: "Bounce",
        unit: "cm",
        value: (r) => r.result.technique?.bounceCm,
        better: "lower",
        target: (p) => ft(p).bounceCm,
      },
    ],
  },
  turns: {
    name: "Change of direction",
    load: listTurns,
    add: ["/turns/new", "New 505 test"],
    // each chart twice, left foot then right foot: side by side in the 2 columns
    charts: [
      { name: "505 time", unit: "s", value: (r) => r.result.seconds, better: "lower", target: (p) => tt(p).seconds },
      { name: "Braking power", unit: "m/s²", value: (r) => r.result.brakeRate, better: "higher" },
      {
        name: "Time stopped",
        unit: "s",
        value: (r) => r.result.stopSeconds,
        better: "lower",
        target: (p) => tt(p).stopSeconds,
      },
      { name: "Exit speed", unit: "m/s", value: (r) => r.result.exitSpeed, better: "higher" },
      {
        name: "Turn foot contact",
        unit: "ms",
        value: (r) => r.result.plant?.contactMs,
        better: "lower",
        target: (p) => tt(p).contactMs,
      },
      {
        name: "Braking step",
        unit: "cm",
        value: (r) => r.result.braking?.placementCm,
        target: (p) => tt(p).placementCm,
      },
      {
        name: "Knee angle at the turn",
        unit: "°",
        value: (r) => r.result.plant?.kneeAngle,
        target: (p) => tt(p).kneeAngle,
      },
      { name: "Lean out", unit: "°", value: (r) => r.result.exit?.lean, target: (p) => tt(p).exitLean },
      {
        name: "Step rate out",
        unit: "steps/s",
        value: (r) => r.result.exit?.stepRate,
        better: "higher",
        target: (p) => tt(p).exitStepRate,
      },
    ].flatMap((c) =>
      ["left", "right"].map((side) => ({ ...c, name: `${c.name}, ${side} foot`, only: (r) => r.side === side })),
    ),
  },
  shots: {
    name: "Shooting",
    load: listShots,
    add: ["/shots/new", "New shooting test"],
    note: "The ball speed is the fastest shot of each test. The other numbers are averages.",
    charts: [
      ["Ball speed", "km/h", "ballKmh", "higher"],
      ["Standing foot behind the ball", "cm", "plantCm"],
      ["Standing knee bend", "°", "plantKnee"],
      ["Lean back", "°", "lean"],
      ["Swing back", "°", "backswing", "higher"],
    ].flatMap(([name, unit, key, better]) =>
      ["left", "right"].map((side) => ({
        name: `${name}, ${side} foot`,
        unit,
        value: (r) => r.result[key],
        better,
        target: (p) => shotTargets(p)[key],
        only: (r) => r.side === side,
      })),
    ),
  },
  repeats: {
    name: "Repeat sprints",
    load: listRepeats,
    add: ["/repeats/new", "New repeat sprints"],
    note: "Compare only tests with the same rest. A small speed drop is good only when the sprints are fast.",
    charts: [
      ["Average 30 m", "s", "meanSeconds"],
      ["Speed drop", "%", "dropPct"],
      ["Best 30 m", "s", "bestSeconds"],
    ].map(([name, unit, key]) => ({
      name,
      unit,
      value: (r) => r.result[key],
      better: "lower",
      target: (p) => repeatTargets(p)[key],
    })),
  },
  bridges: {
    name: "One-leg bridge",
    load: listBridges,
    add: ["/bridge/new", "New one-leg bridge"],
    note: "Only full lifts count. The angles and the time are averages.",
    charts: [
      ["Full lifts", "lifts", "reps", "higher"],
      ["Hips at the top", "°", "topAngle", "higher"],
      ["Knee at the start", "°", "kneeAngle"],
      ["Time for one lift", "s", "repSeconds"],
    ].flatMap(([name, unit, key, better]) =>
      ["left", "right"].map((side) => ({
        name: `${name}, ${side} leg`,
        unit,
        value: (r) => r.result[key],
        better,
        target: (p) => bridgeTargets(p)[key],
        only: (r) => r.side === side,
      })),
    ),
  },
  jumps: {
    name: "Jump",
    load: listJumps,
    add: ["/jumps/new", "New jump test"],
    charts: [
      {
        name: "Jump height",
        unit: "cm",
        value: (r) => r.result.heightCm,
        better: "higher",
        target: (p) => jt(p).heightCm,
      },
      { name: "RSI-modified", unit: "", value: (r) => r.result.rsiMod, better: "higher", target: (p) => jt(p).rsiMod },
      {
        name: "Time to take-off",
        unit: "ms",
        value: (r) => r.result.takeOffSeconds && r.result.takeOffSeconds * 1000,
        better: "lower",
        target: (p) => {
          const t = jt(p).takeOffSeconds;
          return t && { lo: t.lo * 1000, hi: t.hi * 1000 };
        },
      },
      { name: "Peak power", unit: "W", value: (r) => r.result.powerW, better: "higher" },
      { name: "Dip depth", unit: "cm", value: (r) => r.result.depthCm, target: (p) => jt(p).depthCm },
      {
        name: "Left knee in, landing",
        unit: "cm",
        value: (r) => r.result.kneesIn?.landing?.left,
        better: "lower",
        target: (p) => jt(p).kneesInLanding,
      },
      {
        name: "Right knee in, landing",
        unit: "cm",
        value: (r) => r.result.kneesIn?.landing?.right,
        better: "lower",
        target: (p) => jt(p).kneesInLanding,
      },
    ],
  },
  longJumps: {
    name: "Standing long jump",
    load: listLongJumps,
    add: ["/long-jump/new", "New standing long jump"],
    note: "The numbers are of the longest jump of each test.",
    charts: [
      ["Jump distance", "cm", "distanceCm", "higher"],
      ["Take-off angle", "°", "angle"],
      ["Hip at take-off", "°", "hipExt", "higher"],
      ["Knee at take-off", "°", "kneeExt", "higher"],
      ["Heels ahead of the hips", "cm", "placementCm"],
      ["Knee angle, landing", "°", "kneeAngle"],
    ].map(([name, unit, key, better]) => ({
      name,
      unit,
      value: (r) => r.result[key],
      better,
      target: (p) => longJumpTargets(p)[key],
    })),
  },
  oneLegs: {
    name: "One-leg jump",
    load: listOneLegs,
    add: ["/one-leg/new", "New one-leg jump"],
    note: "Look for the same weaker leg in 2 or 3 tests: the difference changes from day to day.",
    // each chart twice, left leg then right leg, as for the 505
    charts: [
      ...[
        ["Jump height", "cm", "heightCm", "higher"],
        ["Knee in, landing", "cm", "kneeInLanding", "lower"],
        ["Hip drop", "°", "hipDrop", "lower"],
        ["Hold", "s", "holdSeconds", "higher"],
      ].flatMap(([name, unit, key, better]) =>
        ["left", "right"].map((side) => ({
          name: `${name}, ${side} leg`,
          unit,
          value: (r) => r.result[side]?.[key],
          better,
          target: (p) => oneLegTargets(p)[key],
        })),
      ),
      {
        name: "Left-right difference",
        unit: "%",
        value: (r) => r.result.diffPct,
        better: "lower",
        target: (p) => oneLegTargets(p).diffPct,
      },
    ],
  },
  drops: {
    name: "Drop jump",
    load: listDrops,
    add: ["/drops/new", "New drop jump"],
    note: "Another box height changes the numbers, so use the same box each time.",
    charts: springCharts(dropTargets),
  },
  hops: {
    name: "10-5 hop test",
    load: listHops,
    add: ["/hops/new", "New hop test"],
    note: "The numbers are the average of the best 5 hops. The knees are the average of all the hops.",
    charts: springCharts(hopTargets),
  },
};

const h2 = "font-display text-2xl leading-tight font-semibold";

// The progress page of a test. test: a key of TESTS.
export default function TestProgress({ test }) {
  const { name, load, add, charts, note = "" } = TESTS[test];
  const { profile } = useProfiles();
  const { data, error } = useLoad(load, profile.id);
  const tests = data?.toReversed(); // oldest first
  const span = tests?.length > 1 && [tests[0].createdAt.getTime(), tests.at(-1).createdAt.getTime()];
  return (
    <>
      <PageHeader
        photo={profile}
        title={`${name} progress`}
        text={`The results of ${profile.name} over time. The green band is the target for the profile today. ${note}`}
      />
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
              .map((r) => ({ id: r.id, at: r.createdAt, value: c.value(r) }))
              .filter((p) => Number.isFinite(p.value)); // older tests do not have the newer numbers
            const values = points.map((p) => p.value);
            const best = values.length > 0 && c.better ? (c.better === "lower" ? Math.min : Math.max)(...values) : null;
            return (
              <section key={c.name} className={card}>
                <h2 className={h2}>{c.name}</h2>
                <p className="mt-1 mb-6 text-sm text-muted-foreground">
                  {c.better
                    ? `Best ${fmt(best, c.unit)}. ${c.better === "lower" ? "Lower" : "Higher"} is better.`
                    : `Last ${fmt(values.at(-1), c.unit)}.`}{" "}
                  Each dot is one test.
                </p>
                {points.length > 1 ? (
                  <Chart
                    label={c.name}
                    points={points}
                    unit={c.unit}
                    span={span}
                    target={c.target?.(profile) ?? undefined}
                  />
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
