"use client";

import { Plus, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { fromISO, toISO } from "@/lib/planning";
import { rateSprint } from "@/lib/sprintTargets";
import { asOf } from "@/lib/targets";
import { addTime, deleteTime, listRecordings, listTimes, useLoad } from "@/lib/store";
import { DISTANCES, groupTimes, HOW, limits, sinceFirstDay, timeRating, timeTargets, videoTimes } from "@/lib/times";
import { card, dateText, DeleteButton, Field, Loading, PageHeader, Pills, Problem, Status } from "../bits";
import { useProfiles } from "../CurrentProfile";
import Chart from "../progress/Chart";
import { GOOD } from "../progress/Progress";
import SetupTimes from "./SetupTimes";

const h2 = "font-display text-2xl leading-tight font-semibold";

export default function Times() {
  const { profile } = useProfiles();
  const { data: times, error, reload } = useLoad(listTimes, profile.id);
  const { data: recordings } = useLoad(listRecordings, profile.id);
  const all = [...(times ?? []), ...videoTimes(recordings ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader
        photo={profile}
        title="Sprint times"
        text={`Is ${profile.name} getting faster? Film a 30 m sprint to get the 5, 10 and 30 m times, or type in the times from a stopwatch or timing gates.`}
      >
        <Button asChild>
          <Link href="/times/new">
            <Plus /> New sprint times
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !times && <Loading />}
      {times && (
        <div className="space-y-5">
          {all.length === 0 && (
            <section className={`${card} space-y-3`}>
              <h2 className={h2}>How to set up the video</h2>
              <SetupTimes />
            </section>
          )}
          <AddTime key={profile.id} profile={profile} times={times} onSaved={reload} />
          {all.length > 0 && <List times={all} profile={profile} onChange={reload} />}
        </div>
      )}
    </>
  );
}

// The charts of the sprint times over time.
export function TimesProgress() {
  const { profile } = useProfiles();
  const { data: times, error } = useLoad(listTimes, profile.id);
  const { data: recordings } = useLoad(listRecordings, profile.id);
  const all = [...(times ?? []), ...videoTimes(recordings ?? [])];
  return (
    <>
      <PageHeader
        photo={profile}
        title="Sprint times progress"
        text={`The sprint times of ${profile.name} over time.`}
      />
      {error && <Problem>{error}</Problem>}
      {!error && !times && <Loading />}
      {times && all.length === 0 && (
        <section className={`${card} flex flex-col items-center gap-4 py-14! text-center`}>
          <TrendingUp aria-hidden className="size-10 text-primary" />
          <p className="max-w-md text-muted-foreground">No sprint times yet. Save some, and the charts show here.</p>
          <Button asChild>
            <Link href="/times/new">
              <Plus /> New sprint times
            </Link>
          </Button>
        </section>
      )}
      {all.length > 0 && (
        <Charts times={all} profile={profile} recordings={(recordings ?? []).map((r) => rateSprint(r, profile))} />
      )}
    </>
  );
}

// How good a time is, and its target. rating: from timeRating(). Nothing without a target.
export function TimeTarget({ rating: { score, lo, hi } }) {
  if (score == null) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <Status score={score} />
      <span className="text-muted-foreground tabular-nums">
        Target {fmt(lo, "s")} to {fmt(hi, "s")}
      </span>
    </span>
  );
}

function AddTime({ profile, times, onSaved }) {
  const typed = times.find((t) => HOW.includes(t.how) && DISTANCES.includes(t.metres)); // the last typed time
  const [metres, setMetres] = useState(typed?.metres ?? 10);
  const [state, setState] = useState({}); // { busy }, { error } or { saved }
  const seconds = useRef(null);
  const today = toISO(new Date());

  async function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const time = { date: form.get("date"), metres, seconds: Number(form.get("seconds")), how: form.get("how") };
    setState({ busy: true });
    try {
      await addTime({ ...time, profileId: profile.id, level: profile.level ?? null });
    } catch (e) {
      setState({ error: e.message });
      return;
    }
    const before = times.filter((t) => t.metres === time.metres && t.how === time.how).map((t) => t.seconds);
    const best = before.length > 0 && time.seconds < Math.min(...before);
    setState({ saved: `Saved: ${metres} m in ${fmt(time.seconds, "s")}.${best ? " That is a new best!" : ""}` });
    seconds.current.value = ""; // ready for the next run
    seconds.current.focus();
    onSaved();
  }

  return (
    <form onSubmit={onSubmit} className={`${card} space-y-5`}>
      <div>
        <h2 className={h2}>Add a time</h2>
        <p className="text-sm text-muted-foreground">
          Use the same start each time, for example one foot in front. Then you can compare the times.
        </p>
      </div>
      <div className="flex flex-wrap gap-x-10 gap-y-5">
        <div onChange={(e) => setMetres(Number(e.target.value))}>
          <Pills legend="Distance in metres" type="radio" name="metres" options={DISTANCES} chosen={[metres]} />
        </div>
        <Pills legend="Timed with" type="radio" name="how" options={HOW} chosen={[typed?.how ?? HOW[0]]} />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Time in seconds">
          <input
            ref={seconds}
            name="seconds"
            type="number"
            inputMode="decimal"
            step="0.01"
            {...limits(metres)}
            required
            placeholder="e.g. 1.95"
            className="h-9 w-36 rounded-md border border-input bg-card px-3 tabular-nums"
          />
        </Field>
        <Field label="Date">
          <input
            name="date"
            type="date"
            defaultValue={today}
            max={today}
            required
            className="h-9 rounded-md border border-input bg-card px-3"
          />
        </Field>
        <Button type="submit" disabled={state.busy}>
          <Plus /> {state.busy ? "Saving…" : "Save time"}
        </Button>
      </div>
      <p role="status" className={`text-sm empty:mt-0! ${state.error ? "text-destructive" : "font-medium"}`}>
        {state.error ? `Could not save: ${state.error}` : state.saved}
      </p>
    </form>
  );
}

function Charts({ times, profile, recordings }) {
  const targets = timeTargets(profile); // for the profile today
  const groups = groupTimes(times);
  const scores = recordings
    .toReversed() // oldest first
    .map((r) => ({ id: r.id, at: r.createdAt, value: r.result.overall }));
  // all the charts have the same days from left to right, so you can compare them
  const days = [...groups.flatMap((g) => g.points), ...scores].map((p) => p.at.getTime());
  const span = [Math.min(...days), Math.max(...days)];
  return (
    <section className="space-y-4">
      {groups.some((g) => g.points.length > 1) && (
        <p className="text-sm text-muted-foreground">
          Each dot is the best time of one day. A lower dot is faster. The green band is the target for the profile
          today. All charts show the same days.
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        {groups.map(({ name, metres, how, points, best }) => (
          <section key={name} className={card}>
            <h2 className={h2}>
              {metres} m{" "}
              <span className="font-sans text-sm font-normal text-muted-foreground">{how.toLowerCase()}</span>
            </h2>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3 text-sm">
              <span className="font-display text-4xl leading-none font-semibold tabular-nums">
                {fmt(best.value, "s")}
              </span>
              <span className="text-muted-foreground">best, {dateText(best.at)}</span>
            </p>
            <p className="mt-2 text-sm">
              <TimeTarget
                rating={timeRating(
                  { metres, seconds: best.value },
                  timeTargets(asOf(profile, { ...best, createdAt: best.at })),
                )}
              />
            </p>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">
              {points.length > 1
                ? `Last day: ${fmt(points.at(-1).value, "s")}. ${sinceFirstDay(points)}.`
                : "Add a time on another day, and a chart shows here."}
            </p>
            {points.length > 1 && (
              <Chart label={name} points={points} unit="s" target={targets[`m${metres}`]} span={span} />
            )}
          </section>
        ))}
        {scores.length > 1 && (
          <section className={card}>
            <h2 className={h2}>Technique score</h2>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">
              From the videos. Higher is better. Click a dot to open that sprint.
            </p>
            <Chart linked label="Technique score" points={scores} target={GOOD} range={[0, 100]} span={span} />
          </section>
        )}
      </div>
    </section>
  );
}

function List({ times, profile, onChange }) {
  const [problem, setProblem] = useState(null);
  const remove = (id) =>
    deleteTime(id).then(
      () => {
        setProblem(null);
        onChange();
      },
      (e) => setProblem(`Could not delete: ${e.message}`),
    );
  return (
    <section className={card}>
      <h2 className={h2}>All times</h2>
      <p className="mb-2 text-sm text-muted-foreground">
        The targets come from the profile, with the age and the level on the day of the time. They are for timing gates
        or video: a stopwatch often shows a faster time.
      </p>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <ul className="divide-y text-sm">
        {times.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
            <span className="w-14 font-medium tabular-nums">{t.metres} m</span>
            <span className="w-16 font-medium tabular-nums">{fmt(t.seconds, "s")}</span>
            <span className="min-w-0 flex-1 text-muted-foreground">
              {dateText(fromISO(t.date))} · {t.how.toLowerCase()}
            </span>
            <TimeTarget rating={timeRating(t, timeTargets(asOf(profile, { ...t, createdAt: fromISO(t.date) })))} />
            {t.recordingId ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/acceleration/${t.recordingId}`}>Open</Link>
              </Button>
            ) : (
              <DeleteButton
                what="time"
                title="Delete this time?"
                text={`This deletes ${t.metres} m in ${fmt(t.seconds, "s")} of ${dateText(fromISO(t.date))}.`}
                onDelete={() => remove(t.id)}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
