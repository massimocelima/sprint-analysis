"use client";

import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { daysNeeded, nextMonday, planSessions, spreadDays, toISO, WEEKDAYS } from "@/lib/planning";
import { listSessions, putPlanOnCalendar, useLoad } from "@/lib/store";
import { Field, Pills } from "../bits";

// Puts the AI plan of a recording on the calendar. planned: it is there already. onAdded gets the first day.
export default function AddPlan({ profile, recordingId, plan, planned, onAdded }) {
  const today = toISO(new Date());
  const [start, setStart] = useState(nextMonday(today));
  const [{ busy, problem }, setState] = useState({});
  const { data: sessions } = useLoad(listSessions, profile.id);
  const needed = daysNeeded(plan);
  // sessions of an older plan that are still to do: two plans at the same time are too much
  const old = sessions?.filter((s) => s.recordingId && !s.done && s.date >= start) ?? [];

  if (planned) {
    return (
      <p className="text-sm">
        This plan is on the calendar.{" "}
        <Link href="/planning" className="font-medium underline underline-offset-4">
          Open planning
        </Link>
      </p>
    );
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const days = form.getAll("days");
    if (days.length !== needed) {
      setState({ problem: `This plan has ${needed} sessions a week. Pick ${needed} training days.` });
      return;
    }
    setState({ busy: true });
    try {
      const added = planSessions(plan, start, days).map((s) => ({
        ...s,
        profileId: profile.id,
        recordingId,
        done: false,
      }));
      await putPlanOnCalendar(recordingId, added, form.get("replace") ? old.map((s) => s.id) : []);
      onAdded(added[0].date);
    } catch (e) {
      setState({ problem: `Could not save: ${e.message}` });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Field label="Start from">
          <Input
            type="date"
            required
            min={today}
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-auto"
          />
        </Field>
        <Pills
          legend={`Training days: pick ${needed}`}
          type="checkbox"
          name="days"
          options={WEEKDAYS}
          chosen={profile.trainingDays?.length ? profile.trainingDays : spreadDays(needed)}
        />
      </div>
      {old.length > 0 && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="replace" defaultChecked className="size-4 accent-primary" />
          Delete {old.length === 1 ? "the 1 session" : `the ${old.length} sessions`} of the older plan from that day on
        </label>
      )}
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <Button type="submit" disabled={busy || !sessions}>
        <CalendarPlus /> {busy ? "Adding…" : "Put on the calendar"}
      </Button>
    </form>
  );
}
