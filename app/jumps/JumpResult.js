import { card } from "../bits";

const cm = (v) => `${v.toFixed(1)} cm`;
const ms = (s) => `${Math.round(1000 * s)} ms`;

// The numbers of one jump video. result: from analyseJump(). onSeek (optional) jumps the video to a time.
export default function JumpResult({ result: r, onSeek }) {
  return (
    <section className={`${card} space-y-4`}>
      <h2 className="font-display text-2xl leading-tight font-semibold">Jump</h2>
      <dl className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1">
          <dt className="text-sm font-medium">Best jump</dt>
          <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{cm(r.heightCm)}</dd>
          <dd className="text-sm text-muted-foreground">From the time in the air, as a jump mat measures it.</dd>
        </div>
        <div className="space-y-1">
          <dt className="text-sm font-medium">Time in the air</dt>
          <dd className="font-display text-4xl leading-none font-semibold tabular-nums">{ms(r.flight)}</dd>
          <dd className="text-sm text-muted-foreground">From the take-off to the landing.</dd>
        </div>
      </dl>
      {r.jumps.length > 1 && (
        <ol className="space-y-1 text-sm">
          {r.jumps.map((j, i) => (
            <li key={j.at} className="tabular-nums">
              Jump {i + 1}: {cm(j.heightCm)}, {ms(j.flight)} in the air
              {onSeek && (
                <>
                  {" · "}
                  <button type="button" onClick={() => onSeek(j.at)} className="text-primary hover:underline">
                    show
                  </button>
                </>
              )}
            </li>
          ))}
        </ol>
      )}
      <p className="text-sm text-muted-foreground">
        Bent legs at the landing make the time in the air longer, so the jump looks higher than it was. Land with
        straight legs.
      </p>
    </section>
  );
}
