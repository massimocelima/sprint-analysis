"use client";

import { ArrowDown, ArrowUp, ChevronRight, Equal, History, Info as InfoIcon, TrendingUp, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useId, useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { coach } from "@/lib/coaching";
import { fmt } from "@/lib/coachPayload";
import { changeOf, diffOf } from "@/lib/compare";
import { ALL } from "@/lib/drills";
import { INFO } from "@/lib/info";
import { keyMoments } from "@/lib/moments";
import { analysePerfectStart } from "@/lib/perfectStart";
import { shows } from "@/lib/profile";
import { soreNames } from "@/lib/profile";
import { CATEGORIES, FIXES } from "@/lib/sprint";
import { card, CategoryBars, Headlines, Place, ScoreRing, Status, status } from "../bits";
import DrillPicture from "../drills/DrillPicture";
import MomentPicture, { MomentNumbers, PoseKey } from "./MomentPicture";

const TABS = {
  overview: "Overview",
  fix: "What to fix",
  metrics: "All metrics",
  steps: "Steps",
  coach: "Coach",
};
const CONES_OFF = 0.15; // warn when the cones make the athlete this much taller or shorter than the height
const section = "font-display text-2xl leading-tight font-semibold";

// What the cones did for the distances. c: cones of the result of analyse(), not there without cones.
function coneNotes(c, heightCm) {
  if (!c) return [];
  if (c.problem === "moved") {
    return [
      {
        warn: true,
        text: "The camera moved, so the cones were not used. The distances come from the athlete's height. Keep the phone still.",
      },
    ];
  }
  if (c.problem) {
    return [
      {
        warn: true,
        text: "The cone marks do not fit this run, so they were not used. The distances come from the athlete's height.",
      },
    ];
  }
  return [
    { text: "The distances come from the cones, with 10 m between them." },
    c.seconds == null && {
      warn: true,
      text: "No 10 m time: the video does not show the athlete run past both cones.",
    },
    Math.abs(c.heightCm / heightCm - 1) > CONES_OFF && {
      warn: true,
      text: `By the cones, the athlete is about ${Math.round(c.heightCm)} cm tall, but the height is set to ${heightCm} cm. Check that the cones are 10 m apart and near the running line, and check the height.`,
    },
  ];
}

// How explosive the start is. launch: from analyse(). weightKg (optional) turns the push into a force.
function Launch({ launch: l, weightKg }) {
  const items = [
    ["First step", fmt(l.firstStep, "s"), "From the first movement until the first foot lands."],
    ["0–5 m", fmt(l.fiveMetres, "s"), "From the first movement until the hips are 5 m further on."],
    [
      "Start push",
      fmt(l.push, "m/s²"),
      l.push != null && weightKg
        ? `Speed gained each second over the first 2 steps. With ${weightKg} kg, that is a push of about ${Math.round(l.push * weightKg)} N.`
        : "Speed gained each second over the first 2 steps. Add the weight to the profile to see it as a force.",
    ],
  ];
  return (
    <section className={`${card} space-y-4`}>
      <div>
        <h2 className={section}>Start</h2>
        <p className="text-sm text-muted-foreground">
          How explosive the first steps are. The first movement is at {l.at.toFixed(2)} s in the video.
        </p>
      </div>
      <dl className="grid gap-5 sm:grid-cols-3">
        {items.map(([label, value, text]) => (
          <div key={label} className="space-y-1">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{value}</dd>
            <dd className="text-sm text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Everything about one recording. moments, poses (optional): links to the pictures of a saved recording, and where the body
// is in them.
// history (optional): what the older recordings say about the faults, from historyOf().
// previous (optional): the recording before. onSeek (optional) jumps the video to a time.
export default function Results({ profile, result: r, previous, history, payload, moments, poses, onSeek }) {
  const m = r.metrics;
  const coaching = coach(r, {
    seen: payload.trackingQuality.picturesSeenPercent,
    equipment: profile?.equipment,
    limits: profile?.limits,
    history,
  });
  const measured = r.steps.filter((s) => s.contactTime != null).length;
  const notes = [
    { text: `Running ${r.runsLeft ? "right to left" : "left to right"}.` },
    r.startTime != null && {
      text: `${r.startAuto ? "Left the blocks" : "Start set by hand"} at ${r.startTime.toFixed(2)} s. Nothing before that is measured.`,
    },
    ...coneNotes(r.cones, payload.athleteHeightCm),
    r.hiddenArms.length > 0 && {
      warn: true,
      text:
        r.hiddenArms.length === 2
          ? "Both arms are hidden most of the time, so the arm numbers are left out."
          : `The ${r.hiddenArms[0]} arm is hidden behind the body most of the time. The arm numbers use only the ${r.hiddenArms[0] === "left" ? "right" : "left"} arm.`,
    },
    r.hiddenLegs.length > 0 && {
      warn: true,
      text: `The ${r.hiddenLegs.join(" and ")} leg is hard to see most of the time. Treat its numbers as a guess.`,
    },
    r.skippedSteps > 0 && {
      warn: true,
      text: `The camera turned away from side-on, so ${r.skippedSteps} later contacts are left out. Side-on angles are wrong from the front.`,
    },
    m.stepFreq.value != null &&
      m.stepFreq.value < 2 && {
        warn: true,
        text: `Only ${fmt(m.stepFreq.value, "steps/s")}: that is too slow for a run. If this is a slow-motion video, set the slow-motion factor.`,
      },
    measured < 4 && {
      warn: true,
      text: `Only ${measured} fully measured step${measured === 1 ? "" : "s"}. Treat these numbers as rough. Film 10 m with a still, side-on camera for better results.`,
    },
  ].filter(Boolean);
  const panels = {
    overview: (
      <>
        <section className={`${card} grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12`}>
          <ScoreRing score={r.overall} />
          <Headlines metrics={m} />
          <CategoryBars categories={r.categories} />
        </section>
        {r.cones?.seconds && (
          <section className={`${card} flex flex-wrap items-center gap-x-6 gap-y-2`}>
            <h2 className={section}>10 m time</h2>
            <p className="font-display text-4xl leading-none font-semibold tabular-nums">{fmt(r.cones.seconds, "s")}</p>
            <p className="min-w-60 flex-1 text-sm text-muted-foreground">
              From the hips at the first cone to the hips at the second.
              {shows(profile, "/times") && (
                <>
                  {" "}
                  A saved recording also shows this time in{" "}
                  <Link href="/times" className="font-medium text-primary hover:underline">
                    Sprint times
                  </Link>
                  .
                </>
              )}
            </p>
          </section>
        )}
        {r.launch && <Launch launch={r.launch} weightKg={profile?.weightKg} />}
        {moments && <KeyMoments moments={keyMoments(r)} links={moments} poses={poses} />}
        <section className={`${card} space-y-2 text-sm`}>
          <h2 className={section}>About this recording</h2>
          {notes.map((n) => (
            <p key={n.text} className={`flex gap-2 ${n.warn ? "" : "text-muted-foreground"}`}>
              {n.warn ? (
                <TriangleAlert aria-label="Warning" className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
              ) : (
                <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
              )}
              {n.text}
            </p>
          ))}
        </section>
      </>
    ),
    fix: (
      <section className={card}>
        <h2 className={section}>Know what to fix</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Each metric against its target, with a cue for what to work on. Open a row to see the fix.
        </p>
        <FixList metrics={m} categories={r.categories} />
      </section>
    ),
    metrics: (
      <section className={`${card} overflow-x-auto`}>
        <h2 className={`${section} mb-3`}>All metrics (first 10 m)</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-2 pr-4 font-normal">Metric</th>
              <th className="py-2 pr-4 font-normal">Value</th>
              <th className="py-2 pr-4 font-normal">Target</th>
              <th className="py-2 pr-4 font-normal">Status</th>
              <th className="py-2 pr-4 font-normal">Watch for</th>
              <PreviousHead previous={previous} />
            </tr>
          </thead>
          {r.categories.map((c) => (
            <tbody key={c.name}>
              <tr className="border-t border-border bg-muted">
                <th scope="rowgroup" colSpan={3} className="px-2 py-2 font-semibold">
                  {c.name}
                </th>
                <td colSpan={3} className="py-2 whitespace-nowrap tabular-nums">
                  <Status score={c.score} />{" "}
                  <span className="ml-1 text-muted-foreground">{c.score ?? "–"}/100 average</span>
                </td>
              </tr>
              {CATEGORIES[c.name].map((key) => {
                const x = m[key];
                return (
                  <tr key={key} className="border-t border-border">
                    <td className="py-2 pr-4 pl-2 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        {x.label}
                        <Info id={key} label={x.label} />
                      </span>
                    </td>
                    <td className="py-2 pr-4 tabular-nums">
                      {key === "pelvis"
                        ? "Not measured"
                        : key === "symmetry" && x.value == null
                          ? "Not enough steps"
                          : fmt(x.value, x.unit)}
                    </td>
                    <td className="py-2 pr-4 tabular-nums text-muted-foreground">
                      {x.lo == null ? "–" : `${fmt(x.lo, x.unit)} to ${fmt(x.hi, x.unit)}`}
                    </td>
                    <td className="py-2 pr-4">
                      <Status score={x.score} />
                    </td>
                    <td className="min-w-40 py-2 pr-4 text-muted-foreground">
                      {key === "pelvis"
                        ? "Needs pelvis markers: the pose model only finds hip joints."
                        : key === "symmetry" && x.value == null
                          ? "Needs 3 measured steps on each leg. Film a longer run."
                          : x.issue}
                    </td>
                    {previous && <PreviousCell before={previous.result.metrics[key]?.value} now={x} />}
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
        <p className="mt-3 text-xs text-muted-foreground">
          The targets are rough. The step targets follow the level and the height, and you can set your own on the
          profile page. {previous && PREVIOUS_NOTE}
        </p>
      </section>
    ),
    steps: (
      <>
        <section className={card}>
          <h2 className={`${section} mb-3`}>Joint angles through one stride</h2>
          <AngleTabs curves={r.curves} />
        </section>
        <section className={card}>
          <h2 className={`${section} mb-1`}>Every step, measured</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Length, ground contact, flight and speed for each step. Click a bar to see that step.
          </p>
          <StepChart steps={r.steps} />
        </section>
        <section className={`${card} overflow-x-auto`}>
          <h2 className={`${section} mb-1`}>Step by step</h2>
          {onSeek && <p className="mb-3 text-sm text-muted-foreground">Click an event to jump the video to it.</p>}
          <table className="w-full text-left text-sm whitespace-nowrap tabular-nums">
            <thead className="text-muted-foreground">
              <tr>
                {[
                  "#",
                  "Foot",
                  "Contact",
                  "Step",
                  "Torso",
                  "Shin",
                  "Foot vs hip",
                  "Hip ext.",
                  "Knee drive",
                  "Recovery",
                  ...(onSeek ? ["Events"] : []),
                ].map((h) => (
                  <th key={h} className="py-2 pr-3 font-normal whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.steps.map((s, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="py-2 pr-3">{i + 1}</td>
                  <td className="py-2 pr-3 capitalize">{s.side}</td>
                  <td className="py-2 pr-3">{fmt(s.contactTime, "ms")}</td>
                  <td className="py-2 pr-3">{fmt(s.stepLength, "m")}</td>
                  <td className="py-2 pr-3">{fmt(s.torso, "°")}</td>
                  <td className="py-2 pr-3">{fmt(s.shin, "°")}</td>
                  <td className="py-2 pr-3">{fmt(s.footPlacement, "cm")}</td>
                  <td className="py-2 pr-3">{fmt(s.hipExt, "°")}</td>
                  <td className="py-2 pr-3">{fmt(s.kneeDrive, "°")}</td>
                  <td className="py-2 pr-3">{fmt(s.recovery, "°")}</td>
                  {onSeek && (
                    <td className="flex gap-1 py-2">
                      {[
                        ["Contact", "contact"],
                        ["Mid", "midStance"],
                        ["Toe-off", "toeOff"],
                        ["Knee drive", "kneeDrive"],
                        ["Recovery", "recovery"],
                      ].map(([label, key]) => (
                        <button
                          key={key}
                          type="button"
                          disabled={s.events[key] == null}
                          onClick={() => onSeek(s.events[key])}
                          className="rounded-full border border-zinc-300 px-2 py-0.5 text-xs whitespace-nowrap hover:bg-zinc-100 disabled:opacity-30 dark:border-zinc-700 dark:hover:bg-zinc-800"
                        >
                          {label}
                        </button>
                      ))}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </>
    ),
    coach: (
      <>
        <Priorities coaching={coaching} profile={profile} />
        <PlanLink />
      </>
    ),
  };

  return <ResultTabs tabs={TABS} panels={panels} />;
}

// Tabs of a result page. tabs: { key: label }. panels: { key: content }.
export function ResultTabs({ tabs, panels }) {
  // The open tab is in the address, so "back" and a reload show it again. (This shows only in the browser.)
  const tab = location.hash.slice(1);
  return (
    <Tabs
      defaultValue={Object.hasOwn(tabs, tab) ? tab : Object.keys(tabs)[0]}
      onValueChange={(key) => history.replaceState(null, "", `#${key}`)}
      className="gap-5"
    >
      <div className="-mx-4 overflow-x-auto overflow-y-hidden border-b [scrollbar-width:none] px-4 sm:mx-0 sm:px-0">
        <TabsList variant="line" className="h-11 gap-2 p-0">
          {Object.entries(tabs).map(([key, label]) => (
            <TabsTrigger
              key={key}
              value={key}
              className="px-3 after:bg-primary group-data-[orientation=horizontal]/tabs:after:bottom-0"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {Object.entries(panels).map(([key, panel]) => (
        // forceMount keeps filters and form input when the user changes tab
        <TabsContent key={key} value={key} forceMount className="space-y-5 data-[state=inactive]:hidden">
          {panel}
        </TabsContent>
      ))}
    </Tabs>
  );
}

// The saved pictures of the key moments, with the numbers of each. moments: from lib/moments.js. links: { [key]: link }.
// poses (optional): from posesOf(), to show the correct position too.
export function KeyMoments({ moments, links, poses, eager }) {
  const found = moments.filter((m) => links[m.key]);
  if (!found.length) return null;
  return (
    <section className={card}>
      <h2 className={section}>Key moments</h2>
      <p className="mb-4 text-sm text-muted-foreground print:hidden">
        Pictures from the video. Click one to see it bigger.
      </p>
      {poses && (
        <div className="mb-4">
          <PoseKey />
        </div>
      )}
      <div
        className={`grid grid-cols-2 gap-x-4 gap-y-5 print:mt-3 print:grid-cols-4 ${{ 5: "sm:grid-cols-3 lg:grid-cols-5", 6: "sm:grid-cols-3", 7: "sm:grid-cols-3 lg:grid-cols-4" }[found.length] ?? "lg:grid-cols-4"}`}
      >
        {found.map((m) => (
          <figure key={m.key}>
            <MomentPicture
              link={links[m.key]}
              moment={m}
              pose={poses?.[m.key]}
              alt={[m.label, m.step].filter(Boolean).join(", ")}
              eager={eager}
            />
            <figcaption className="mt-2 space-y-1 text-sm">
              <p>
                <span className="font-medium">{m.label}</span>{" "}
                {m.step && <span className="text-muted-foreground">· {m.step}</span>}
              </p>
              <MomentNumbers numbers={m.numbers} />
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

// One thing to work on, with the best drill for it. Some faults have no drill: then the text has a cue.
export function Priority({ number, title, severity, numbers, note, finding, drills }) {
  const drill = ALL.find((d) => d.title === drills[0]);
  return (
    <li className="grid break-inside-avoid gap-x-8 gap-y-4 py-6 last:pb-0 lg:grid-cols-[1fr_26rem] print:grid-cols-[1fr_18rem] print:py-4">
      <div className="flex gap-4">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-display text-xl font-semibold text-primary-foreground"
        >
          {number}
        </span>
        <div className="min-w-0 space-y-2">
          <h3 className="font-display text-xl leading-tight font-semibold">{title}</h3>
          <p className="text-sm">
            <Status
              score={{ high: 0, medium: 70, low: 90 }[severity]}
              label={`${severity[0].toUpperCase()}${severity.slice(1)} priority`}
            />
          </p>
          <p className="text-sm whitespace-pre-line text-muted-foreground tabular-nums">{numbers}</p>
          {note && (
            <p className="flex max-w-prose gap-2 text-sm font-medium">
              <History aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
              {note}
            </p>
          )}
          <p className="max-w-prose">{finding}</p>
        </div>
      </div>
      {drill && (
        <Link
          href={drill.href}
          className="flex self-start overflow-hidden rounded-lg border bg-background text-sm transition-colors hover:border-primary/50"
        >
          <span aria-hidden className="flex w-32 shrink-0 items-end bg-sidebar sm:w-40">
            <DrillPicture href={drill.href} />
          </span>
          <span className="min-w-0 flex-1 space-y-1 p-4">
            <span className="block text-muted-foreground">Drill for this</span>
            <span className="flex items-center justify-between gap-2 font-display text-lg leading-tight font-semibold">
              {drill.title}
              <ChevronRight aria-hidden className="size-4.5 shrink-0 text-muted-foreground print:hidden" />
            </span>
            <span className="block">{drill.description}</span>
            <Place places={drill.places} className="mt-2" />
          </span>
        </Link>
      )}
    </li>
  );
}

// Gauge spans one target-width either side of the target. Zones follow the score thresholds:
// red < 60, amber 60–79, green ≥ 80 (= within 0.2 widths of the target). noMin, noMax: green to that end.
const ZONES = [
  [0.6, "var(--critical)"],
  [0.2, "var(--warning)"],
  [1.4, "var(--good)"],
  [0.2, "var(--warning)"],
  [0.6, "var(--critical)"],
];

// "i" button that opens the background for one metric (native popover: Esc or click outside closes it).
export function Info({ id, label }) {
  const popover = useId();
  const info = INFO[id];
  if (!info) return null;
  return (
    <>
      <button
        type="button"
        popoverTarget={popover}
        aria-label={`About ${label}`}
        className="inline-flex size-5 items-center justify-center rounded-full border border-zinc-300 text-xs text-muted-foreground hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        i
      </button>
      <div
        id={popover}
        popover="auto"
        className="m-auto max-h-[85vh] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-white p-6 text-sm font-normal text-zinc-800 shadow-xl backdrop:bg-black/40 dark:bg-zinc-900 dark:text-zinc-200"
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-base font-semibold">{info.title}</h3>
          <button
            type="button"
            popoverTarget={popover}
            popoverTargetAction="hide"
            aria-label="Close"
            className="-mt-1 text-xl leading-none text-muted-foreground hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            ×
          </button>
        </div>
        <div className="space-y-3">
          {info.text.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {info.cue && (
            <p>
              <span className="font-medium">Cue: </span>
              {info.cue}
            </p>
          )}
          {info.how && (
            <p className="border-t border-border pt-3 text-muted-foreground">
              <span className="font-medium">How the app measures it: </span>
              {info.how}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

function Gauge({ value, lo, hi, noMin, noMax }) {
  const zones = [
    ...(noMin ? [] : ZONES.slice(0, 2)),
    [1.4 + (noMin ? 0.8 : 0) + (noMax ? 0.8 : 0), "var(--good)"],
    ...(noMax ? [] : ZONES.slice(3)),
  ];
  const w = hi - lo;
  const pos = Math.min(1, Math.max(0, (value - (lo - w)) / (3 * w)));
  return (
    <div className="relative my-2">
      <div className="flex h-1.5 gap-0.5">
        {zones.map(([grow, color], i) => (
          <span key={i} className="rounded-full" style={{ flexGrow: grow, background: color, opacity: 0.8 }} />
        ))}
      </div>
      <span
        className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-[var(--foreground)]"
        style={{ left: `${(pos * 100).toFixed(2)}%` }}
      />
    </div>
  );
}

// For numbers better than their target: time for a new goal. keys: the numbers to look at, of metrics (see FixList).
// children: more text. The link opens a new browser tab, because a new test is maybe not saved yet.
export function NewGoal({ profile, metrics, keys, children }) {
  const better = keys
    .map((key) => metrics[key])
    .filter((x) => x.value != null && x.lo != null && (x.noMin ? x.value < x.lo : x.value > x.hi));
  if (!profile || !better.length) return null;
  const level = profile.level !== "Elite" && better.some((x) => !x.own); // a level does not change an own target
  return (
    <section className={`${card} flex gap-2 text-sm`}>
      <TrendingUp aria-hidden className="mt-0.5 size-4 shrink-0 text-(--good)" />
      <p>
        Better than the target:{" "}
        {better
          .map((x) => `${x.label} ${fmt(x.value, x.unit)} (target ${fmt(x.lo, x.unit)} to ${fmt(x.hi, x.unit)})`)
          .join(", ")}
        . Well done! {children} Time for a new goal: {level && "pick a higher level or "}set a harder target on the{" "}
        <Link href={`/profiles/${profile.id}`} target="_blank" className="text-primary underline underline-offset-4">
          profile page
        </Link>
        .
      </p>
    </section>
  );
}

const FILTERS = [0, 60, 80].map(status); // Needs work, Fair, Good

// Same groups and order as the metrics table. metrics: { key: { label, unit, value, lo, hi, score, sides } }.
// keys: { category name: [keys] }. fixes: { key: { low, high } }.
export function FixList({ metrics, categories, keys = CATEGORIES, fixes = FIXES }) {
  const [on, setOn] = useState(["Needs work", "Fair"]); // statuses to show
  const order = Object.values(keys).flat();
  const rows = order.map((key) => [key, metrics[key]]).filter(([, x]) => x.value != null && x.lo != null);
  const worst = rows.reduce((a, b) => (b[1].score < a[1].score ? b : a), rows[0])?.[0];
  const row = "border-t border-border py-4 first:border-t-0";
  const item = ([key, x]) => {
    const side = x.value < x.lo ? "low" : x.value > x.hi ? "high" : null;
    const fix = side && fixes[key]?.[side];
    const gap = side === "low" ? x.lo - x.value : x.value - x.hi;
    const head = (
      <>
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium">{x.label}</span>
          <span className="flex items-center gap-3">
            <span className="text-xl font-semibold tabular-nums">{fmt(x.value, x.unit)}</span>
            <span className="text-sm">
              <Status score={x.score} />
            </span>
            <span
              aria-hidden
              className={`w-4 text-muted-foreground transition-transform group-open:rotate-180 ${fix ? "" : "invisible"}`}
            >
              ▾
            </span>
          </span>
        </div>
        <Gauge value={x.value} lo={x.lo} hi={x.hi} noMin={x.noMin} noMax={x.noMax} />
        <div className="flex justify-between gap-3 text-xs text-muted-foreground tabular-nums">
          <span>
            Target {fmt(x.lo, x.unit)} to {fmt(x.hi, x.unit)} ·{" "}
            {side ? `${fmt(gap, x.unit)} ${side === "low" ? "below" : "above"} the target` : "In the target range"}
          </span>
          {x.sides?.left != null && x.sides?.right != null && (
            <span className="whitespace-nowrap">
              L {fmt(x.sides.left, x.unit)} · R {fmt(x.sides.right, x.unit)}
            </span>
          )}
        </div>
      </>
    );
    if (!fix)
      return (
        <div key={key} className={row}>
          {head}
        </div>
      );
    return (
      <details key={key} open={key === worst} className={`group ${row}`}>
        <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">{head}</summary>
        <div className="mt-3 rounded-lg border-l-4 bg-muted p-4 text-sm" style={{ borderColor: status(x.score).color }}>
          <p className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            How to fix {x.label}
          </p>
          <p>{fix}</p>
        </div>
      </details>
    );
  };
  const shown = rows.filter(([, x]) => on.includes(status(x.score).label));
  const groups = categories.map((c) => {
    const items = shown.filter(([key]) => keys[c.name].includes(key));
    if (!items.length) return null;
    return (
      <section key={c.name} className="mt-4">
        <h3 className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-sm font-semibold">
          {c.name}
          <span className="font-normal tabular-nums">
            <Status score={c.score} /> <span className="ml-1 text-muted-foreground">{c.score ?? "–"}/100 average</span>
          </span>
        </h3>
        <div>{items.map(item)}</div>
      </section>
    );
  });
  return (
    <>
      <div role="group" aria-label="Show status" className="flex flex-wrap gap-2 text-sm">
        {FILTERS.map(({ label, icon, color }) => {
          const active = on.includes(label);
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => setOn((o) => (o.includes(label) ? o.filter((l) => l !== label) : [...o, label]))}
              className={`rounded-full border px-3 py-1 ${active ? "border-zinc-400 bg-zinc-100 font-medium dark:border-zinc-500 dark:bg-zinc-800" : "border-border text-muted-foreground"}`}
            >
              <span aria-hidden style={{ color: active ? color : undefined }}>
                {icon}
              </span>{" "}
              {label} ({rows.filter(([, x]) => status(x.score).label === label).length})
            </button>
          );
        })}
      </div>
      {shown.length ? (
        groups
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">Nothing to show. Pick another status above.</p>
      )}
    </>
  );
}

const STEP_METRICS = [
  { key: "stepLength", label: "Length", unit: "m" },
  { key: "contactTime", label: "Contact", unit: "ms" },
  { key: "flightTime", label: "Flight", unit: "ms" },
  { key: "speed", label: "Speed", unit: "m/s" },
];
const FOOT = { left: "var(--series-1)", right: "var(--series-2)" };

function StepChart({ steps }) {
  const [metric, setMetric] = useState(STEP_METRICS[0]);
  const [picked, setPicked] = useState(0);
  const [hovered, setHovered] = useState(null);
  const shown = hovered ?? picked;
  const s = steps[shown];
  const max = Math.max(...steps.map((x) => x[metric.key] ?? 0)) || 1;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex gap-1 rounded-full bg-muted p-1 text-sm">
          {STEP_METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={m === metric}
              onClick={() => setMetric(m)}
              className={`rounded-full px-3 py-1 ${m === metric ? "bg-white font-medium shadow-sm dark:bg-zinc-700" : "text-muted-foreground"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex gap-4 text-sm">
          {Object.entries(FOOT).map(([foot, color]) => (
            <span key={foot} className="flex items-center gap-1.5 capitalize">
              <span className="size-2.5 rounded-full" style={{ background: color }} />
              {foot}
            </span>
          ))}
        </div>
      </div>

      <div
        className="flex h-44 items-end gap-0.5 border-b border-zinc-300 dark:border-zinc-700"
        onMouseLeave={() => setHovered(null)}
      >
        {steps.map((x, i) => {
          const v = x[metric.key];
          return (
            <button
              key={i}
              type="button"
              aria-label={`Step ${i + 1}, ${x.side}: ${fmt(v, metric.unit)}`}
              aria-pressed={i === picked}
              onClick={() => setPicked(i)}
              onMouseEnter={() => setHovered(i)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              {i === shown && v != null && (
                <span className="mb-1 text-xs whitespace-nowrap tabular-nums">{fmt(v, metric.unit)}</span>
              )}
              <span
                className="block w-4/5 rounded-t transition-opacity"
                style={{
                  height: v == null ? 2 : `${(v / max) * 85}%`,
                  background: v == null ? "var(--color-zinc-300)" : FOOT[x.side],
                  opacity: i === shown ? 1 : 0.45,
                }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-1 flex gap-0.5 text-center text-xs text-muted-foreground">
        {steps.map((x, i) => (
          <span key={i} className="flex-1">
            {i + 1}
          </span>
        ))}
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <p className="flex items-center gap-2 font-medium capitalize">
          <span className="size-2.5 rounded-full" style={{ background: FOOT[s.side] }} />
          Step {shown + 1} · {s.side}
        </p>
        <dl className="mt-2 grid grid-cols-4 gap-4">
          {STEP_METRICS.map((m) => (
            <div key={m.key}>
              <dt className="text-xs tracking-wide text-muted-foreground uppercase">{m.label}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums">{fmt(s[m.key], m.unit)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

const SERIES = [
  { key: "knee", label: "Knee angle", color: "var(--series-1)" },
  { key: "hip", label: "Hip angle", color: "var(--series-2)" },
];

const LEGS = { both: "Both", left: "Left", right: "Right" };

function AngleTabs({ curves }) {
  const [leg, setLeg] = useState("both");
  const { strides, points } = curves[leg];
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <div className="flex gap-1 rounded-full bg-muted p-1">
          {Object.entries(LEGS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === leg}
              onClick={() => setLeg(key)}
              className={`rounded-full px-3 py-1 ${key === leg ? "bg-white font-medium shadow-sm dark:bg-zinc-700" : "text-muted-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {strides > 0 && (
          <span className="text-muted-foreground">
            {strides === 1 ? "1 stride" : `Average of ${strides} strides`}
            {leg === "both" ? ", left and right together" : `, ${leg} leg`}
          </span>
        )}
      </div>
      <AngleChart curve={points} />
    </>
  );
}

function AngleChart({ curve }) {
  const [hover, setHover] = useState(null);
  // Target: the model athlete's stride. The stride is the same for every start type.
  const target = useMemo(() => analysePerfectStart("3-point").curves.both.points, []);
  const pts = curve.map((c, i) => ({ ...c, target: target[i] })).filter((c) => c.knee != null && c.hip != null);
  if (pts.length < 2) {
    return <p className="text-sm text-muted-foreground">Needs two contacts of the same foot. Try a longer clip.</p>;
  }
  const [W, H, L, R, T, B] = [640, 280, 44, 84, 12, 28];
  const r1 = (v) => Math.round(v * 10) / 10;
  const x = (pct) => r1(L + (pct / 100) * (W - L - R));
  const y = (v) => r1(T + (1 - v / 200) * (H - T - B));
  const last = pts.at(-1);
  // end labels: push apart if they would overlap
  const ends = SERIES.map((s) => y(last[s.key]));
  if (Math.abs(ends[0] - ends[1]) < 14) {
    const c = (ends[0] + ends[1]) / 2;
    const up = ends[0] < ends[1] ? 0 : 1;
    ends[up] = c - 7;
    ends[1 - up] = c + 7;
  }

  function onMove(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const pct = ((((e.clientX - box.left) / box.width) * W - L) / (W - L - R)) * 100;
    setHover(pts.reduce((a, b) => (Math.abs(b.pct - pct) < Math.abs(a.pct - pct) ? b : a)));
  }

  return (
    <figure>
      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="w-5 border-t-2 border-dashed border-current" />
          Target
        </span>
        <span className="text-muted-foreground">0% = foot lands, 100% = same foot lands again</span>
      </div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full text-[11px]"
          role="img"
          aria-label="Average knee and hip angle through one stride, with the target for each"
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
        >
          {[0, 50, 100, 150, 200].map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.1} />
              <text x={L - 8} y={y(v)} textAnchor="end" dominantBaseline="middle" className="fill-muted-foreground">
                {v}°
              </text>
            </g>
          ))}
          {[0, 20, 40, 60, 80, 100].map((p) => (
            <text key={p} x={x(p)} y={H - 8} textAnchor="middle" className="fill-muted-foreground">
              {p}%
            </text>
          ))}
          {hover && (
            <line x1={x(hover.pct)} x2={x(hover.pct)} y1={T} y2={H - B} stroke="currentColor" strokeOpacity={0.3} />
          )}
          {SERIES.map((s, i) => (
            <g key={s.key}>
              <path
                d={target.map((c, j) => `${j ? "L" : "M"}${x(c.pct)},${y(c[s.key])}`).join("")}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeDasharray="6 5"
                strokeOpacity={0.6}
                strokeLinejoin="round"
              />
              <path
                d={pts.map((c, j) => `${j ? "L" : "M"}${x(c.pct)},${y(c[s.key])}`).join("")}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {pts
                .filter((c) => c.pct % 10 === 0 || c === hover)
                .map((c) => (
                  <circle
                    key={c.pct}
                    cx={x(c.pct)}
                    cy={y(c[s.key])}
                    r={c === hover ? 5 : 4}
                    fill={s.color}
                    stroke="var(--card)"
                    strokeWidth={2}
                  />
                ))}
              <text x={x(last.pct) + 10} y={ends[i]} dominantBaseline="middle" className="fill-current">
                {s.label.split(" ")[0]}
              </text>
            </g>
          ))}
        </svg>
        {hover && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-sm"
            style={{ left: `${(x(hover.pct) / W) * 100}%` }}
          >
            <p className="font-medium">{hover.pct}% of stride</p>
            {SERIES.map((s) => (
              <p key={s.key} className="flex items-center gap-1.5 tabular-nums">
                <span className="size-2 rounded-full" style={{ background: s.color }} />
                {s.label}: {hover[s.key].toFixed(0)}° (target {hover.target[s.key].toFixed(0)}°)
              </p>
            ))}
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        The target is a model athlete that the app draws, not a measured sprinter. Use it as a rough guide.
      </p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-muted-foreground">Show as table</summary>
        <table className="mt-2 tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              <th className="pr-4 text-left font-normal">Stride</th>
              <th className="pr-4 text-left font-normal">Knee</th>
              <th className="pr-4 text-left font-normal">Knee target</th>
              <th className="pr-4 text-left font-normal">Hip</th>
              <th className="text-left font-normal">Hip target</th>
            </tr>
          </thead>
          <tbody>
            {pts.map((c) => (
              <tr key={c.pct}>
                <td className="pr-4">{c.pct}%</td>
                <td className="pr-4">{c.knee.toFixed(0)}°</td>
                <td className="pr-4 text-muted-foreground">{c.target.knee.toFixed(0)}°</td>
                <td className="pr-4">{c.hip.toFixed(0)}°</td>
                <td className="text-muted-foreground">{c.target.hip.toFixed(0)}°</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

// Where the training plan is made now: from the coaching of all the tests.
function PlanLink() {
  return (
    <section className={`${card} flex flex-wrap items-center justify-between gap-4`}>
      <div>
        <h2 className={section}>Training plan</h2>
        <p className="text-sm text-muted-foreground">
          Make it on the planning page. It uses the coaching of all the tests, not only this sprint.
        </p>
      </div>
      <Button asChild>
        <Link href="/planning/new">Create plan</Link>
      </Button>
    </section>
  );
}

// The Priority improvements card. coaching: from coach(), flyingCoach(), jumpCoach() or topThree(). action: shown next to the title.
export function Priorities({ coaching, profile, title = "Priority improvements", action, className = "" }) {
  const sore = soreNames(profile?.limits);
  return (
    <section className={`${card} space-y-4 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={section}>{title}</h2>
        {action}
      </div>
      <p className="max-w-prose text-muted-foreground">{coaching.summary}</p>
      {profile?.limits && (
        <p className="flex max-w-prose gap-2 text-sm">
          <TriangleAlert aria-label="Warning" className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
          <span>
            Injuries and limits: “{profile.limits}”.{" "}
            {sore.length > 0 && `The app leaves out the drills that load: ${sore.join(", ")}. `}
            Read “Stop if it hurts” on the page of a drill before you use it.
          </span>
        </p>
      )}
      {coaching.priorities.length > 0 && (
        <ol className="divide-y border-t">
          {coaching.priorities.map((p, i) => (
            <Priority key={p.title} number={i + 1} {...p} />
          ))}
        </ol>
      )}
    </section>
  );
}

// The last column of a metrics table: the numbers of the test before. No test before = no column.
const PREVIOUS_NOTE =
  "Previous: the difference is from that test to this one. Green = better, red = worse, grey = no change, or both numbers are in the target range.";
function PreviousHead({ previous }) {
  if (!previous) return null;
  const date = previous.createdAt.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  return (
    <th className="py-2 font-normal whitespace-nowrap">
      Previous
      <span className="block text-xs">
        {date}
        {previous.side && `, ${previous.side} foot`}
        {previous.boxCm && `, ${previous.boxCm} cm box`}
      </span>
    </th>
  );
}
// before: the value then. now: the metric now. The arrow says up or down, and its colour says better or worse.
const MOVED = { better: "var(--good)", worse: "var(--critical)" };
function PreviousCell({ before, now }) {
  const is = changeOf(before, now);
  const diff = diffOf(before, now);
  const Icon = !diff ? Equal : diff.startsWith("+") ? ArrowUp : ArrowDown;
  return (
    <td className="py-2 whitespace-nowrap tabular-nums">
      {fmt(before, now.unit)}
      {is && (
        <span title={is} className="ml-2 text-xs text-muted-foreground" style={{ color: MOVED[is] }}>
          <Icon role="img" aria-label={is} className="inline size-4 align-[-3px]" /> {diff}
        </span>
      )}
    </td>
  );
}

// Every number of a test against its target, in its categories, as a table. metrics: { key: { label, unit, issue,
// value, lo, hi, score, sides } } (sides: { left, right }, optional). keys: { category name: [keys] }.
// previous (optional): the test before, { createdAt, side, boxCm, metrics }.
export function MetricsTable({ title = "All metrics", metrics, categories, keys, note, previous }) {
  return (
    <section className={`${card} overflow-x-auto`}>
      <h2 className="mb-3 font-display text-2xl leading-tight font-semibold">{title}</h2>
      <table className="w-full text-left text-sm">
        <thead className="text-muted-foreground">
          <tr>
            <th className="py-2 pr-4 font-normal">Metric</th>
            <th className="py-2 pr-4 font-normal">Value</th>
            <th className="py-2 pr-4 font-normal">Target</th>
            <th className="py-2 pr-4 font-normal">Status</th>
            <th className="py-2 pr-4 font-normal">Watch for</th>
            <PreviousHead previous={previous} />
          </tr>
        </thead>
        {categories.map((c) => (
          <tbody key={c.name}>
            <tr className="border-t border-border bg-muted">
              <th scope="rowgroup" colSpan={3} className="px-2 py-2 font-semibold">
                {c.name}
              </th>
              <td colSpan={3} className="py-2 whitespace-nowrap tabular-nums">
                <Status score={c.score} />{" "}
                <span className="ml-1 text-muted-foreground">{c.score ?? "–"}/100 average</span>
              </td>
            </tr>
            {keys[c.name].map((key) => {
              const x = metrics[key];
              return (
                <tr key={key} className="border-t border-border">
                  <td className="py-2 pr-4 pl-2 font-medium">{x.label}</td>
                  <td className="py-2 pr-4 tabular-nums">
                    {fmt(x.value, x.unit)}
                    {x.sides && (
                      <span className="block text-xs whitespace-nowrap text-muted-foreground">
                        Left {fmt(x.sides.left, x.unit)} · right {fmt(x.sides.right, x.unit)}
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-4 tabular-nums text-muted-foreground">
                    {x.lo == null ? "Add a height" : `${fmt(x.lo, x.unit)} to ${fmt(x.hi, x.unit)}`}
                    {x.own && <span className="block text-xs">Your own</span>}
                  </td>
                  <td className="py-2 pr-4">
                    <Status score={x.score} />
                  </td>
                  <td className="min-w-40 py-2 pr-4 text-muted-foreground">{x.issue}</td>
                  {previous && <PreviousCell before={previous.metrics[key]?.value} now={x} />}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
      <p className="mt-3 text-xs text-muted-foreground">
        {note} {previous && PREVIOUS_NOTE}
      </p>
    </section>
  );
}
