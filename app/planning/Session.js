"use client";

import { Check, Copy, Dumbbell, Flag, Flame, Minus, Pencil, Plus, Timer, TrafficCone, Wind, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { drillPage } from "@/lib/drills";
import { addDays, fromISO, PAIN, PLACES, toISO } from "@/lib/planning";
import { deleteSession, saveSession } from "@/lib/store";
import { card, dateText, DeleteButton, Field, Place } from "../bits";

// What to do in a session, as steps from top to bottom.
export function SessionSteps({ session: s }) {
  const steps = [
    { label: "Warm-up", icon: Flame, text: s.warmup },
    { label: "Drills", icon: TrafficCone, drills: s.drills },
    { label: "Sprints", icon: Timer, text: s.sprints },
    { label: "Strength", icon: Dumbbell, drills: s.strength },
    { label: "Cool-down", icon: Wind, text: s.cooldown },
    { label: "Re-test", icon: Flag, text: s.retest },
  ].filter((step) => step.text || step.drills?.length);

  return (
    <ol className="@container text-sm">
      {steps.map(({ label, icon: Icon, text, drills }) => (
        // the line joins the icons, so the steps read from top to bottom
        <li
          key={label}
          className="relative flex gap-4 pb-6 before:absolute before:top-9 before:bottom-0 before:left-4.5 before:border-l before:border-border last:pb-0 last:before:hidden"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-primary">
            <Icon aria-hidden className="size-4.5" />
          </span>
          <div className="min-w-0 flex-1 space-y-2 pt-1.5">
            <h3 className="font-display text-lg leading-tight font-semibold">{label}</h3>
            {text && <p className="max-w-prose whitespace-pre-line">{text}</p>}
            {drills && (
              <ul className="grid gap-2 @lg:grid-cols-2 @3xl:grid-cols-3">
                {drills.map((d, i) => (
                  <li
                    key={i}
                    className="space-y-1 rounded-lg border bg-background p-3 @lg:last:odd:col-span-2 @3xl:last:odd:col-span-1"
                  >
                    <p className="font-medium">
                      <DrillName name={d.name} />
                    </p>
                    {d.dose && <p>{d.dose}</p>}
                    {d.cue && <p className="text-muted-foreground">Cue: {d.cue}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

// A link when the drill has its own page.
function DrillName({ name }) {
  const href = drillPage(name);
  if (!href) return name;
  return (
    <Link href={href} className="text-primary underline underline-offset-4">
      {name}
    </Link>
  );
}

// The same as short text, for paper.
export function SessionBody({ session: s }) {
  return (
    <div className="space-y-2 text-sm">
      <Line label="Warm-up" text={s.warmup} />
      <DrillLines drills={s.drills} />
      <Line label="Sprints" text={s.sprints} />
      <DrillLines label="Strength" drills={s.strength} />
      <Line label="Cool-down" text={s.cooldown} />
      <Line label="Re-test" text={s.retest} />
    </div>
  );
}

function DrillLines({ label, drills }) {
  if (!drills?.length) return null;
  return (
    <div>
      {label && <p className="text-muted-foreground">{label}:</p>}
      <ul className="space-y-1">
        {drills.map((d, i) => (
          <li key={i}>
            <span className="font-medium">
              <DrillName name={d.name} />
            </span>
            {d.dose && ` · ${d.dose}`}
            {d.cue && <span className="block text-muted-foreground">Cue: {d.cue}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Line({ label, text }) {
  if (!text) return null;
  return (
    <p className="whitespace-pre-line">
      <span className="text-muted-foreground">{label}: </span>
      {text}
    </p>
  );
}

// "planned", "done", or "missed": the day is over and nobody marked it as done.
const sessionState = (s) => (s.done ? "done" : s.date < toISO(new Date()) ? "missed" : "planned");
const STATE_TEXT = { planned: "Planned", done: "Done", missed: "Not marked as done" };

export function StateIcon({ session }) {
  const state = sessionState(session);
  const Icon = { done: Check, missed: Minus }[state];
  const look = {
    done: "bg-(--good) text-white",
    missed: "bg-muted-foreground text-card",
    planned: "border-2 border-primary",
  };
  return (
    <span
      role="img"
      aria-label={STATE_TEXT[state]}
      title={STATE_TEXT[state]}
      className={`mt-px grid size-3.5 shrink-0 place-items-center rounded-full ${look[state]}`}
    >
      {Icon && <Icon className="size-2.5" strokeWidth={4} />}
    </span>
  );
}

// The panel at the side. session: one from the store, or { profileId, date } for a new one, or null when it is closed.
export default function SessionSheet({ session, onClose, onChanged }) {
  return (
    <Sheet open={!!session} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl [&>button]:text-white">
        {session && <Panel key={session.id ?? "new"} session={session} onClose={onClose} onChanged={onChanged} />}
      </SheetContent>
    </Sheet>
  );
}

function Panel({ session: s, onClose, onChanged }) {
  const [editing, setEditing] = useState(!s.id);
  const [copy, setCopy] = useState(null); // a new session with the same content, before it is saved
  const [{ busy, problem }, setState] = useState({});

  // Runs a change in the store, then closes the panel. When it fails, the panel stays open with all the text.
  async function run(change) {
    setState({ busy: true });
    try {
      await change();
      onChanged();
      onClose();
    } catch (e) {
      setState({ problem: `Could not save: ${e.message}` });
    }
  }
  const state = sessionState(s);
  const save = (changes) => run(() => saveSession(s.id, changes));

  return (
    <>
      <SheetHeader className="gap-3 bg-sidebar p-5 pr-12 text-sidebar-foreground sm:p-6 sm:pr-12">
        <SheetDescription className="flex items-center gap-2 text-sidebar-foreground">
          {s.id && state !== "planned" && <StateIcon session={s} />}
          <span>
            <span className="font-medium text-sidebar-primary">{copy ? "Copy" : s.id ? STATE_TEXT[state] : "New"}</span>{" "}
            · {copy && "of "}
            {dateText(fromISO(s.date))}
          </span>
        </SheetDescription>
        <SheetTitle className="font-display text-3xl leading-[1.05] text-balance break-words text-white">
          {s.id ? s.focus : "New session"}
        </SheetTitle>
        {s.place && <Place places={[s.place]} />}
      </SheetHeader>
      <div className="space-y-6 p-5 sm:p-6">
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        {copy ? (
          <>
            <p className="text-sm text-muted-foreground">Pick the day for the copy. You can change the rest too.</p>
            <EditForm
              key="copy"
              session={copy}
              busy={busy}
              onSave={(fields) => run(() => saveSession(null, { ...fields, profileId: s.profileId, done: false }))}
              onCancel={() => setCopy(null)}
            />
          </>
        ) : editing ? (
          <EditForm
            session={s}
            busy={busy}
            onSave={(fields) => save(s.id ? fields : { ...fields, profileId: s.profileId, done: false })}
            onCancel={s.id ? () => setEditing(false) : onClose}
          />
        ) : (
          <>
            <SessionSteps session={s} />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil /> Change or move
              </Button>
              <Button variant="outline" onClick={() => setCopy(copyOf(s))}>
                <Copy /> Copy
              </Button>
              <DeleteButton
                what="session"
                title="Delete this session?"
                text="This takes the session off the calendar, with its note."
                onDelete={() => run(() => deleteSession(s.id))}
              />
            </div>
            <AfterForm session={s} busy={busy} onSave={save} />
          </>
        )}
      </div>
    </>
  );
}

// The content of a session, a week later. Not what happened in it, and not the link to the AI plan: a new plan
// replaces the sessions of the old plan, but not a copy that the coach made.
const copyOf = ({ id, done, effort, pain, painWhere, note, recordingId, plan, ...content }) => ({
  ...content,
  date: addDays(content.date, 7),
});

const choice =
  "grid h-9 cursor-pointer place-items-center rounded-md border border-input bg-background tabular-nums transition-colors select-none hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:font-semibold has-checked:text-primary-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50";

function AfterForm({ session: s, busy, onSave }) {
  const [pain, setPain] = useState(s.pain ?? null); // a key of PAIN, or null = no answer
  const hurts = pain === "little" || pain === "lot";
  function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    onSave({
      done: true,
      effort: Number(form.get("effort")) || null,
      pain,
      painWhere: hurts ? form.get("painWhere").trim() : null,
      note: form.get("note").trim(),
    });
  }
  return (
    <form onSubmit={onSubmit} className={`${card} space-y-5`}>
      <h3 className="font-display text-xl leading-tight font-semibold">After the session</h3>
      <fieldset className="text-sm">
        <legend className="mb-2 font-medium">
          How hard was it? <span className="sr-only">from 1, very easy, to 10, all-out</span>
        </legend>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <label
              key={n}
              className={choice}
            >
              <input type="radio" name="effort" value={n} defaultChecked={s.effort === n} className="sr-only" />
              {n}
            </label>
          ))}
        </div>
        <p aria-hidden className="mt-1.5 flex justify-between text-xs text-muted-foreground">
          <span>1 is very easy</span>
          <span>10 is all-out</span>
        </p>
      </fieldset>
      <fieldset className="space-y-3 text-sm">
        <legend className="mb-2 font-medium">Any pain?</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(PAIN).map(([key, name]) => (
            <label key={key} className={choice}>
              <input
                type="radio"
                name="pain"
                value={key}
                checked={pain === key}
                onChange={() => setPain(key)}
                className="sr-only"
              />
              {name}
            </label>
          ))}
        </div>
        {hurts && (
          <Field label="Where does it hurt?">
            <Input
              name="painWhere"
              required
              pattern=".*\S.*"
              maxLength={60}
              defaultValue={s.painWhere}
              placeholder="e.g. left knee"
            />
          </Field>
        )}
        {hurts && (
          <p role="status" className="text-muted-foreground">
            {pain === "lot" ? "Stop the sprints and the jumps. See a physio first. " : "Stop if it gets worse. "}
            For 2 weeks, the coaching and a new plan leave out the drills that load this place. Use a word such as knee,
            ankle, calf, shin, hamstring, groin, hip or lower back.
          </p>
        )}
      </fieldset>
      <Field label="Note">
        <Textarea
          name="note"
          maxLength={1000}
          defaultValue={s.note}
          placeholder="e.g. tired legs, last 2 sprints slower"
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={busy}>
          <Check /> {s.done ? "Save" : "Mark as done"}
        </Button>
        {s.done && (
          <Button type="button" variant="outline" disabled={busy} onClick={() => onSave({ done: false })}>
            Mark as not done
          </Button>
        )}
      </div>
    </form>
  );
}

const NO_DRILL = { name: "", dose: "", cue: "" };
const cap = (word) => word[0].toUpperCase() + word.slice(1);

// key: so that React keeps the text in the right row after one is removed
const withKeys = (drills = []) => drills.map((d, key) => ({ ...d, key }));
const withoutKeys = (rows) =>
  rows
    .filter((d) => d.name.trim())
    .map(({ name, dose, cue }) => ({ name: name.trim(), dose: dose.trim(), cue: cue.trim() }));

// The rows of the drills, or of the strength exercises, in the form. item: "drill" or "exercise".
function DrillRows({ legend, item, rows, setRows }) {
  const setRow = (key, change) => setRows((all) => all.map((d) => (d.key === key ? { ...d, ...change } : d)));
  return (
    <fieldset className="space-y-2 text-sm">
      <legend className="mb-1.5 font-medium">{legend}</legend>
      {rows.map((d, i) => (
        <div key={d.key} className="flex gap-2 rounded-lg border p-3">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            {[
              ["name", cap(item), "sm:col-span-1"],
              ["dose", "e.g. 3 × 10 m", "sm:col-span-1"],
              ["cue", "Coaching cue", "sm:col-span-2"],
            ].map(([part, hint, span]) => (
              <Input
                key={part}
                aria-label={`${cap(item)} ${i + 1}: ${part}`}
                maxLength={300}
                value={d[part]}
                onChange={(e) => setRow(d.key, { [part]: e.target.value })}
                placeholder={hint}
                className={span}
              />
            ))}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${item} ${i + 1}`}
            onClick={() => setRows((all) => all.filter((x) => x.key !== d.key))}
          >
            <X />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setRows((all) => [...all, { ...NO_DRILL, key: (all.at(-1)?.key ?? -1) + 1 }])}
      >
        <Plus /> Add {item}
      </Button>
    </fieldset>
  );
}

function EditForm({ session: s, busy, onSave, onCancel }) {
  const [drills, setDrills] = useState(() => withKeys(s.drills));
  const [strength, setStrength] = useState(() => withKeys(s.strength));

  function onSubmit(e) {
    e.preventDefault();
    const { date, ...texts } = Object.fromEntries(new FormData(e.currentTarget));
    onSave({
      date,
      ...Object.fromEntries(Object.entries(texts).map(([name, v]) => [name, v.trim()])),
      drills: withoutKeys(drills),
      strength: withoutKeys(strength),
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Day">
        <Input type="date" name="date" required defaultValue={s.date} className="w-auto" />
      </Field>
      <Field label="Place">
        <select
          name="place"
          defaultValue={s.place ?? ""}
          className="h-9 w-fit rounded-md border border-input bg-card px-3 text-sm"
        >
          <option value="">Not set</option>
          {Object.entries(PLACES).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Focus">
        <Input
          name="focus"
          required
          pattern=".*\S.*"
          maxLength={200}
          defaultValue={s.focus}
          placeholder="e.g. Push angle in the first steps"
        />
      </Field>
      <Field label="Warm-up">
        <Textarea name="warmup" maxLength={1000} defaultValue={s.warmup} />
      </Field>
      <DrillRows legend="Drills" item="drill" rows={drills} setRows={setDrills} />
      <Field label="Sprints">
        <Textarea name="sprints" maxLength={1000} defaultValue={s.sprints} placeholder="e.g. 6 × 20 m, 2 min rest" />
      </Field>
      <DrillRows legend="Strength" item="exercise" rows={strength} setRows={setStrength} />
      <Field label="Cool-down">
        <Textarea name="cooldown" maxLength={1000} defaultValue={s.cooldown} />
      </Field>
      {s.retest && (
        <Field label="Re-test">
          <Textarea name="retest" maxLength={1000} defaultValue={s.retest} />
        </Field>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save session"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
