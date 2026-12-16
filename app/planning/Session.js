"use client";

import { Check, Dumbbell, Flag, Flame, Minus, Pencil, Plus, Timer, Wind, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { fromISO, toISO } from "@/lib/planning";
import { deleteSession, saveSession } from "@/lib/store";
import { card, dateText, DeleteButton, Field } from "../bits";

// What to do in a session, as steps from top to bottom.
export function SessionSteps({ session: s }) {
  const steps = [
    { label: "Warm-up", icon: Flame, text: s.warmup },
    { label: "Drills", icon: Dumbbell, drills: s.drills },
    { label: "Sprints", icon: Timer, text: s.sprints },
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
              <ul className="grid gap-2 @lg:grid-cols-2">
                {drills.map((d, i) => (
                  <li key={i} className="space-y-1 rounded-lg border bg-background p-3 @lg:last:odd:col-span-2">
                    <p className="font-medium">{d.name}</p>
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

// The same as short text: for paper and for the AI plan on a sprint's page.
export function SessionBody({ session: s }) {
  return (
    <div className="space-y-2 text-sm">
      <Line label="Warm-up" text={s.warmup} />
      {s.drills?.length > 0 && (
        <ul className="space-y-1">
          {s.drills.map((d, i) => (
            <li key={i}>
              <span className="font-medium">{d.name}</span>
              {d.dose && ` · ${d.dose}`}
              {d.cue && <span className="block text-muted-foreground">Cue: {d.cue}</span>}
            </li>
          ))}
        </ul>
      )}
      <Line label="Sprints" text={s.sprints} />
      <Line label="Cool-down" text={s.cooldown} />
      <Line label="Re-test" text={s.retest} />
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
            <span className="font-medium text-sidebar-primary">{s.id ? STATE_TEXT[state] : "New"}</span> ·{" "}
            {dateText(fromISO(s.date))}
          </span>
        </SheetDescription>
        <SheetTitle className="font-display text-3xl leading-[1.05] text-balance break-words text-white">
          {s.id ? s.focus : "New session"}
        </SheetTitle>
      </SheetHeader>
      <div className="space-y-6 p-5 sm:p-6">
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        {editing ? (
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

function AfterForm({ session: s, busy, onSave }) {
  function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    onSave({ done: true, effort: Number(form.get("effort")) || null, note: form.get("note").trim() });
  }
  return (
    <form onSubmit={onSubmit} className={`${card} space-y-5`}>
      <h3 className="font-display text-xl leading-tight font-semibold">After the session</h3>
      <fieldset className="text-sm">
        <legend className="mb-2 font-medium">
          Effort <span className="sr-only">from 1, very easy, to 10, all-out</span>
        </legend>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <label
              key={n}
              className="grid h-9 cursor-pointer place-items-center rounded-md border border-input bg-background tabular-nums transition-colors select-none hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:font-semibold has-checked:text-primary-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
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

function EditForm({ session: s, busy, onSave, onCancel }) {
  // key: so that React keeps the text in the right row after one is removed
  const [drills, setDrills] = useState(() => (s.drills ?? []).map((d, key) => ({ ...d, key })));
  const setDrill = (key, change) => setDrills((all) => all.map((d) => (d.key === key ? { ...d, ...change } : d)));

  function onSubmit(e) {
    e.preventDefault();
    const { date, ...texts } = Object.fromEntries(new FormData(e.currentTarget));
    onSave({
      date,
      ...Object.fromEntries(Object.entries(texts).map(([name, v]) => [name, v.trim()])),
      drills: drills
        .filter((d) => d.name.trim())
        .map(({ name, dose, cue }) => ({ name: name.trim(), dose: dose.trim(), cue: cue.trim() })),
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Day">
        <Input type="date" name="date" required defaultValue={s.date} className="w-auto" />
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
      <fieldset className="space-y-2 text-sm">
        <legend className="mb-1.5 font-medium">Drills</legend>
        {drills.map((d, i) => (
          <div key={d.key} className="flex gap-2 rounded-lg border p-3">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              {[
                ["name", "Drill", "sm:col-span-1"],
                ["dose", "e.g. 3 × 10 m", "sm:col-span-1"],
                ["cue", "Coaching cue", "sm:col-span-2"],
              ].map(([part, hint, span]) => (
                <Input
                  key={part}
                  aria-label={`Drill ${i + 1}: ${part}`}
                  maxLength={300}
                  value={d[part]}
                  onChange={(e) => setDrill(d.key, { [part]: e.target.value })}
                  placeholder={hint}
                  className={span}
                />
              ))}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove drill ${i + 1}`}
              onClick={() => setDrills((all) => all.filter((x) => x.key !== d.key))}
            >
              <X />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setDrills((all) => [...all, { ...NO_DRILL, key: (all.at(-1)?.key ?? -1) + 1 }])}
        >
          <Plus /> Add drill
        </Button>
      </fieldset>
      <Field label="Sprints">
        <Textarea name="sprints" maxLength={1000} defaultValue={s.sprints} placeholder="e.g. 6 × 20 m, 2 min rest" />
      </Field>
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
