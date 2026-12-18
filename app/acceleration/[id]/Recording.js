"use client";

import { Play, Printer } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { coachPayload } from "@/lib/coachPayload";
import { deleteRecording, getRecording, updateRecording, useLoad } from "@/lib/store";
import { card, dateText, DeleteButton, Loading, PageHeader, Problem, timeText, useOwnParam } from "../../bits";
import { useProfiles } from "../../CurrentProfile";
import Results from "../Results";
import Report from "./Report";

export default function Recording() {
  const id = useOwnParam("id");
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
  const [planned, setPlanned] = useState(!!r.planned); // the plan is on the calendar
  const [seen, setSeen] = useState(r);
  if (seen !== r) {
    // fresh data after a visit to another page: the plan can be on the calendar now
    setSeen(r);
    setPlanned(!!r.planned);
  }
  const [problem, setProblem] = useState(null);
  const [watch, setWatch] = useState(null); // null = the video is closed; else the video time to start at
  const { profiles } = useProfiles();
  const profile = profiles?.find((p) => p.id === r.profileId);
  const payload = coachPayload(r.result, r.heightCm, r.pictures);

  const keep = (changes) =>
    updateRecording(r.id, changes).then(
      () => setProblem(null),
      (e) => setProblem(`Could not save: ${e.message}`),
    );

  async function remove() {
    try {
      await deleteRecording(r);
      router.push("/acceleration");
    } catch (e) {
      setProblem(`Could not delete: ${e.message}`);
    }
  }

  // The name of the PDF file, when the coach saves the report as a PDF.
  function print() {
    const title = document.title;
    document.title = `Sprint report ${profile?.name ?? ""} ${r.createdAt.toISOString().slice(0, 10)}`;
    addEventListener("afterprint", () => (document.title = title), { once: true });
    window.print();
  }

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title={dateText(r.createdAt)}
          text={`${profile ? `${profile.name}. ` : ""}Sprint acceleration, saved at ${timeText(r.createdAt)}. Height ${r.heightCm} cm.`}
        >
          <Button variant="outline" onClick={print}>
            <Printer /> Print report
          </Button>
          {r.video && (
            <Button variant="outline" onClick={() => setWatch(0)}>
              <Play /> Watch video
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/acceleration">Back to history</Link>
          </Button>
          <DeleteButton
            what="recording"
            title="Delete this recording?"
            text="This deletes the numbers, the pictures, the video and the plan. Sessions on the calendar stay."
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
            {r.result.cones?.heightCm ? "The target for the stride length here uses" : "The distances here use"} a
            height of {r.heightCm} cm. The profile of {profile.name} says {profile.heightCm} cm.
          </p>
        )}
        <Results
          profile={profile}
          result={r.result}
          moments={r.moments}
          onSeek={r.video && setWatch}
          payload={payload}
          plan={r.plan}
          onPlan={(plan) => {
            setPlanned(false);
            keep({ plan, planned: false });
          }}
          calendar={profile && { recordingId: r.id, planned, onAdded: () => setPlanned(true) }}
        />
      </div>
      <Report recording={r} profile={profile} payload={payload} />
      {r.video && <Watch link={r.video} at={watch} onClose={() => setWatch(null)} />}
    </>
  );
}

// The saved video in a dialog. at: the video time to start at; null = closed.
export function Watch({ link, at, onClose }) {
  return (
    <Dialog open={at != null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-3 sm:max-w-4xl">
        <DialogTitle>Video</DialogTitle>
        <video
          src={link}
          controls
          playsInline
          // the dialog makes a new player each time it opens
          onLoadedMetadata={(e) => (e.currentTarget.currentTime = at)}
          className="block max-h-[75vh] w-full rounded-lg bg-black"
        />
        <DialogDescription className="text-xs">
          If the video does not play, the browser cannot read this kind of file. iPhone videos play best in Safari.
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
