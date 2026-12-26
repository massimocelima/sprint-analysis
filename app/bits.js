"use client";

import { ArrowDown, ArrowUp, Dumbbell, LandPlot, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "next/navigation";
import { useState } from "react";
import { fmt } from "@/lib/coachPayload";
import { PLACES } from "@/lib/planning";

// The page's own part of the address, such as the id in /acceleration/[id]. Next.js keeps a page alive, but hidden, when
// the user goes to another one. useParams() then gives the parts of that other page, and this page would lose its data.
export function useOwnParam(name) {
  const params = useParams();
  return useState(params[name])[0];
}

// Small parts that more than one page uses.
export const card = "rounded-xl border bg-card p-5 shadow-xs sm:p-6";

export const status = (s) =>
  s == null
    ? { label: "No data", icon: "–", color: "var(--color-zinc-400)" }
    : s >= 80
      ? { label: "Good", icon: "✓", color: "var(--good)" }
      : s >= 60
        ? { label: "Fair", icon: "!", color: "var(--warning)" }
        : { label: "Needs work", icon: "✕", color: "var(--critical)" };

// The metric with the lowest score: the first thing to work on. undefined when all are in the target range.
export const worst = (result) =>
  Object.values(result.metrics)
    .filter((x) => x.score != null && x.score < 100)
    .sort((a, b) => a.score - b.score)[0];

// How the score moved since the recording before. null when there is nothing to compare.
export function changeText(recording, before) {
  const [now, then] = [recording.result.overall, before?.result.overall];
  if (now == null || then == null) return null;
  if (now === then) return "same score as the one before";
  return `${Math.abs(now - then)} points ${now > then ? "up on" : "down on"} the one before`;
}

export const dateText = (d) =>
  d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const timeText = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export function Status({ score, label }) {
  const s = { ...status(score), ...(label && { label }) };
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span
        aria-hidden
        className="grid size-4 place-items-center rounded-full text-[10px] font-bold text-white"
        style={{ background: s.color }}
      >
        {s.icon}
      </span>
      {s.label}
    </span>
  );
}

// is: "better", "worse", "same" or null (nothing to compare). text (optional): how much, such as "+30 ms".
// short: only the arrow, for a phone; nothing when it is the same.
export function Change({ is, text, short }) {
  const moved = is === "better" || is === "worse";
  if (short) return moved && <Arrow up={is === "better"} label={is} className="sm:hidden" />;
  if (is == null) return <span className="text-muted-foreground">–</span>;
  if (!moved) return "Same";
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Arrow up={is === "better"} />
      {is === "better" ? "Better" : "Worse"}
      {text && <span className="hidden text-muted-foreground sm:inline">· {text}</span>}
    </span>
  );
}

// label: for a screen reader, when no word is next to the arrow
function Arrow({ up, label, className = "" }) {
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <Icon
      aria-hidden={!label}
      aria-label={label}
      className={`inline size-4 align-[-3px] ${className}`}
      style={{ color: up ? "var(--good)" : "var(--critical)" }}
    />
  );
}

// Takes a file that the user drops on it or picks. type: "image" or "video".
// For a click, put a <label htmlFor={id}> inside. While a file is above it, group-data-over/drop: styles apply.
export function DropZone({ id, type, onFile, onWrongType, className = "", children }) {
  const [over, setOver] = useState(false);

  function take(file) {
    if (!file) return;
    // some systems do not know the type: then let the browser try to open it
    if (file.type && !file.type.startsWith(`${type}/`)) onWrongType();
    else onFile(file);
  }

  return (
    <div
      data-over={over || undefined}
      onDragOver={(e) => {
        e.preventDefault(); // without this the browser opens the file itself
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files[0]);
      }}
      className={`group/drop relative ${className}`}
    >
      <input
        id={id}
        type="file"
        accept={`${type}/*`}
        onChange={(e) => {
          e.stopPropagation(); // a form around this must not take it for a change in a field
          take(e.target.files[0]);
          e.target.value = ""; // so the same file can be picked again
        }}
        className="sr-only"
      />
      {children}
    </div>
  );
}

// The photo, or the first letter of the name. className sets the size and the letter's size.
export function ProfilePhoto({ profile, className = "" }) {
  return (
    <Avatar className={`rounded-md ${className}`}>
      <AvatarImage src={profile.photoURL ?? undefined} alt="" />
      <AvatarFallback className="rounded-md bg-sidebar-primary font-display text-[length:1em] font-semibold text-sidebar-primary-foreground">
        {profile.name?.[0].toUpperCase() ?? "?"}
      </AvatarFallback>
    </Avatar>
  );
}

// photo: a profile to show next to the title.
export function PageHeader({ title, text, photo, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="flex items-center gap-4">
        {photo && <ProfilePhoto profile={photo} className="size-16 text-3xl sm:size-18" />}
        <div className="min-w-0 space-y-1">
          <h1 className="font-display text-4xl leading-none font-semibold sm:text-5xl">{title}</h1>
          {text && <p className="max-w-2xl text-muted-foreground">{text}</p>}
        </div>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

// A bin button that asks first. what: "recording" or "profile". blocked: the reason why it is not possible now.
// more: [label, onClick] for a second way to delete, such as a whole series.
export function DeleteButton({ what, title, text, blocked, onDelete, more }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="icon" aria-label={`Delete ${what}`} title={`Delete ${what}`}>
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{blocked ? `You cannot delete this ${what} yet` : title}</AlertDialogTitle>
          <AlertDialogDescription>{blocked ?? `${text} You cannot undo it.`}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{blocked ? "OK" : "Keep it"}</AlertDialogCancel>
          {!blocked && (
            <AlertDialogAction variant="destructive" onClick={onDelete}>
              Delete {what}
            </AlertDialogAction>
          )}
          {!blocked && more && (
            <AlertDialogAction variant="destructive" onClick={more[1]}>
              {more[0]}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Technique score out of 100. The arc and the word below it show the status.
export function ScoreRing({ score }) {
  const r = 52;
  const around = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-36">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
          <circle cx={60} cy={60} r={r} fill="none" stroke="var(--muted)" strokeWidth={9} />
          {score > 0 && (
            <circle
              cx={60}
              cy={60}
              r={r}
              fill="none"
              stroke={status(score).color}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={`${(score / 100) * around} ${around}`}
            />
          )}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-5xl leading-none font-semibold">{score ?? "–"}</span>
          <span className="text-xs text-muted-foreground">out of 100</span>
        </p>
      </div>
      <p className="text-sm font-medium">
        <span className="sr-only">Technique score: </span>
        <Status score={score} />
      </p>
    </div>
  );
}

// A half ring from the bottom to the top, on the left or the right, with a small gap at each end. 90° is the bottom.
const at = (deg) => `${60 + 52 * Math.cos((deg * Math.PI) / 180)} ${60 + 52 * Math.sin((deg * Math.PI) / 180)}`;
const HALF = { left: `M ${at(98)} A 52 52 0 0 1 ${at(262)}`, right: `M ${at(82)} A 52 52 0 0 0 ${at(-82)}` };

// Like ScoreRing, for the left and the right foot: each half of the ring fills from the bottom up.
export function SplitRing({ left, right }) {
  const sides = [
    ["left", left],
    ["right", right],
  ];
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-36">
        <svg viewBox="0 0 120 120" className="size-full" aria-hidden>
          {sides.map(([side, score]) => (
            <g key={side} fill="none" strokeWidth={9} strokeLinecap="round">
              <path d={HALF[side]} stroke="var(--muted)" />
              {score > 0 && (
                <path d={HALF[side]} pathLength={100} stroke={status(score).color} strokeDasharray={`${score} 100`} />
              )}
            </g>
          ))}
        </svg>
        <p className="absolute inset-0 grid grid-cols-2 content-center px-6">
          {sides.map(([side, score]) => (
            <span key={side} className="flex flex-col items-center">
              <span className="font-display text-4xl leading-none font-semibold">{score ?? "–"}</span>
              <span className="text-xs text-muted-foreground">{side}</span>
            </span>
          ))}
        </p>
      </div>
      <p className="flex flex-col items-center gap-1 text-sm font-medium">
        {sides.map(([side, score]) => (
          <span key={side} className="flex items-center gap-1.5">
            <span className="font-normal text-muted-foreground capitalize">{side}</span>
            <Status score={score} />
          </span>
        ))}
      </p>
    </div>
  );
}

// The four headline numbers of a sprint start.
export function Headlines({ metrics: m }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
      {[
        ["Ground contact", m.contactTime],
        ["Step frequency", m.stepFreq],
        ["Step length", m.stepLength],
        ["Torso lean", m.torso],
      ].map(([label, x]) => (
        <div key={label}>
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 font-display text-3xl leading-tight font-semibold">{fmt(x.value, x.unit)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CategoryBars({ categories }) {
  return (
    <ul className="space-y-3">
      {categories.map((c) => (
        <li key={c.name}>
          <div className="flex justify-between gap-3 text-sm">
            <span>{c.name}</span>
            <span className="flex gap-3 tabular-nums">
              <Status score={c.score} />
              <span className="w-7 text-right font-medium">{c.score ?? "–"}</span>
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-muted">
            <div
              className="h-full rounded-full"
              style={{ width: `${c.score ?? 0}%`, background: status(c.score).color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Loading() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  );
}

export function Problem({ children }) {
  return (
    <p role="alert" className={`${card} text-sm`}>
      <span className="font-medium">That did not work.</span> {children} Check your internet connection, then reload the
      page.
    </p>
  );
}

// A label above an input.
export function Field({ label, children }) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="block font-medium">{label}</span>
      {children}
    </label>
  );
}

// Native radios or checkboxes that look like buttons.
export function Pills({ legend, type, name, options, chosen }) {
  return (
    <fieldset className="text-sm">
      <legend className="mb-2 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o}
            className="cursor-pointer rounded-full border border-input bg-card px-4 py-1.5 transition-colors select-none hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
          >
            <input type={type} name={name} value={o} defaultChecked={chosen.includes(o)} className="sr-only" />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Where a drill or a session is: on the field, in the gym, or both. places: ["field"], ["gym"] or ["field", "gym"].
const PLACE_ICONS = { field: LandPlot, gym: Dumbbell };
export function Place({ places, className = "" }) {
  return (
    <span
      className={`flex w-fit items-center gap-1.5 rounded-full border border-current/40 px-2.5 py-0.5 text-xs font-medium ${className}`}
    >
      {places.map((p) => {
        const Icon = PLACE_ICONS[p];
        return <Icon key={p} aria-hidden className="size-3.5 shrink-0" />;
      })}
      {places.length > 1 ? "Field or gym" : PLACES[places[0]]}
    </span>
  );
}

// Numbers in cards, one card a group. groups: [[title, text or null, [[label, value, about, extra], ...]], ...].
// extra (optional): more under the number, as a target.
export function NumberGroups({ groups }) {
  return groups.map(([title, text, items]) => (
    <section key={title} className={`${card} space-y-4`}>
      <div>
        <h2 className="font-display text-2xl leading-tight font-semibold">{title}</h2>
        {text && <p className="text-sm text-muted-foreground">{text}</p>}
      </div>
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([label, value, about, extra]) => (
          <div key={label} className="space-y-1">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{value}</dd>
            {extra && <dd className="text-sm">{extra}</dd>}
            <dd className="text-sm text-muted-foreground">{about}</dd>
          </div>
        ))}
      </dl>
    </section>
  ));
}

// The overall score of a test in a history table, as in the sprint history.
export function ScoreCell({ score }) {
  return (
    <span className="flex items-center gap-3">
      <span className="w-7 font-display text-2xl font-semibold">{score ?? "–"}</span>
      <Status score={score} />
    </span>
  );
}
