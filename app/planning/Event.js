"use client";

import { CalendarDays, Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { fromISO, weekly } from "@/lib/planning";
import { addEvents, deleteEvent, deleteSeries, saveEvent } from "@/lib/store";
import { dateText, DeleteButton, Field } from "../bits";

// An event on the calendar, such as team training: a title and a description, in its own colour. Not a session:
// it has no drills, and nobody marks it as done.
export const eventLook = "border-(--warning)/60 bg-(--warning)/15";

// The panel at the side. event: one from the store, or { profileId, date } for a new one, or null when it is closed.
export default function EventSheet({ event, onClose, onChanged }) {
  return (
    <Sheet open={!!event} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl [&>button]:text-white">
        {event && <Panel key={event.id ?? "new"} event={event} onClose={onClose} onChanged={onChanged} />}
      </SheetContent>
    </Sheet>
  );
}

function Panel({ event: e, onClose, onChanged }) {
  const [editing, setEditing] = useState(!e.id);
  const [{ busy, problem }, setState] = useState({});

  // Runs a change in the store, then closes the panel. When it fails, the panel stays open with all the text.
  async function run(change) {
    setState({ busy: true });
    try {
      await change();
      onChanged();
      onClose();
    } catch (err) {
      setState({ problem: `Could not save: ${err.message}` });
    }
  }

  function onSubmit(ev) {
    ev.preventDefault();
    const { until, ...fields } = Object.fromEntries(
      [...new FormData(ev.currentTarget)].map(([name, v]) => [name, v.trim()]),
    );
    if (e.id) return run(() => saveEvent(e.id, fields));
    const one = { ...fields, profileId: e.profileId };
    if (!until) return run(() => saveEvent(null, one));
    const series = crypto.randomUUID(); // the events of a series share it, so they can be deleted together
    return run(() => addEvents(weekly(fields.date, until).map((date) => ({ ...one, date, series }))));
  }

  return (
    <>
      <SheetHeader className="gap-3 bg-sidebar p-5 pr-12 text-sidebar-foreground sm:p-6 sm:pr-12">
        <SheetDescription className="flex items-center gap-2 text-sidebar-foreground">
          <CalendarDays aria-hidden className="size-4 text-(--warning)" />
          <span>
            <span className="font-medium text-(--warning)">{e.id ? "Event" : "New event"}</span> ·{" "}
            {dateText(fromISO(e.date))}
            {e.series && " · each week"}
          </span>
        </SheetDescription>
        <SheetTitle className="font-display text-3xl leading-[1.05] text-balance break-words text-white">
          {e.id ? e.title : "New event"}
        </SheetTitle>
      </SheetHeader>
      <div className="space-y-6 p-5 sm:p-6">
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        {editing ? (
          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Day">
              <Input type="date" name="date" required defaultValue={e.date} className="w-auto" />
            </Field>
            {!e.id && (
              <Field label="Repeat each week until (leave empty for one day)">
                <Input type="date" name="until" className="w-auto" />
              </Field>
            )}
            <Field label="Title">
              <Input
                name="title"
                required
                pattern=".*\S.*"
                maxLength={200}
                defaultValue={e.title}
                placeholder="e.g. Team training"
              />
            </Field>
            <Field label="Description">
              <Textarea
                name="description"
                maxLength={1000}
                defaultValue={e.description}
                placeholder="e.g. 6–7.30 pm at the club"
              />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save event"}
              </Button>
              <Button type="button" variant="outline" onClick={e.id ? () => setEditing(false) : onClose}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <>
            {e.description && <p className="max-w-prose text-sm whitespace-pre-line">{e.description}</p>}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil /> Change or move
              </Button>
              <DeleteButton
                what="event"
                title="Delete this event?"
                text={`This takes the event off the calendar.${e.series ? " It repeats each week: you can also delete this one and all the later ones." : ""}`}
                onDelete={() => run(() => deleteEvent(e.id))}
                more={e.series && ["Delete this and later ones", () => run(() => deleteSeries(e.series, e.date))]}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}
