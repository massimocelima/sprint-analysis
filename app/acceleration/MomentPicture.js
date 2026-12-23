import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { correctPose } from "@/lib/correctPose";
import { Status } from "../bits";

const RED = "#ff3b30";
const GREEN = "#22e06b";

// The saved picture of a key moment. moment: from lib/moments.js. pose (optional): the place of the body in the picture. With it,
// the wrong parts are red and the correct position is on top in green, and a click opens a bigger one with the same lines.
export default function MomentPicture({ link, moment, pose, alt, eager }) {
  const lines = pose && moment.off && correctPose(pose, moment);
  const picture = (
    <span className="relative block aspect-square w-full overflow-hidden rounded-lg bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small picture from Storage, already sized */}
      <img src={link} alt={alt} loading={eager ? "eager" : "lazy"} className="size-full object-cover" />
      {lines && (
        <svg viewBox="0 0 1 1" aria-hidden className="absolute inset-0 size-full">
          <Lines lines={lines.wrong} colour={RED} />
          <Lines lines={lines.correct} colour={GREEN} dashed />
        </svg>
      )}
    </span>
  );
  if (!lines) {
    return (
      <a href={link} target="_blank" rel="noreferrer" className="block">
        {picture}
      </a>
    );
  }
  return (
    <Dialog>
      <DialogTrigger className="block w-full cursor-zoom-in">{picture}</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-1rem)] gap-3 overflow-y-auto sm:max-w-[min(42rem,calc(100vh-11rem))]">
        <DialogTitle>{alt}</DialogTitle>
        {picture}
        <DialogDescription asChild>
          <div className="space-y-2">
            <PoseKey />
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <MomentNumbers numbers={moment.numbers} />
            </div>
          </div>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}

// What the lines mean.
export function PoseKey() {
  return (
    <span className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {[
        ["#fff", "What you did"],
        [RED, "The part that is wrong"],
        [GREEN, "The correct position", true],
      ].map(([colour, text, dashed]) => (
        <span key={text} className="inline-flex items-center gap-2">
          <svg viewBox="0 0 28 10" aria-hidden className="h-2.5 w-7 rounded-sm bg-black">
            <line x1="3" x2="25" y1="5" y2="5" stroke={colour} strokeWidth="3" strokeDasharray={dashed && "6 3"} />
          </svg>
          {text}
        </span>
      ))}
    </span>
  );
}

// The numbers of a moment. A wrong one also shows the near end of its target.
export function MomentNumbers({ numbers }) {
  return numbers.map((n) => (
    <p key={n.label} className="tabular-nums">
      <Status score={n.score} label={`${n.label} ${n.text}${n.to ? ` → ${n.to}` : ""}`} />
    </p>
  ));
}

function Lines({ lines, colour, dashed }) {
  const d = lines.map(([a, b]) => `M${a.x} ${a.y}L${b.x} ${b.y}`).join("");
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} vectorEffect="non-scaling-stroke" stroke="rgba(0,0,0,0.6)" strokeWidth={6} />
      <path
        d={d}
        vectorEffect="non-scaling-stroke"
        stroke={colour}
        strokeWidth={3.5}
        strokeDasharray={dashed && "7 6"}
      />
    </g>
  );
}
