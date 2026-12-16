"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { askAI } from "@/lib/firebase";
import { equipmentText, LEVELS } from "@/lib/profile";

const field = "h-9 w-full rounded-md border border-input bg-card px-3";

// saved: the plan from before, if there is one. onPlan gets each new plan.
export default function Plan({ profile = {}, payload, coaching, saved, onPlan }) {
  const [plan, setPlan] = useState({ data: saved });

  async function onSubmit(e) {
    e.preventDefault();
    const athlete = Object.fromEntries(new FormData(e.currentTarget));
    setPlan({ loading: true });
    const next = await askAI("/api/plan", { analysis: payload, coaching, athlete });
    setPlan(next);
    if (next.data) onPlan(next.data);
  }

  const p = plan.data;
  return (
    <div className="space-y-5">
      {/* the key fills the form in again for another profile */}
      <form key={profile.id} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Training days per week</span>
          <select name="sessionsPerWeek" defaultValue={profile.sessionsPerWeek ?? 3} className={field}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Level</span>
          <select name="level" defaultValue={profile.level ?? "Club"} className={field}>
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Equipment</span>
          <input
            name="equipment"
            maxLength={300}
            defaultValue={equipmentText(profile)}
            placeholder="e.g. sled, mini hurdles, cones"
            className={field}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Injuries or limits</span>
          <input
            name="limits"
            maxLength={300}
            defaultValue={profile.limits}
            placeholder="e.g. sore left hamstring"
            className={field}
          />
        </label>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={plan.loading}>
            {plan.loading ? "Writing the plan, this can take a minute…" : p ? "Make a new plan" : "Make 2-week plan"}
          </Button>
        </div>
      </form>

      {plan.error && <p className="text-sm text-destructive">{plan.error}</p>}

      {p && (
        <div className="space-y-6">
          <p className="text-muted-foreground">{p.overview}</p>
          {p.weeks.map((w, wi) => (
            <div key={wi} className="space-y-3">
              <h3 className="font-display text-xl font-semibold">
                Week {w.week} <span className="font-normal text-muted-foreground">· {w.goal}</span>
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {w.sessions.map((s, i) => (
                  <article key={i} className="space-y-2 rounded-lg border bg-background p-4 text-sm">
                    <p className="font-medium">
                      {s.day} <span className="font-normal text-muted-foreground">· {s.focus}</span>
                    </p>
                    <p>
                      <span className="text-muted-foreground">Warm-up: </span>
                      {s.warmup}
                    </p>
                    <ul className="space-y-1">
                      {s.drills.map((d, j) => (
                        <li key={j}>
                          <span className="font-medium">{d.name}</span> · {d.dose}
                          <span className="block text-muted-foreground">Cue: {d.cue}</span>
                        </li>
                      ))}
                    </ul>
                    <p>
                      <span className="text-muted-foreground">Sprints: </span>
                      {s.sprints}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Cool-down: </span>
                      {s.cooldown}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          ))}
          <p className="text-sm">
            <span className="font-medium">Re-test: </span>
            {p.retest}
          </p>
          <p className="text-sm text-muted-foreground">
            <span aria-hidden>⚠ </span>
            {p.safety} This plan is an AI suggestion. Check it with a coach.
          </p>
        </div>
      )}
    </div>
  );
}
