import { coach } from "@/lib/coaching";
import { fmt } from "@/lib/coachPayload";
import { keyMoments } from "@/lib/moments";
import { card, CategoryBars, dateText, Headlines, ScoreRing } from "../../bits";
import { KeyMoments, Priority } from "../Results";

// Only on paper: one sprint for the athlete or a parent. The coach prints it, or saves it as a PDF to send.
export default function Report({ recording: r, profile, payload, history }) {
  const { result } = r;
  const coaching = coach(result, {
    seen: payload.trackingQuality.picturesSeenPercent,
    equipment: profile?.equipment,
    limits: profile?.limits,
    history,
  });
  return (
    <div className="hidden space-y-5 print:block">
      <header className="border-b pb-3">
        <h1 className="font-display text-3xl font-semibold">Sprint report{profile && `: ${profile.name}`}</h1>
        <p className="text-sm text-muted-foreground">
          Sprint acceleration, the first 10 m. Filmed on {dateText(r.createdAt)}. Height {r.heightCm} cm.
        </p>
      </header>
      <section className={`${card} grid grid-cols-[auto_1fr_1.3fr] items-center gap-8`}>
        <ScoreRing score={result.overall} />
        <Headlines metrics={result.metrics} />
        <CategoryBars categories={result.categories} />
      </section>
      {result.cones?.seconds && (
        <p className={`${card} flex items-baseline gap-4`}>
          <span className="font-display text-2xl font-semibold">10 m time</span>
          <span className="font-display text-3xl font-semibold tabular-nums">{fmt(result.cones.seconds, "s")}</span>
          <span className="text-sm text-muted-foreground">From the hips at the first cone to the second.</span>
        </p>
      )}
      {r.moments && <KeyMoments moments={keyMoments(result)} links={r.moments} poses={r.poses} eager />}
      <section className={card}>
        <h2 className="font-display text-2xl leading-tight font-semibold">What to work on</h2>
        <p className="mt-1 text-muted-foreground">{coaching.summary}</p>
        {coaching.priorities.length > 0 && (
          <ol className="mt-2 divide-y border-t">
            {coaching.priorities.map((p, i) => (
              <Priority key={p.title} number={i + 1} {...p} />
            ))}
          </ol>
        )}
      </section>
      <p className="border-t pt-3 text-sm">Stop if something hurts, and tell your coach.</p>
    </div>
  );
}
