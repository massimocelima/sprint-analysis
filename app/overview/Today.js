"use client";

import { ArrowRight, CalendarDays, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fromISO, toISO } from "@/lib/planning";
import { listSessions, useLoad } from "@/lib/store";
import { card, dateText, Problem } from "../bits";
import SessionSheet, { SessionSteps } from "../planning/Session";

// The training of today. On a day without a session: the next one.
export default function Today({ profile }) {
  const { data: sessions, error, reload } = useLoad(listSessions, profile.id);
  const [open, setOpen] = useState(null);
  if (error) return <Problem>{error}</Problem>;
  if (!sessions) return null;

  const today = toISO(new Date());
  const now = sessions.filter((s) => s.date === today);
  return (
    <>
      {now.map((s) => (
        <Session key={s.id} session={s} onOpen={() => setOpen(s)} />
      ))}
      {!now.length && <NoSession next={sessions.find((s) => s.date > today && !s.done)} />}
      <SessionSheet session={open} onClose={() => setOpen(null)} onChanged={reload} />
    </>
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
        </div>
        {s.done && (
          <div className="space-y-2">
            <p className="flex items-center gap-2 font-medium text-white">
              <span className="grid size-5 place-items-center rounded-full bg-(--good)">
                <Check aria-hidden className="size-3" strokeWidth={4} />
              </span>
              Done{s.effort ? ` · effort ${s.effort} out of 10` : ""}
            </p>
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
