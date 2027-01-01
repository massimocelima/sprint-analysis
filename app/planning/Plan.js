"use client";

import { ChevronRight, Flag, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { drillPage } from "@/lib/drills";
import { askAI } from "@/lib/firebase";
import { equipmentText, LEVELS } from "@/lib/profile";
import DrillPicture from "../drills/DrillPicture";
import { Place } from "../bits";
import AddPlan from "./AddPlan";
import { SessionSteps } from "./Session";

const field = "h-9 w-full rounded-md border border-input bg-card px-3";
const WHERE = { both: "Field and gym", field: "Field only", gym: "Gym only" };

// The form for a plan of 1 to 4 weeks, and the plan. tests: [{ test, date, summary, priorities }], the coaching it is made from.
// top: the priorities from topThree(), over all these tests. training: from training() in
// lib/planning.js, with the drills from progression(), or null.
// ponytail: the plan lives only on this page until it is on the calendar; save it somewhere if people lose it.
export default function Plan({ profile = {}, tests, top, training }) {
  const router = useRouter();
  const [plan, setPlan] = useState({});
  const [where, setWhere] = useState("both"); // a key of WHERE

  async function onSubmit(e) {
    e.preventDefault();
    const athlete = Object.fromEntries(new FormData(e.currentTarget));
    setPlan({ loading: true });
    setPlan(await askAI("/api/plan", { tests, top, training, athlete }));
  }

  const p = plan.data;
  return (
    <div className="space-y-5">
      {/* open without a plan and while a new one is written; closed as soon as there is one to read */}
      <details open={!p} className="group/form">
        <summary
          className={`w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-primary [&::-webkit-details-marker]:hidden ${p ? "flex" : "hidden"}`}
        >
          <ChevronRight aria-hidden className="size-4 transition-transform group-open/form:rotate-90" />
          Make a new plan
        </summary>
        {/* the key fills the form in again for another profile */}
        <form key={profile.id} onSubmit={onSubmit} className={`grid gap-4 sm:grid-cols-2 ${p ? "mt-4" : ""}`}>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Type of training</span>
            <select name="where" value={where} onChange={(e) => setWhere(e.target.value)} className={field}>
              {Object.entries(WHERE).map(([key, text]) => (
                <option key={key} value={key}>
                  {text}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Number of weeks</span>
            <select name="weeks" defaultValue={2} className={field}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Training days per week</span>
            <select name="sessionsPerWeek" defaultValue={profile.sessionsPerWeek ?? 3} className={field}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            {where === "both" && (
              <span className="block text-muted-foreground">Each day gets a field session and a gym session.</span>
            )}
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Level</span>
            <select name="level" defaultValue={profile.level ?? "Representative"} className={field}>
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
              maxLength={1000}
              defaultValue={profile.limits}
              placeholder="e.g. sore left hamstring"
              className={field}
            />
          </label>
          {where === "field" && (
            <label className="flex w-fit items-start gap-2 text-sm sm:col-span-2">
              <input type="checkbox" name="fieldStrength" defaultChecked className="mt-0.5 size-4 accent-primary" />
              <span>
                <span className="block font-medium">Include strength work on the field</span>
                <span className="text-muted-foreground">
                  With no weights, for example planks, jumps and band walks. Turn this off if the athlete already trains
                  in a gym.
                </span>
              </span>
            </label>
          )}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={plan.loading || !tests.length}>
              {plan.loading ? "Writing the plan, this can take a few minutes…" : p ? "Write the new plan" : "Make plan"}
            </Button>
          </div>
        </form>
      </details>

      {plan.error && <p className="text-sm text-destructive">{plan.error}</p>}

      {p && (
        <div className="space-y-8">
          <p className="max-w-prose text-muted-foreground">{p.overview}</p>
          {p.weeks.map((w, wi) => (
            <section key={wi} className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-2xl leading-tight font-semibold">Week {w.week}</h3>
                <p className="max-w-prose text-sm text-muted-foreground">{w.goal}</p>
              </div>
              <div className="divide-y rounded-lg border bg-background">
                {w.sessions.map((s, i) => (
                  <Day key={i} session={s} open={wi === 0 && i === 0} />
                ))}
              </div>
            </section>
          ))}
          <div className="grid gap-4 text-sm lg:grid-cols-2">
            <Note icon={Flag} title="Test again" text={p.retest} />
            <Note
              icon={TriangleAlert}
              title="Take care"
              text={`${p.safety} This plan is an AI suggestion. Check it with a coach.`}
            />
          </div>
          <div className="space-y-4 border-t pt-5">
            <h3 className="font-display text-xl font-semibold">Put this plan on the calendar</h3>
            <AddPlan profile={profile} plan={p} onAdded={() => router.push("/planning")} />
          </div>
        </div>
      )}
    </div>
  );
}

// One session: a short row that opens to show all the steps.
function Day({ session: s, open }) {
  const [focus, ...note] = s.focus.split(/\s+[—–]\s+/); // the AI often adds "— hard day; rest after this"
  const light = /^none\b/i.test(s.sprints) && !/\d\s*[×x]\s*\d/.test(s.sprints); // not "None hard: 2 × 15 m"
  const gym = s.place === "gym";
  const shown = gym ? [...s.drills, ...s.strength] : s.drills;
  const pages = [...new Set(shown.map((d) => drillPage(d.name)).filter(Boolean))].slice(0, 4);
  return (
    <details open={open} className="group/day">
      <summary className="flex cursor-pointer list-none items-center gap-4 p-4 transition-colors hover:bg-accent/50 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-xl leading-tight font-semibold">{s.day}</span>
            <Place places={[s.place]} />
            {!gym && (
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${light ? "text-muted-foreground" : "border-primary bg-primary text-primary-foreground"}`}
              >
                {light ? "Light day, no sprints" : "Sprint day"}
              </span>
            )}
            {!gym && s.strength.length > 0 && (
              <span className="rounded-full border border-primary px-2.5 py-0.5 text-xs font-medium text-primary">
                Strength
              </span>
            )}
          </span>
          <span className="block text-sm">{focus}</span>
        </span>
        <span aria-hidden className="hidden gap-2 md:flex">
          {pages.map((href) => (
            <span key={href} className="w-20 overflow-hidden rounded-md bg-sidebar">
              <DrillPicture href={href} />
            </span>
          ))}
        </span>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open/day:rotate-90"
        />
      </summary>
      <div className="space-y-5 border-t bg-card p-4 sm:p-6">
        {note.length > 0 && (
          <p className="max-w-prose text-sm text-muted-foreground first-letter:uppercase">{note.join(" – ")}</p>
        )}
        <SessionSteps session={s} />
      </div>
    </details>
  );
}

function Note({ icon: Icon, title, text }) {
  return (
    <section className="flex gap-4 rounded-lg border p-4 sm:p-5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-primary">
        <Icon aria-hidden className="size-4.5" />
      </span>
      <div className="min-w-0 space-y-1 pt-1.5">
        <h3 className="font-display text-lg leading-tight font-semibold">{title}</h3>
        <p>{text}</p>
      </div>
    </section>
  );
}
