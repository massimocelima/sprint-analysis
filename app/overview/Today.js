"use client";

import { ArrowRight, CalendarDays, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { addDays, fromISO, PAIN, toISO } from "@/lib/planning";
import { listEvents, useLoad } from "@/lib/store";
import { card, dateText, Place } from "../bits";
import EventSheet, { eventLook } from "../planning/Event";
import SessionSheet, { SessionSteps } from "../planning/Session";

// sessions: from the store, and reload() gets them again. The training of today. On a day without a session: the next one. Then the events of the next 7 days.
export default function Today({ profile, sessions, reload }) {
  const { data: events, reload: reloadEvents } = useLoad(listEvents, profile.id);
  const [open, setOpen] = useState(null);
  const [openEvent, setOpenEvent] = useState(null);

  const today = toISO(new Date());
  const now = sessions.filter((s) => s.date === today);
  const week = events?.filter((e) => e.date >= today && e.date < addDays(today, 7)) ?? [];
  return (
    <>
      {now.map((s) => (
        <Session key={s.id} session={s} onOpen={() => setOpen(s)} />
      ))}
      {!now.length && <NoSession next={sessions.find((s) => s.date > today && !s.done)} />}
      {week.length > 0 && <Events events={week} today={today} onOpen={setOpenEvent} />}
      <SessionSheet session={open} onClose={() => setOpen(null)} onChanged={reload} />
      <EventSheet event={openEvent} onClose={() => setOpenEvent(null)} onChanged={reloadEvents} />
    </>
  );
}

function Events({ events, today, onOpen }) {
  return (
    <section className={`${card} space-y-3`} aria-labelledby="events">
      <h2 id="events" className="font-display text-2xl leading-tight font-semibold">
        Events this week
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {events.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => onOpen(e)}
              className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm ${eventLook}`}
            >
              <CalendarDays aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span className="min-w-0">
                <span className="block text-muted-foreground">
                  {e.date === today ? "Today" : dateText(fromISO(e.date))}
                </span>
                <span className="font-medium break-words">{e.title}</span>
                {e.description && (
                  <span className="mt-1 line-clamp-2 block break-words whitespace-pre-line">{e.description}</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NoSession({ next }) {
  return (
    <section className={`${card} flex flex-wrap items-center gap-4`} aria-labelledby="today">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-muted text-primary">
        <CalendarDays aria-hidden className="size-5" />
      </span>
      <div className="min-w-0 flex-1 basis-60">
        <h2 id="today" className="font-display text-2xl leading-tight font-semibold">
          No session today
        </h2>
        <p className="text-sm text-muted-foreground">
          {next ? `Next: ${dateText(fromISO(next.date))}, ${next.focus}` : "Nothing is planned yet."}
        </p>
      </div>
      <Button asChild variant="outline" size="sm">
        <Link href="/planning">
          Planning <ArrowRight />
        </Link>
      </Button>
    </section>
  );
}

function Session({ session: s, onOpen }) {
  return (
    <section
      aria-labelledby={`today-${s.id}`}
      className="grid overflow-hidden rounded-xl border bg-card shadow-xs lg:grid-cols-[19rem_1fr]"
    >
      <div className="flex flex-col gap-6 bg-sidebar p-5 text-sm text-sidebar-foreground sm:p-6">
        <div className="space-y-3">
          <p>
            <span className="font-medium text-sidebar-primary">Today</span> · {dateText(fromISO(s.date))}
          </p>
          <h2
            id={`today-${s.id}`}
            className="font-display text-3xl leading-[1.05] font-semibold text-balance break-words text-white"
          >
            {s.focus}
          </h2>
          {s.place && <Place places={[s.place]} />}
        </div>
        {s.done && (
          <div className="space-y-2">
            <p className="flex items-center gap-2 font-medium text-white">
              <span className="grid size-5 place-items-center rounded-full bg-(--good)">
                <Check aria-hidden className="size-3" strokeWidth={4} />
              </span>
              Done{s.effort ? ` · effort ${s.effort} out of 10` : ""}
            </p>
            {s.painWhere && (
              <p className="break-words">
                Pain: {PAIN[s.pain].toLowerCase()}, {s.painWhere}
              </p>
            )}
            {s.note && <p className="break-words whitespace-pre-line">{s.note}</p>}
          </div>
        )}
        <div className="mt-auto flex flex-wrap gap-2">
          <Button
            onClick={onOpen}
            className={
              s.done
                ? "bg-sidebar-accent text-white hover:bg-sidebar-accent/70"
                : "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
            }
          >
            {s.done ? "Open session" : "Mark as done"}
          </Button>
          <Button
            asChild
            variant="ghost"
            className="hover:bg-sidebar-accent hover:text-white dark:hover:bg-sidebar-accent"
          >
            <Link href="/planning">
              Planning <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <SessionSteps session={s} />
      </div>
    </section>
  );
}
