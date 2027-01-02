"use client";

import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { bridgeRatings, bridgeTargets } from "@/lib/bridge";
import { dropRatings, dropTargets } from "@/lib/drop";
import { flyingRatings } from "@/lib/flying";
import { hopRatings, hopTargets } from "@/lib/hop";
import { jumpRatings, jumpTargets } from "@/lib/jump";
import { longJumpRatings, longJumpTargets } from "@/lib/longJump";
import { oneLegRatings, oneLegTargets } from "@/lib/oneLeg";
import { repeatRatings, repeatTargets } from "@/lib/repeat";
import { shotRatings, shotTargets } from "@/lib/shot";
import { withSessions } from "@/lib/planning";
import { equipmentText, shows } from "@/lib/profile";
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
  listSessions,
  listShots,
  listTimes,
  listTurns,
  useLoad,
} from "@/lib/store";
import { rateSprint } from "@/lib/sprintTargets";
import { asOf } from "@/lib/targets";
import { coachedTests, topThree } from "@/lib/topThree";
import { groupTimes, timeRating, timeTargets, videoTimes } from "@/lib/times";
import { turnRatings, turnTargets } from "@/lib/turn";
import { First } from "../acceleration/History";
import { Priorities } from "../acceleration/Results";
import {
  card,
  CategoryBars,
  changeText,
  dateText,
  Loading,
  PageHeader,
  Problem,
  ScoreRing,
  SplitRing,
  Status,
  worst,
} from "../bits";
import { useProfiles } from "../CurrentProfile";
import Today from "./Today";

// The chosen profile: the latest result of each test, the best times and the details.
export default function Overview() {
  const { profile } = useProfiles();
  const { data: recordings, error } = useLoad(listRecordings, profile.id);
  const { data: jumps } = useLoad(listJumps, profile.id);
  const { data: longJumps } = useLoad(listLongJumps, profile.id);
  const { data: oneLegs } = useLoad(listOneLegs, profile.id);
  const { data: drops } = useLoad(listDrops, profile.id);
  const { data: hops } = useLoad(listHops, profile.id);
  const { data: flying } = useLoad(listFlying, profile.id);
  const { data: turns } = useLoad(listTurns, profile.id);
  const { data: shots } = useLoad(listShots, profile.id);
  const { data: bridges } = useLoad(listBridges, profile.id);
  const { data: repeats } = useLoad(listRepeats, profile.id);
  const { data: sessions, error: sessionsError, reload } = useLoad(listSessions, profile.id);
  const lists = { recordings, jumps, longJumps, oneLegs, drops, hops, flying, turns, shots, bridges, repeats };
  const coached = withSessions(profile, sessions);
  const tests = (sessions || sessionsError) && Object.values(lists).every(Boolean) ? coachedTests(coached, lists) : [];
  return (
    <>
      <PageHeader photo={profile} title={profile.name} text="The latest results in one place." />
      {error && <Problem>{error}</Problem>}
      {!error && !recordings && <Loading />}
      {recordings && (
        <div className="space-y-5">
          {sessionsError && <Problem>{sessionsError}</Problem>}
          {sessions && <Today profile={profile} sessions={sessions} reload={reload} />}
          {tests.length > 0 && (
            <Priorities
              title="Top 3 to work on"
              coaching={topThree(tests, coached)}
              profile={coached}
              action={
                <Button asChild>
                  <Link href="/planning/new">Create plan</Link>
                </Button>
              }
            />
          )}
          {recordings.length || !shows(profile, "/acceleration") ? (
            <Summary
              title="Sprint acceleration"
              href="/acceleration"
              add="New recording"
              tests={recordings.map((r) => rateSprint(r, profile))}
              rate={(r) => r}
              numbers={({ metrics: m }) => [
                ["Ground contact", fmt(m.contactTime.value, m.contactTime.unit)],
                ["Step frequency", fmt(m.stepFreq.value, m.stepFreq.unit)],
                ["Step length", fmt(m.stepLength.value, m.stepLength.unit)],
                ["Torso lean", fmt(m.torso.value, m.torso.unit)],
              ]}
            />
          ) : (
            <First />
          )}
          <Summary
            title="Jump"
            href="/jumps"
            add="New jump test"
            tests={jumps}
            rate={(r, p) => jumpRatings(r, jumpTargets(p))}
            numbers={(_, r) => [
              ["Jump height", fmt(r.heightCm, "cm")],
              ["RSI-modified", fmt(r.rsiMod, "")],
              ["Time to take-off", fmt(r.takeOffSeconds, "s")],
              ["Peak power", fmt(r.powerW, "W")],
            ]}
          />
          <Summary
            title="Standing long jump"
            href="/long-jump"
            add="New standing long jump"
            tests={longJumps}
            rate={(r, p) => longJumpRatings(r, longJumpTargets(p))}
            numbers={(_, r) => [
              ["Jump distance", fmt(r.distanceCm, "cm")],
              ["Take-off angle", fmt(r.angle, "°")],
              ["Hip at take-off", fmt(r.hipExt, "°")],
              ["Knee, landing", fmt(r.kneeAngle, "°")],
            ]}
          />
          <Summary
            title="One-leg jump"
            href="/one-leg"
            add="New one-leg jump"
            tests={oneLegs}
            rate={(r, p) => oneLegRatings(r, oneLegTargets(p))}
            ring={(r, p) => (
              <SplitRing
                left={oneLegRatings(r, oneLegTargets(p), "left").overall}
                right={oneLegRatings(r, oneLegTargets(p), "right").overall}
              />
            )}
            numbers={({ metrics: m }, r) => [
              ["Left leg", fmt(r.left?.heightCm, "cm")],
              ["Right leg", fmt(r.right?.heightCm, "cm")],
              ["Difference", fmt(r.diffPct, "%")],
              ["Knee in, landing", fmt(m.kneeInLanding.value, "cm")],
            ]}
          />
          <Summary
            title="Drop jump"
            href="/drops"
            add="New drop jump"
            tests={drops}
            rate={(r, p) => dropRatings(r, dropTargets(p))}
            numbers={({ metrics: m }, r) => [
              ["RSI", fmt(r.rsi, "")],
              ["Ground contact", fmt(r.contactMs, "ms")],
              ["Jump height", fmt(r.heightCm, "cm")],
              ["Knee in", fmt(m.kneesIn.value, "cm")],
            ]}
          />
          <Summary
            title="10-5 hop test"
            href="/hops"
            add="New hop test"
            tests={hops}
            rate={(r, p) => hopRatings(r, hopTargets(p))}
            numbers={({ metrics: m }, r) => [
              ["RSI, best 5", fmt(r.rsi, "")],
              ["Ground contact", fmt(r.contactMs, "ms")],
              ["Jump height", fmt(r.heightCm, "cm")],
              ["Knee in", fmt(m.kneesIn.value, "cm")],
            ]}
          />
          <Summary
            title="Top speed"
            href="/flying"
            add="New flying 10 m"
            tests={flying}
            rate={flyingRatings}
            numbers={({ metrics: m }, r) => [
              ["Flying 10 m", fmt(r.seconds, "s")],
              ["Top speed", fmt(r.speed, "m/s")],
              ["Ground contact", fmt(m.contactMs.value, "ms")],
              ["Step frequency", fmt(m.stepFreq.value, "steps/s")],
            ]}
          />
          <Summary
            title="Repeat sprints"
            href="/repeats"
            add="New repeat sprints"
            tests={repeats}
            rate={(r, p) => repeatRatings(r, repeatTargets(p))}
            numbers={(_, r) => [
              ["Average 30 m", fmt(r.meanSeconds, "s")],
              ["Best 30 m", fmt(r.bestSeconds, "s")],
              ["Speed drop", `${r.dropPct.toFixed(1)}%`],
              ["Sprints", r.count],
            ]}
          />
          {["left", "right"].map((side) => (
            <Summary
              key={side}
              title={`Change of direction, ${side} foot`}
              href="/turns"
              add="New 505 test"
              tests={turns?.filter((t) => t.side === side)}
              rate={(r, p) => turnRatings(r, turnTargets(p))}
              numbers={(_, r) => [
                ["505 time", fmt(r.seconds, "s")],
                ["Time stopped", fmt(r.stopSeconds, "s")],
                ["Turn foot contact", fmt(r.plant?.contactMs, "ms")],
                ["Exit speed", fmt(r.exitSpeed, "m/s")],
              ]}
            />
          ))}
          {["left", "right"].map((side) => (
            <Summary
              key={side}
              title={`Shooting, ${side} foot`}
              href="/shots"
              add="New shooting test"
              tests={shots?.filter((t) => t.side === side)}
              rate={(r, p) => shotRatings(r, shotTargets(p))}
              numbers={(_, r) => [
                ["Ball speed", fmt(r.ballKmh, "km/h")],
                ["Launch angle", fmt(r.launch, "°")],
                ["Standing foot", fmt(r.plantCm, "cm")],
                ["Swing back", fmt(r.backswing, "°")],
              ]}
            />
          ))}
          {["left", "right"].map((side) => (
            <Summary
              key={side}
              title={`One-leg bridge, ${side} leg`}
              href="/bridge"
              add="New one-leg bridge"
              tests={bridges?.filter((t) => t.side === side)}
              rate={(r, p) => bridgeRatings(r, bridgeTargets(p))}
              numbers={(_, r) => [
                ["Full lifts", r.reps],
                ["Hips at the top", fmt(r.topAngle, "°")],
                ["Knee at the start", fmt(r.kneeAngle, "°")],
                ["Time for one lift", fmt(r.repSeconds, "s")],
              ]}
            />
          ))}
          {shows(profile, "/times") && <BestTimes profile={profile} recordings={recordings} />}
          <Details profile={profile} />
        </div>
      )}
    </>
  );
}

// The latest test of one kind, newest first in tests. rate(result, profile on the day of the test) gives the
// scores, as from jumpRatings().
// Nothing when the test is off in the profile. numbers(scores, result) gives the 4 main [label, value]. ring(result, profile) (optional): in place of the ring of the score.
function Summary({ title, href, add, tests, rate, numbers, ring }) {
  const { profile } = useProfiles();
  if (!tests || !shows(profile, href)) return null; // the test's own page says what is wrong
  const [latest] = tests;
  const rated = (t) => rate(t.result, asOf(profile, t));
  const scores = latest && rated(latest);
  const before = tests[1];
  const change = latest && changeText({ result: scores }, before && { result: rated(before) });
  return (
    <section className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl leading-tight font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {latest ? `Last test, ${dateText(latest.createdAt)}${change ? ` · ${change}` : ""}` : "No test yet."}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={href}>
            {latest ? "Full history" : "How to test"} <ArrowRight />
          </Link>
        </Button>
      </div>
      {latest && (
        <div className="my-7 grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12">
          {ring?.(latest.result, asOf(profile, latest)) ?? <ScoreRing score={scores.overall} />}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {numbers(scores, latest.result).map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-display text-3xl leading-tight font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <CategoryBars categories={scores.categories} />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-sm">
        <p>
          <span className="text-muted-foreground">Work on first: </span>
          <span className="font-medium">
            {latest ? (worst(scores)?.issue ?? "nothing, all numbers are on target") : "–"}
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          {latest && (
            <Button asChild variant="outline">
              <Link href={`${href}/${latest.id}`}>Open test</Link>
            </Button>
          )}
          <Button asChild>
            <Link href={`${href}/new`}>
              <Plus /> {add}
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
  const score = ({ metres, best }) =>
    timeRating({ metres, seconds: best.value }, timeTargets(asOf(profile, { ...best, createdAt: best.at }))).score;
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
              {score(g) != null && (
                <dd>
                  <Status score={score(g)} />
                </dd>
              )}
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
