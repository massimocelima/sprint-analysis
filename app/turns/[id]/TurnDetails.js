"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { deleteTurn, getTurn, useLoad } from "@/lib/store";
import { Watch } from "../../acceleration/[id]/Recording";
import { card, dateText, DeleteButton, Loading, PageHeader, Problem, timeText, useOwnParam } from "../../bits";
import { useProfiles } from "../../CurrentProfile";
import TurnResult from "../TurnResult";

// One saved 505: every number, and the video if it was kept.
export default function TurnDetails() {
  const id = useOwnParam("id");
  const { data: turn, error } = useLoad(getTurn, id);
  const router = useRouter();
  const [watch, setWatch] = useState(null); // null = the video is closed; else the video time to start at
  const [problem, setProblem] = useState(null);
  const { profiles } = useProfiles();
  if (error) return <Problem>{error}</Problem>;
  if (turn === undefined) return <Loading />;
  if (turn === null) {
    return (
      <div className={`${card} space-y-4`}>
        <p>This 505 test does not exist. Maybe you deleted it.</p>
        <Button asChild variant="outline">
          <Link href="/turns">Back to the tests</Link>
        </Button>
      </div>
    );
  }
  const profile = profiles?.find((p) => p.id === turn.profileId);

  async function remove() {
    try {
      await deleteTurn(turn);
      router.push("/turns");
    } catch (e) {
      setProblem(`Could not delete: ${e.message}`);
    }
  }

  return (
    <>
      <PageHeader
        title={dateText(turn.createdAt)}
        text={`${profile ? `${profile.name}. ` : ""}505 in ${fmt(turn.result.seconds, "s")}, saved at ${timeText(turn.createdAt)}.`}
      >
        {turn.video && (
          <Button variant="outline" onClick={() => setWatch(0)}>
            <Play /> Watch video
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href="/turns">Back to the tests</Link>
        </Button>
        <DeleteButton
          what="test"
          title="Delete this 505?"
          text={`This deletes the numbers${turn.video ? " and the video" : ""}.`}
          onDelete={remove}
        />
      </PageHeader>
      {problem && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {problem}
        </p>
      )}
      <TurnResult result={turn.result} side={turn.side} onSeek={turn.video && turn.result.at != null ? setWatch : undefined} />
      {turn.video && <Watch link={turn.video} at={watch} onClose={() => setWatch(null)} />}
    </>
  );
}
