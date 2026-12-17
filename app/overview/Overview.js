"use client";

import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { equipmentText } from "@/lib/profile";
import { fmt } from "@/lib/coachPayload";
import { listRecordings, listTimes, useLoad } from "@/lib/store";
import { groupTimes, videoTimes } from "@/lib/times";
import { First } from "../acceleration/History";
import {
  card,
  CategoryBars,
  changeText,
  dateText,
  Headlines,
  Loading,
  PageHeader,
  Problem,
  ScoreRing,
  worst,
} from "../bits";
import { useProfiles } from "../CurrentProfile";
import Today from "./Today";

// The chosen profile: the latest sprint and the details.
export default function Overview() {
  const { profile } = useProfiles();
  const { data: recordings, error } = useLoad(listRecordings, profile.id);
  return (
    <>
      <PageHeader photo={profile} title={profile.name} text="The latest results in one place." />
      {error && <Problem>{error}</Problem>}
      {!error && !recordings && <Loading />}
      {recordings && (
        <div className="space-y-5">
          <Today profile={profile} />
          {recordings.length ? <Latest recording={recordings[0]} before={recordings[1]} /> : <First />}
          <BestTimes profile={profile} recordings={recordings} />
          <Details profile={profile} />
        </div>
      )}
    </>
  );
}

function Latest({ recording, before }) {
  const { result } = recording;
  const change = changeText(recording, before);
  return (
    <section className={card} aria-labelledby="latest">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="latest" className="font-display text-2xl leading-tight font-semibold">
            Sprint acceleration
          </h2>
          <p className="text-sm text-muted-foreground">
            Last recording, {dateText(recording.createdAt)}
            {change && ` · ${change}`}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/acceleration">
            Full history <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="my-7 grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12">
        <ScoreRing score={result.overall} />
        <Headlines metrics={result.metrics} />
        <CategoryBars categories={result.categories} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-sm">
        <p>
          <span className="text-muted-foreground">Work on first: </span>
          <span className="font-medium">{worst(result)?.issue ?? "–"}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href={`/acceleration/${recording.id}`}>Open recording</Link>
          </Button>
          <Button asChild>
            <Link href="/acceleration/new">
              <Plus /> New recording
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function BestTimes({ profile, recordings }) {
  const { data: typed } = useLoad(listTimes, profile.id);
  if (!typed) return null; // the Sprint times page says what is wrong
  const times = [...typed, ...videoTimes(recordings)];
  return (
    <section className={`${card} flex flex-wrap items-center justify-between gap-x-10 gap-y-5`}>
      <div>
        <h2 className="font-display text-2xl leading-tight font-semibold">Best times</h2>
        {!times.length && (
          <p className="text-sm text-muted-foreground">Type in a 10, 20 or 30 m time, and see if the training works.</p>
        )}
      </div>
      {times.length > 0 && (
        <dl className="flex flex-1 flex-wrap gap-x-10 gap-y-3 text-sm">
          {groupTimes(times).map((g) => (
            <div key={g.name}>
              <dt className="text-muted-foreground">{g.name}</dt>
              <dd className="font-display text-2xl leading-tight font-semibold tabular-nums">
                {fmt(g.best.value, "s")}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <Button asChild variant="outline">
        <Link href="/times">{times.length ? "All times" : "Add a time"}</Link>
      </Button>
    </section>
  );
}

function Details({ profile: p }) {
  const facts = [
    ["Height", p.heightCm && `${p.heightCm} cm`],
    ["Weight", p.weightKg && `${p.weightKg} kg`],
    ["Training days", p.trainingDays?.join(", ") || (p.sessionsPerWeek && `${p.sessionsPerWeek} per week`)],
    ["Equipment", equipmentText(p)],
  ];
  const empty = facts.every(([, v]) => !v);
  return (
    <section className={`${card} flex flex-wrap items-center justify-between gap-x-10 gap-y-5`}>
      {empty ? (
        <div>
          <h2 className="font-display text-2xl leading-tight font-semibold">Complete the profile</h2>
          <p className="text-sm text-muted-foreground">
            The height makes the distances right. The training days and equipment shape the plans.
          </p>
        </div>
      ) : (
        <>
          <h2 className="font-display text-2xl leading-tight font-semibold">Profile</h2>
          <dl className="flex flex-1 flex-wrap gap-x-10 gap-y-3 text-sm">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value || "Not set"}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <Button asChild variant="outline">
        <Link href={`/profiles/${p.id}`}>{empty ? "Add the details" : "Edit profile"}</Link>
      </Button>
    </section>
  );
}
