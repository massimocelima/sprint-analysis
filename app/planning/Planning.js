"use client";

import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, Plus, Printer, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addDays, addMonths, fromISO, monthDays, PLACES, toISO, twoWeeks, WEEKDAYS } from "@/lib/planning";
import { listEvents, listSessions, saveEvent, saveSession, useLoad } from "@/lib/store";
import { card, dateText, Loading, PageHeader, Place, Problem } from "../bits";
import { useProfiles } from "../CurrentProfile";
import EventSheet, { eventLook } from "./Event";
import SessionSheet, { SessionBody, StateIcon } from "./Session";

export default function Planning() {
  const { profile } = useProfiles();
  const { data: sessions, error, reload } = useLoad(listSessions, profile.id);
  const { data: events, error: eventError, reload: reloadEvents } = useLoad(listEvents, profile.id);
  const today = toISO(new Date());
  const [day, setDay] = useState(today); // the calendar shows the weeks or the month around this day
  const [open, setOpen] = useState(null); // the session in the side panel
  const [openEvent, setOpenEvent] = useState(null); // or the event
  const [problem, setProblem] = useState(null);
  const todo = sessions?.filter((s) => !s.done && s.date >= today) ?? [];

  const add = (date) => setOpen({ profileId: profile.id, date });
  // kind: "session" or "event", as the drag carries it
  const move = (kind, id, date) =>
    (kind === "event" ? saveEvent : saveSession)(id, { date }).then(
      () => (setProblem(null), kind === "event" ? reloadEvents() : reload()),
      (e) => setProblem(`Could not move the ${kind}: ${e.message}`),
    );

  if (error || eventError) return <Problem>{error ?? eventError}</Problem>;
  return (
    <>
      <div className="print:hidden">
        <PageHeader photo={profile} title="Planning" text={`The training sessions of ${profile.name}.`}>
          <Button variant="outline" disabled={!todo.length} onClick={() => window.print()}>
            <Printer /> Print what is next
          </Button>
          <Button variant="outline" onClick={() => setOpenEvent({ profileId: profile.id, date: today })}>
            <CalendarPlus /> Add event
          </Button>
          <Button variant="outline" onClick={() => add(today)}>
            <Plus /> Add session
          </Button>
          <Button asChild>
            <Link href="/planning/new">
              <Sparkles /> Create plan
            </Link>
          </Button>
        </PageHeader>
        {!(sessions && events) && <Loading />}
        {sessions && events && (
          <div className="space-y-5">
            {problem && <Problem>{problem}</Problem>}
            <Calendar
              day={day}
              today={today}
              sessions={sessions}
              events={events}
              onDay={setDay}
              onOpen={setOpen}
              onOpenEvent={setOpenEvent}
              onAdd={add}
              onMove={move}
            />
          </div>
        )}
      </div>
      <PrintOut name={profile.name} sessions={todo} />
      <SessionSheet session={open} onClose={() => setOpen(null)} onChanged={reload} />
      <EventSheet event={openEvent} onClose={() => setOpenEvent(null)} onChanged={reloadEvents} />
    </>
  );
}

const shortDate = (iso, year) =>
  fromISO(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", ...(year && { year: "numeric" }) });

function Calendar({ day: around, today, sessions, events, onDay, onOpen, onOpenEvent, onAdd, onMove }) {
  const [view, setView] = useState("weeks"); // or "month"
  const weeks = view === "weeks";
  const month = around.slice(0, 7);
  const days = weeks ? twoWeeks(around) : monthDays(month);
  const inside = (date) => weeks || date.startsWith(month); // a month also shows some days of the months next to it
  const go = (n) => onDay(weeks ? addDays(around, 14 * n) : `${addMonths(month, n)}-01`);
  const showing = (s) => s.date >= days[0] && s.date <= days.at(-1);
  const shown = sessions.filter(showing);
  const shownEvents = events.filter(showing);
  return (
    <section className={`${card} space-y-4`} aria-labelledby="month">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="month" aria-live="polite" className="font-display text-2xl leading-tight font-semibold">
            {weeks
              ? `${shortDate(days[0])} – ${shortDate(days.at(-1), true)}`
              : fromISO(`${month}-01`).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </h2>
          <p className="text-sm text-muted-foreground">{summary(shown.filter((s) => inside(s.date)))}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div role="group" aria-label="View" className="flex rounded-md bg-muted p-0.5">
            {[
              ["weeks", "2 weeks"],
              ["month", "Month"],
            ].map(([name, label]) => (
              <button
                key={name}
                type="button"
                aria-pressed={view === name}
                onClick={() => setView(name)}
                className="rounded px-3 py-1 text-sm text-muted-foreground aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-xs"
              >
                {label}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => onDay(today)}>
            Today
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={weeks ? "2 weeks before" : "Month before"}
            onClick={() => go(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={weeks ? "Next 2 weeks" : "Next month"}
            onClick={() => go(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      {/* wide screens: a grid of days. Drag a session to move it; the panel can do that too. */}
      <div className="hidden overflow-hidden rounded-lg border md:block">
        <div aria-hidden className="grid grid-cols-7 border-b bg-muted text-xs text-muted-foreground">
          {WEEKDAYS.map((d) => (
            <span key={d} className="px-2 py-1.5">
              {d}
            </span>
          ))}
        </div>
        <ul className="-mr-px -mb-px grid grid-cols-7">
          {days.map((day) => (
            <li
              key={day}
              onDragOver={(e) =>
                ["session", "event"].some((k) => e.dataTransfer.types.includes(k)) && e.preventDefault()
              }
              onDrop={(e) => {
                for (const kind of ["session", "event"]) {
                  const id = e.dataTransfer.getData(kind);
                  if (id) onMove(kind, id, day);
                }
              }}
              className={`group min-w-0 space-y-1 border-r border-b p-1.5 ${weeks ? "min-h-52" : "min-h-26"} ${inside(day) ? "" : "bg-muted/50"}`}
            >
              <div className="flex h-6 items-center justify-between">
                <time
                  dateTime={day}
                  aria-label={dateText(fromISO(day))}
                  aria-current={day === today ? "date" : undefined}
                  className={`grid h-6 min-w-6 place-items-center rounded-full px-1 text-xs tabular-nums ${day === today ? "bg-primary font-semibold text-primary-foreground" : inside(day) ? "" : "text-muted-foreground"}`}
                >
                  {weeks && (day === days[0] || day.endsWith("-01")) ? shortDate(day) : Number(day.slice(8))}
                </time>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Add a session on ${dateText(fromISO(day))}`}
                  onClick={() => onAdd(day)}
                  className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Plus />
                </Button>
              </div>
              {shownEvents
                .filter((ev) => ev.date === day)
                .map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("event", ev.id)}
                    onClick={() => onOpenEvent(ev)}
                    className={`flex w-full items-start gap-1.5 rounded-md border p-1.5 text-left text-xs leading-snug font-medium ${eventLook}`}
                  >
                    <CalendarDays aria-label="Event" className="mt-px size-3.5 shrink-0" />
                    <span className={`min-w-0 break-words ${weeks ? "" : "line-clamp-3"}`}>{ev.title}</span>
                  </button>
                ))}
              {shown
                .filter((s) => s.date === day)
                .map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("session", s.id)}
                    onClick={() => onOpen(s)}
                    className="flex w-full items-start gap-1.5 rounded-md border bg-background p-1.5 text-left text-xs leading-snug transition-colors hover:border-primary/50"
                  >
                    <StateIcon session={s} />
                    <span className="min-w-0 break-words">
                      <span className={weeks ? "font-medium" : "line-clamp-3"}>{s.focus}</span>
                      {weeks && s.place && <Place places={[s.place]} className="mt-1" />}
                      {weeks && (s.sprints || s.place === "gym") && (
                        <span className="mt-1 line-clamp-4 text-muted-foreground">
                          {s.sprints || s.strength?.map((d) => d.name).join(", ")}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
            </li>
          ))}
        </ul>
      </div>

      {/* phones: only the days with a session or an event */}
      <ul className="space-y-2 md:hidden">
        {[...shownEvents.map((ev) => ({ ...ev, event: true })), ...shown]
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => (s.event ? onOpenEvent : onOpen)(s)}
                className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm ${s.event ? eventLook : "bg-background"}`}
              >
                {s.event ? (
                  <CalendarDays aria-label="Event" className="mt-px size-3.5 shrink-0" />
                ) : (
                  <StateIcon session={s} />
                )}
                <span className="min-w-0">
                  <span className="block text-muted-foreground">
                    {dateText(fromISO(s.date))}
                    {s.date === today && " · Today"}
                    {s.place && ` · ${PLACES[s.place]}`}
                  </span>
                  <span className="font-medium">{s.event ? s.title : s.focus}</span>
                </span>
              </button>
            </li>
          ))}
      </ul>
    </section>
  );
}

function summary(sessions) {
  if (!sessions.length) return "No sessions here yet.";
  const done = sessions.filter((s) => s.done);
  const efforts = done.filter((s) => s.effort).map((s) => s.effort);
  const average = efforts.length && efforts.reduce((a, b) => a + b) / efforts.length;
  return `${done.length} of ${sessions.length} done${average ? ` · average effort ${average.toFixed(1)} out of 10` : ""}`;
}

// Only on paper: the sessions still to do, for the athlete.
function PrintOut({ name, sessions }) {
  return (
    <div className="hidden space-y-5 print:block">
      <h1 className="font-display text-3xl font-semibold">Training plan of {name}</h1>
      {sessions.map((s) => (
        <section key={s.id} className="break-inside-avoid space-y-2 border-t pt-4">
          <h2 className="font-semibold">
            {dateText(fromISO(s.date))} · {s.place && `${PLACES[s.place]} · `}
            {s.focus}
          </h2>
          <SessionBody session={s} />
        </section>
      ))}
      <p className="border-t pt-4 text-sm">Stop if something hurts, and tell your coach.</p>
    </div>
  );
}
