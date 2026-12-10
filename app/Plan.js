"use client";

import { useState } from "react";

const field = "w-full rounded-md border border-zinc-300 px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-900";

export default function Plan({ payload, coaching }) {
  const [plan, setPlan] = useState({});

  async function onSubmit(e) {
    e.preventDefault();
    const athlete = Object.fromEntries(new FormData(e.currentTarget));
    setPlan({ loading: true });
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis: payload, coaching, athlete }),
      });
      const data = await res.json();
      setPlan(res.ok ? { data } : { error: data.error });
    } catch (err) {
      setPlan({ error: err.message });
    }
  }

  const p = plan.data;
  return (
    <div className="space-y-5">
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Training days per week</span>
          <select name="sessionsPerWeek" defaultValue="3" className={field}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Level</span>
          <select name="level" defaultValue="Club" className={field}>
            {["Beginner", "School", "Club", "Elite"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Equipment</span>
          <input name="equipment" maxLength={300} placeholder="e.g. sled, mini hurdles, cones" className={field} />
        </label>
        <label className="space-y-1 text-sm">
          <span className="block font-medium">Injuries or limits</span>
          <input name="limits" maxLength={300} placeholder="e.g. sore left hamstring" className={field} />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={plan.loading}
            className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {plan.loading ? "Writing the plan…" : p ? "Make a new plan" : "Make 2-week plan"}
          </button>
        </div>
      </form>

      {plan.error && <p className="text-sm text-[var(--critical)]">{plan.error}</p>}

      {p && (
        <div className="space-y-6">
          <p className="text-zinc-600 dark:text-zinc-400">{p.overview}</p>
          {p.weeks.map((w, wi) => (
            <div key={wi} className="space-y-3">
              <h3 className="font-semibold">
                Week {w.week} <span className="font-normal text-zinc-500">· {w.goal}</span>
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {w.sessions.map((s, i) => (
                  <article
                    key={i}
                    className="space-y-2 rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800"
                  >
                    <p className="font-medium">
                      {s.day} <span className="font-normal text-zinc-500">· {s.focus}</span>
                    </p>
                    <p>
                      <span className="text-zinc-500">Warm-up: </span>
                      {s.warmup}
                    </p>
                    <ul className="space-y-1">
                      {s.drills.map((d, j) => (
                        <li key={j}>
                          <span className="font-medium">{d.name}</span> · {d.dose}
                          <span className="block text-zinc-500">Cue: {d.cue}</span>
                        </li>
                      ))}
                    </ul>
                    <p>
                      <span className="text-zinc-500">Sprints: </span>
                      {s.sprints}
                    </p>
                    <p>
                      <span className="text-zinc-500">Cool-down: </span>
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
          <p className="text-sm text-zinc-500">
            <span aria-hidden>⚠ </span>
            {p.safety} This plan is an AI suggestion. Check it with a coach.
          </p>
        </div>
      )}
    </div>
  );
}
