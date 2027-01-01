"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import {
  deleteBridge,
  deleteDrop,
  deleteFlying,
  deleteHop,
  deleteJump,
  deleteLongJump,
  deleteOneLeg,
  deleteRepeat,
  deleteShot,
  deleteTurn,
  getBridge,
  getDrop,
  getFlying,
  getHop,
  getJump,
  getLongJump,
  getOneLeg,
  getRepeat,
  getShot,
  getTurn,
  listBridges,
  listDrops,
  listFlying,
  listHops,
  listJumps,
  listLongJumps,
  listOneLegs,
  listRepeats,
  listSessions,
  listShots,
  listTurns,
  useLoad,
} from "@/lib/store";
import { historyOf } from "@/lib/history";
import { withSessions } from "@/lib/planning";
import { asOf, olderTests } from "@/lib/targets";
import { Watch } from "./acceleration/[id]/Recording";
import { card, dateText, DeleteButton, Loading, PageHeader, Problem, timeText, useOwnParam } from "./bits";
import { useProfiles } from "./CurrentProfile";
import BridgeResult from "./bridge/BridgeResult";
import DropResult from "./drops/DropResult";
import FlyingResult from "./flying/FlyingResult";
import HopResult from "./hops/HopResult";
import JumpResult from "./jumps/JumpResult";
import LongJumpResult from "./long-jump/LongJumpResult";
import OneLegResult from "./one-leg/OneLegResult";
import RepeatResult from "./repeats/RepeatResult";
import ShotResult from "./shots/ShotResult";
import TurnResult from "./turns/TurnResult";

// get(id) and remove(test) load and delete a test, list(profileId) loads all of a profile, back is the list page, what names the test, summary(test) is
// a short text of its main number, and Result shows the numbers, as ({ result, side, profile, previous, moments, poses, onSeek }).
const TESTS = {
  flying: {
    get: getFlying,
    list: listFlying,
    remove: deleteFlying,
    back: "/flying",
    what: "flying 10 m",
    summary: (r) => `Flying 10 m in ${fmt(r.result.seconds, "s")}, ${fmt(r.result.speed, "m/s")}`,
    Result: FlyingResult,
  },
  repeats: {
    get: getRepeat,
    list: listRepeats,
    remove: deleteRepeat,
    back: "/repeats",
    what: "repeat sprint",
    summary: (r) => `${r.result.count} sprints, on average ${fmt(r.result.meanSeconds, "s")}`,
    Result: RepeatResult,
  },
  turns: {
    get: getTurn,
    list: listTurns,
    remove: deleteTurn,
    back: "/turns",
    what: "505",
    summary: (t) => `505 in ${fmt(t.result.seconds, "s")}`,
    Result: TurnResult,
  },
  shots: {
    get: getShot,
    list: listShots,
    remove: deleteShot,
    back: "/shots",
    what: "shooting",
    summary: (s) => `Fastest shot ${fmt(s.result.ballKmh, "km/h")} with the ${s.side} foot`,
    Result: ShotResult,
  },
  jumps: {
    get: getJump,
    list: listJumps,
    remove: deleteJump,
    back: "/jumps",
    what: "jump",
    summary: (j) => `Best jump ${j.result.heightCm.toFixed(1)} cm`,
    Result: JumpResult,
  },
  longJumps: {
    get: getLongJump,
    list: listLongJumps,
    remove: deleteLongJump,
    back: "/long-jump",
    what: "standing long jump",
    summary: (j) => `Longest jump ${fmt(j.result.distanceCm, "cm")}`,
    Result: LongJumpResult,
  },
  oneLegs: {
    get: getOneLeg,
    list: listOneLegs,
    remove: deleteOneLeg,
    back: "/one-leg",
    what: "one-leg jump",
    summary: ({ result: r }) => `Left leg ${fmt(r.left?.heightCm, "cm")}, right leg ${fmt(r.right?.heightCm, "cm")}`,
    Result: OneLegResult,
  },
  bridges: {
    get: getBridge,
    list: listBridges,
    remove: deleteBridge,
    back: "/bridge",
    what: "one-leg bridge",
    summary: (b) => `${b.result.reps} full lifts with the ${b.side} leg`,
    Result: BridgeResult,
  },
  drops: {
    get: getDrop,
    list: listDrops,
    remove: deleteDrop,
    back: "/drops",
    what: "drop jump",
    summary: (d) => `RSI ${fmt(d.result.rsi, "")} from a ${d.boxCm} cm box`,
    Result: DropResult,
  },
  hops: {
    get: getHop,
    list: listHops,
    remove: deleteHop,
    back: "/hops",
    what: "10-5 hop",
    summary: (h) => `RSI ${fmt(h.result.rsi, "")} from ${h.result.jumps.length} hops`,
    Result: HopResult,
  },
};

// One saved test: every number, and the video if it was kept. kind: a key of TESTS.
export default function TestDetails({ kind }) {
  const { get, remove: del, back, what, summary } = TESTS[kind];
  const id = useOwnParam("id");
  const { data: test, error } = useLoad(get, id);
  const router = useRouter();
  const [watch, setWatch] = useState(null); // null = the video is closed; else the video time to start at
  const [problem, setProblem] = useState(null);
  const { profiles } = useProfiles();
  if (error) return <Problem>{error}</Problem>;
  if (test === undefined) return <Loading />;
  if (test === null) {
    return (
      <div className={`${card} space-y-4`}>
        <p>This {what} test does not exist. Maybe you deleted it.</p>
        <Button asChild variant="outline">
          <Link href={back}>Back to the tests</Link>
        </Button>
      </div>
    );
  }
  const profile = profiles?.find((p) => p.id === test.profileId);

  async function remove() {
    try {
      await del(test);
      router.push(back);
    } catch (e) {
      setProblem(`Could not delete: ${e.message}`);
    }
  }

  return (
    <>
      <PageHeader
        title={dateText(test.createdAt)}
        text={`${profile ? `${profile.name}. ` : ""}${summary(test)}, saved at ${timeText(test.createdAt)}.`}
      >
        {test.video && (
          <Button variant="outline" onClick={() => setWatch(0)}>
            <Play /> Watch video
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href={back}>Back to the tests</Link>
        </Button>
        <DeleteButton
          what="test"
          title={`Delete this ${what} test?`}
          text={`This deletes the numbers${Object.keys(test.moments ?? {}).length ? ", the pictures" : ""}${test.video ? " and the video" : ""}.`}
          onDelete={remove}
        />
      </PageHeader>
      {problem && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {problem}
        </p>
      )}
      <Numbers
        kind={kind}
        test={test}
        profile={profile}
        onSeek={test.video && test.result.at != null ? setWatch : undefined}
      />
      {test.video && <Watch link={test.video} at={watch} onClose={() => setWatch(null)} />}
    </>
  );
}

// On its own, because the tests before are known only after the test is loaded.
function Numbers({ kind, test, profile, onSeek }) {
  const { list, Result } = TESTS[kind];
  const { data: all } = useLoad(list, test.profileId);
  const { data: sessions } = useLoad(listSessions, test.profileId);
  const coached = withSessions(profile, sessions);
  return (
    <Result
      result={test.result}
      side={test.side}
      profile={asOf(coached, test)}
      previous={all && olderTests(all, test)[0]}
      history={historyOf(kind, all, test, coached)}
      moments={test.moments}
      poses={test.poses}
      onSeek={onSeek}
    />
  );
}
