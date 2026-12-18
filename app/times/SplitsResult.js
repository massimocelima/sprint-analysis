import { fmt } from "@/lib/coachPayload";
import { card } from "../bits";

// The times of one 30 m video. result: from analyseSplits().
export default function SplitsResult({ result: r }) {
  const items = [
    ...r.splits.map((s) => [`${s.metres} m`, fmt(s.seconds, "s"), `From the hips at the 0 m cone to the ${s.metres} m cone.`]),
    ...(r.topSpeed ? [["Speed 10–30 m", fmt(r.topSpeed, "m/s"), `${Math.round(3.6 * r.topSpeed)} km/h. Not saved.`]] : []),
  ];
  return (
    <section className={`${card} space-y-4`}>
      <h2 className="font-display text-2xl leading-tight font-semibold">Sprint times</h2>
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([label, value, text]) => (
          <div key={label} className="space-y-1">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{value}</dd>
            <dd className="text-sm text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      {r.splits.length < 3 && (
        <p className="text-sm text-muted-foreground">
          The hips did not pass the 30 m cone in the video, so there is no 30 m time.
        </p>
      )}
      <p className="text-sm text-muted-foreground">Each time is saved as a sprint time, timed with video.</p>
    </section>
  );
}
