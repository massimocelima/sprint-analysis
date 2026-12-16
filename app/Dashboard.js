"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { listRecordings, useLoad } from "@/lib/store";
import {
  card,
  changeText,
  dateText,
  Headlines,
  Loading,
  PageHeader,
  Problem,
  ProfilePhoto,
  ScoreRing,
  worst,
} from "./bits";
import { useProfiles } from "./CurrentProfile";

// One summary card for each profile. A click on a card opens that profile's overview.
export default function Dashboard() {
  const { profiles } = useProfiles();
  const { data: recordings, error } = useLoad(listRecordings); // of all profiles, newest first
  return (
    <>
      <PageHeader title="Dashboard" text="The latest sprint of each profile.">
        <Button asChild variant="outline">
          <Link href="/profiles/new">
            <Plus /> Add profile
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !recordings && <Loading />}
      {recordings && (
        <div className="grid gap-5 xl:grid-cols-2">
          {profiles.map((p) => (
            <Summary key={p.id} profile={p} recordings={recordings.filter((r) => r.profileId === p.id)} />
          ))}
        </div>
      )}
    </>
  );
}

function Summary({ profile: p, recordings }) {
  const { select } = useProfiles();
  const [last, before] = recordings;
  const change = last && changeText(last, before);
  const count = recordings.length === 1 ? "1 sprint" : `${recordings.length} sprints`;
  return (
    <section
      className={`${card} relative flex flex-col gap-6 transition-colors hover:border-primary/50`}
      aria-labelledby={`name-${p.id}`}
    >
      <div className="flex items-center gap-4">
        <ProfilePhoto profile={p} className="size-14 text-2xl" />
        <div className="min-w-0">
          <h2 id={`name-${p.id}`} className="truncate font-display text-2xl leading-tight font-semibold">
            {/* the link covers the whole card; the other links lie above it */}
            <Link
              href="/overview"
              onClick={() => select(p.id)}
              className="after:absolute after:inset-0 after:rounded-xl"
            >
              {p.name}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">{[p.level, count].filter(Boolean).join(" · ")}</p>
        </div>
      </div>

      {last ? (
        <>
          <div className="grid flex-1 items-center gap-8 sm:grid-cols-[auto_1fr]">
            <ScoreRing score={last.result.overall} />
            <Headlines metrics={last.result.metrics} />
          </div>
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-muted-foreground">Last sprint: </span>
              <Link
                href={`/acceleration/${last.id}`}
                onClick={() => select(p.id)}
                className="relative z-10 font-medium text-primary hover:underline"
              >
                {dateText(last.createdAt)}
              </Link>
              {change && <span className="text-muted-foreground">, {change}</span>}
            </p>
            <p>
              <span className="text-muted-foreground">Work on first: </span>
              <span className="font-medium">{worst(last.result)?.issue ?? "–"}</span>
            </p>
          </div>
        </>
      ) : (
        <p className="flex min-h-36 flex-1 items-center justify-center rounded-lg bg-muted p-6 text-center text-sm text-muted-foreground">
          No sprints yet. Film the first 10 m of a start from the side.
        </p>
      )}

      <div className="relative z-10 flex flex-wrap gap-2 border-t pt-5">
        <Button asChild>
          <Link href="/acceleration/new" onClick={() => select(p.id)}>
            <Plus /> New recording
          </Link>
        </Button>
        {last && (
          <Button asChild variant="outline">
            <Link href="/acceleration" onClick={() => select(p.id)}>
              All sprints
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
}
