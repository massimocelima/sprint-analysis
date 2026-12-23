import { fmt } from "@/lib/coachPayload";
import { timeRating, timeTargets } from "@/lib/times";
import { NewGoal } from "../acceleration/Results";
import { card } from "../bits";
import { TimeTarget } from "./Times";

// The times of one 30 m video, against the targets of the profile. result: from analyseSplits().
export default function SplitsResult({ result: r, profile }) {
  const targets = timeTargets(profile ?? {});
  const rated = Object.fromEntries(r.splits.map((s) => [s.metres, timeRating(s, targets)]));
  const items = [
    ...r.splits.map((s) => [
      `${s.metres} m`,
      fmt(s.seconds, "s"),
      `From the hips at the 0 m cone to the ${s.metres} m cone.`,
      rated[s.metres],
    ]),
    ...(r.topSpeed
      ? [["Speed 10–30 m", fmt(r.topSpeed, "m/s"), `${Math.round(3.6 * r.topSpeed)} km/h. Not saved.`]]
      : []),
  ];
  return (
    <>
      <section className={`${card} space-y-4`}>
        <h2 className="font-display text-2xl leading-tight font-semibold">Sprint times</h2>
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(([label, value, text, rating]) => (
            <div key={label} className="space-y-1">
              <dt className="text-sm font-medium">{label}</dt>
              <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{value}</dd>
              {rating && (
                <dd className="text-sm">
                  <TimeTarget rating={rating} />
                </dd>
              )}
              <dd className="text-sm text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
        {r.splits.length < 3 && (
          <p className="text-sm text-muted-foreground">
            The hips did not pass the 30 m cone in the video, so there is no 30 m time.
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          Each time is saved as a sprint time, timed with video. The targets come from the profile.
        </p>
      </section>
      <NewGoal profile={profile} metrics={rated} keys={Object.keys(rated)}>
        Check first that the cones are at the right distances.
      </NewGoal>
    </>
  );
}
