import { TriangleAlert } from "lucide-react";
import { fmt } from "@/lib/coachPayload";
import { card } from "../bits";

const kmh = (speed) => `${Math.round(3.6 * speed)} km/h`;

// The numbers of one flying 10 m. result: from analyseFlying().
export default function FlyingResult({ result: r }) {
  const items = [
    ["Flying 10 m", fmt(r.seconds, "s"), "From the hips at cone A to the hips at cone B."],
    ["Top speed", fmt(r.speed, "m/s"), `The average speed over the 10 m: ${kmh(r.speed)}.`],
    ["First 5 m / last 5 m", `${fmt(r.firstHalf, "s")} / ${fmt(r.secondHalf, "s")}`, "At top speed, they are about the same."],
  ];
  const warnings = [
    r.speedingUp && "The last 5 m is much faster than the first 5 m. The player was still speeding up: use a longer run-in.",
    !r.fits && "This speed is not possible over 10 m. Check that the cones are 10 m apart and that you marked both.",
  ].filter(Boolean);
  return (
    <section className={`${card} space-y-4`}>
      <h2 className="font-display text-2xl leading-tight font-semibold">Flying 10 m</h2>
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([label, value, text]) => (
          <div key={label} className="space-y-1">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{value}</dd>
            <dd className="text-sm text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      {warnings.map((text) => (
        <p key={text} role="alert" className="flex gap-2 text-sm">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
          {text}
        </p>
      ))}
    </section>
  );
}
