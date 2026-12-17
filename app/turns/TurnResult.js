import { TriangleAlert } from "lucide-react";
import { fmt } from "@/lib/coachPayload";
import { card } from "../bits";

// The numbers of one 505. result: from analyseTurn(). side: the foot the athlete turns on.
export default function TurnResult({ result: r, side }) {
  const items = [
    ["505 time", fmt(r.seconds, "s"), "From the hips at cone A, to the turn, and back past cone A."],
    ["In: braking", fmt(r.inSeconds, "s"), "From cone A to the turn."],
    ["Out: speeding up", fmt(r.outSeconds, "s"), "From the turn back to cone A."],
    ["Entry speed", fmt(r.entrySpeed, "m/s"), "At cone A on the way in. A slow entry makes the turn easy."],
    ["Hip drop", fmt(r.hipDropCm, "cm"), "How much lower the hips get in the turn than at cone A."],
  ];
  return (
    <section className={`${card} space-y-4`}>
      <h2 className="font-display text-2xl leading-tight font-semibold">505, turning on the {side} foot</h2>
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([label, value, text]) => (
          <div key={label} className="space-y-1">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{value}</dd>
            <dd className="text-sm text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      {!r.fits && (
        <p role="alert" className="flex gap-2 text-sm">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
          The hips turn {fmt(r.turnAtM, "m")} past cone A, not near cone B. Check that the cones are 5 m apart and that
          you marked cone A and cone B.
        </p>
      )}
    </section>
  );
}
