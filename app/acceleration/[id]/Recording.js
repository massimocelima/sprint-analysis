"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { coachPayload } from "@/lib/coachPayload";
import { askAI } from "@/lib/firebase";
import { deleteRecording, getRecording, updateRecording, useLoad } from "@/lib/store";
import { card, dateText, DeleteButton, Loading, PageHeader, Problem, timeText } from "../../bits";
import { useProfiles } from "../../CurrentProfile";
import Results from "../Results";

export default function Recording() {
  const { id } = useParams();
  const { data: recording, error } = useLoad(getRecording, id);
  if (error) return <Problem>{error}</Problem>;
  if (recording === undefined) return <Loading />;
  if (recording === null) {
    return (
      <div className={`${card} space-y-4`}>
        <p>This recording does not exist. Maybe you deleted it.</p>
        <Button asChild variant="outline">
          <Link href="/acceleration">Back to history</Link>
        </Button>
      </div>
    );
  }
  return <Saved key={id} recording={recording} />;
}

function Saved({ recording: r }) {
  const router = useRouter();
  const [coaching, setCoaching] = useState({ data: r.coaching });
  const [planned, setPlanned] = useState(!!r.planned); // the plan is on the calendar
  const [problem, setProblem] = useState(null);
  const { profiles } = useProfiles();
  const profile = profiles?.find((p) => p.id === r.profileId);
  const payload = coachPayload(r.result, r.heightCm, r.pictures);

  const keep = (changes) =>
    updateRecording(r.id, changes).then(
      () => setProblem(null),
      (e) => setProblem(`Could not save: ${e.message}`),
    );

  async function getCoaching() {
    setCoaching({ loading: true });
    const next = await askAI("/api/coach", payload);
    setCoaching(next);
    if (next.data) keep({ coaching: next.data });
  }

  async function remove() {
    try {
      await deleteRecording(r.id);
      router.push("/acceleration");
    } catch (e) {
      setProblem(`Could not delete: ${e.message}`);
    }
  }

  return (
    <>
      <PageHeader
        title={dateText(r.createdAt)}
        text={`${profile ? `${profile.name}. ` : ""}Sprint acceleration, saved at ${timeText(r.createdAt)}. Height ${r.heightCm} cm.`}
      >
        <Button asChild variant="outline">
          <Link href="/acceleration">Back to history</Link>
        </Button>
        <DeleteButton
          what="recording"
          title="Delete this recording?"
          text="This deletes the numbers, the coach feedback and the plan. Sessions on the calendar stay."
          onDelete={remove}
        />
      </PageHeader>
      {problem && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {problem}
        </p>
      )}
      {profile?.heightCm && profile.heightCm !== r.heightCm && (
        <p className="mb-4 text-sm text-muted-foreground">
          The distances here use a height of {r.heightCm} cm. The profile of {profile.name} says {profile.heightCm} cm.
        </p>
      )}
      <Results
        profile={profile}
        result={r.result}
        payload={payload}
        coaching={coaching}
        onCoach={getCoaching}
        plan={r.plan}
        onPlan={(plan) => {
          setPlanned(false);
          keep({ plan, planned: false });
        }}
        calendar={profile && { recordingId: r.id, planned, onAdded: () => setPlanned(true) }}
      />
    </>
  );
}
