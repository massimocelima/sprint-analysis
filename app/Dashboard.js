"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { bridgeRatings, bridgeTargets } from "@/lib/bridge";
import { dropRatings, dropTargets } from "@/lib/drop";
import { flyingRatings } from "@/lib/flying";
import { hopRatings, hopTargets } from "@/lib/hop";
import { jumpRatings, jumpTargets } from "@/lib/jump";
import { longJumpRatings, longJumpTargets } from "@/lib/longJump";
import { oneLegRatings, oneLegTargets } from "@/lib/oneLeg";
import { shows } from "@/lib/profile";
import { repeatRatings, repeatTargets } from "@/lib/repeat";
import { shotRatings, shotTargets } from "@/lib/shot";
import {
  listBridges,
  listDrops,
  listFlying,
  listHops,
  listJumps,
  listLongJumps,
  listOneLegs,
  listRecordings,
  listRepeats,
  listShots,
  listTurns,
  useLoad,
} from "@/lib/store";
import { rateSprint } from "@/lib/sprintTargets";
import { asOf } from "@/lib/targets";
import { turnRatings, turnTargets } from "@/lib/turn";
import { card, Loading, PageHeader, Problem, ProfilePhoto, ScoreRing, SplitRing } from "./bits";
import { useProfiles } from "./CurrentProfile";

// The tests: [name, address, the overall score of a test of profile p, the side: the foot of a 505 or a shot, or the leg of a jump].
const turnScore = (t, p) => turnRatings(t.result, turnTargets(p)).overall;
const oneLegScore = (side) => (t, p) => oneLegRatings(t.result, oneLegTargets(p), side).overall;
const shotScore = (t, p) => shotRatings(t.result, shotTargets(p)).overall;
const bridgeScore = (t, p) => bridgeRatings(t.result, bridgeTargets(p)).overall;
export const TESTS = [
  ["Sprint acceleration", "/acceleration", (t, p) => rateSprint(t, p).result.overall],
  ["Jump", "/jumps", (t, p) => jumpRatings(t.result, jumpTargets(p)).overall],
  ["Standing long jump", "/long-jump", (t, p) => longJumpRatings(t.result, longJumpTargets(p)).overall],
  ["One-leg jump", "/one-leg", oneLegScore("left"), "left"],
  ["One-leg jump", "/one-leg", oneLegScore("right"), "right"],
  ["One-leg bridge", "/bridge", bridgeScore, "left"],
  ["One-leg bridge", "/bridge", bridgeScore, "right"],
  ["Drop jump", "/drops", (t, p) => dropRatings(t.result, dropTargets(p)).overall],
  ["10-5 hop test", "/hops", (t, p) => hopRatings(t.result, hopTargets(p)).overall],
  ["Top speed", "/flying", (t, p) => flyingRatings(t.result, p).overall],
  ["Repeat sprints", "/repeats", (t, p) => repeatRatings(t.result, repeatTargets(p)).overall],
  ["Change of direction", "/turns", turnScore, "left"],
  ["Change of direction", "/turns", turnScore, "right"],
  ["Shooting", "/shots", shotScore, "left"],
  ["Shooting", "/shots", shotScore, "right"],
];

// One column for each test name: [name, the indexes in TESTS]. Left and right share a column.
const COLUMNS = Object.entries(Object.groupBy(TESTS.keys(), (i) => TESTS[i][0]));
// Only the columns of tests that are on for one or more of these profiles.
export const columnsOf = (profiles) => COLUMNS.filter(([, [i]]) => profiles.some((p) => shows(p, TESTS[i][1])));

// The tests of all profiles. latest(p): for each of TESTS, the newest test of profile p and its score, or [].
export function useLatest() {
  const loads = {
    "/acceleration": useLoad(listRecordings),
    "/jumps": useLoad(listJumps),
    "/long-jump": useLoad(listLongJumps),
    "/one-leg": useLoad(listOneLegs),
    "/bridge": useLoad(listBridges),
    "/drops": useLoad(listDrops),
    "/hops": useLoad(listHops),
    "/flying": useLoad(listFlying),
    "/repeats": useLoad(listRepeats),
    "/turns": useLoad(listTurns),
    "/shots": useLoad(listShots),
  };
  const latest = (p) =>
    TESTS.map(([, href, score, side]) => {
      const t = loads[href].data.find((x) => x.profileId === p.id && (!side || !x.side || x.side === side)); // newest first; a one-leg test has both sides
      return t ? [t, score(t, asOf(p, t))] : [];
    });
  const all = Object.values(loads);
  return { error: all.find((l) => l.error)?.error, ready: all.every((l) => l.data), latest };
}

// One card for each profile, with the score of the latest test of each kind. A click on a card opens its overview.
export default function Dashboard() {
  const { profiles } = useProfiles();
  const { error, ready, latest } = useLatest();
  return (
    <>
      <PageHeader title="Dashboard" text="The score of the latest test of each kind.">
        <Button asChild variant="outline">
          <Link href="/profiles/new">
            <Plus /> Add profile
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      {!error && !ready && <Loading />}
      {!error && ready && (
        <div className="space-y-5">
          {profiles.map((p) => (
            <Summary key={p.id} profile={p} latest={latest(p)} />
          ))}
        </div>
      )}
    </>
  );
}

// latest: see useLatest.
function Summary({ profile: p, latest }) {
  const { select } = useProfiles();
  return (
    <section
      className={`${card} relative space-y-6 transition-colors hover:border-primary/50`}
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
          {p.level && <p className="text-sm text-muted-foreground">{p.level}</p>}
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {columnsOf([p]).map(([name, parts]) => {
          const href = TESTS[parts[0]][1];
          const [t, score] = latest[parts[0]];
          const split = parts.length > 1; // left and right: the link opens all the tests
          return (
            <li key={name}>
              <Link
                href={split ? href : t ? `${href}/${t.id}` : `${href}/new`}
                onClick={() => select(p.id)}
                className="relative z-10 flex flex-col items-center gap-3 rounded-lg p-2 text-center hover:bg-muted"
              >
                <span className="flex min-h-12 flex-col justify-end font-medium">{name}</span>
                {split ? (
                  <SplitRing left={latest[parts[0]][1]} right={latest[parts[1]][1]} />
                ) : (
                  <ScoreRing score={score} />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
