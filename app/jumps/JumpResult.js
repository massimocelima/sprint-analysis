import { Play, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/coachPayload";
import { jumpCoach } from "@/lib/coaching";
import { JUMP_CATEGORIES, JUMP_FIXES, jumpRatings, jumpTargets } from "@/lib/jump";
import { jumpMoments } from "@/lib/moments";
import { FixList, KeyMoments, MetricsTable, NewGoal, Priorities, ResultTabs } from "../acceleration/Results";
import { card, CategoryBars, NumberGroups, ScoreRing } from "../bits";

const cm = (v) => (v == null ? "–" : `${v.toFixed(1)} cm`);
const ms = (s) => (s == null ? "–" : `${Math.round(1000 * s)} ms`);
const BENT = 3; // cm: hips this much lower at the landing than at the take-off = bent legs at the landing
const TABS = { overview: "Overview", fix: "What to fix", metrics: "All metrics", coach: "Coach" };
const section = "font-display text-2xl leading-tight font-semibold";

// Every number of one jump video, for its best jump. result: from analyseJump(). onSeek (optional) jumps the video
// to a time. Tests saved before the newer numbers show "–" for them.
// previous (optional): the test before, for the last column of All metrics.
// moments, poses (optional): links to the pictures of a saved test, and where the body is in them.
// history (optional): what the older tests say about the faults, from historyOf().
export default function JumpResult({ result: r, profile, previous, history, moments, poses, onSeek }) {
  const targets = jumpTargets(profile ?? {});
  const { metrics, categories, overall } = jumpRatings(r, targets);
  const coaching = jumpCoach(r, targets, { equipment: profile?.equipment, limits: profile?.limits, history });
  const own = Object.values(targets).some((t) => t?.own);
  // Bent legs make a jump look higher than it was, so then it is no reason for a higher target.
  const newGoal = !(r.landingDropCm > BENT) && (
    <NewGoal profile={profile} metrics={metrics} keys={["heightCm", "rsiMod"]} />
  );
  // null = the app did not see that part. Tests from before these numbers do not have them at all.
  const missed = [
    (r.depthCm === null || r.kneesIn?.dip === null) && "dip",
    (r.landingDropCm === null || r.kneesIn?.landing === null) && r.depthCm !== null && "landing",
  ].filter(Boolean);
  const knees = (k) => `${fmt(k?.left, "cm")} · ${fmt(k?.right, "cm")}`;
  const groups = [
    [
      "Height",
      "From the time in the air, as a jump mat measures it.",
      [
        ["Best jump", cm(r.heightCm), "Higher is better."],
        ["Time in the air", ms(r.flight), "From the take-off to the landing."],
        [
          "Peak power",
          fmt(r.powerW, "W"),
          r.powerW == null && r.depthCm !== undefined
            ? "Add the body weight to the profile to see this."
            : "From the jump height and the body weight (Sayers). Higher is better.",
        ],
        ["Spread", cm(r.spreadCm), "The best minus the worst jump in this video. Lower = more even jumps."],
      ],
    ],
    [
      "The dip",
      "From the hips, for the best jump.",
      [
        ["Dip depth", fmt(r.depthCm, "cm"), "How far the hips go down before the jump."],
        [
          "Time to take-off",
          ms(r.takeOffSeconds),
          "From the start of the dip to the feet leaving the ground. Lower is better.",
        ],
        [
          "RSI-modified",
          fmt(r.rsiMod, ""),
          "Jump height in m divided by the time to take-off. Higher is better: high, and fast to get there.",
        ],
        ["Down", ms(r.downSeconds), "From the start of the dip to the lowest point."],
        ["Up", ms(r.upSeconds), "From the lowest point to the take-off."],
      ],
    ],
    [
      "Take-off and landing",
      null,
      [
        [
          "Hips at take-off",
          fmt(r.takeOffCm, "cm"),
          "How much higher the hips are than when standing. More = a full push, up onto the toes.",
        ],
        [
          "Landing check",
          fmt(r.landingDropCm, "cm"),
          "How much lower the hips are at the landing than at the take-off. Near 0 is good: straight legs.",
        ],
      ],
    ],
    [
      "Knees: left · right",
      "How far each knee comes inside its ankle, towards the other leg. 0 or less is good: the knee stays over the foot. More = the knee falls inward. Coaches watch this, because it is linked to knee injuries.",
      [
        ["In the dip", knees(r.kneesIn?.dip), "The most, from the start of the dip to the take-off."],
        ["At the landing", knees(r.kneesIn?.landing), "The most, in the first 0.4 s after the landing."],
      ],
    ],
  ];
  const overview = (
    <>
      <section className={`${card} grid items-center gap-8 lg:grid-cols-[auto_1fr_1.3fr] lg:gap-12`}>
        <ScoreRing score={overall} />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
          {[
            ["Best jump", cm(r.heightCm)],
            ["RSI-modified", fmt(r.rsiMod, "")],
            ["Time to take-off", ms(r.takeOffSeconds)],
            ["Peak power", fmt(r.powerW, "W")],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-display text-3xl leading-tight font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <CategoryBars categories={categories} />
      </section>
      {newGoal}
      <div className="space-y-5">
        {moments && <KeyMoments moments={jumpMoments(r, metrics)} links={moments} poses={poses} />}
        {(missed.length > 0 || r.landingDropCm > BENT || r.jumps.length > 1) && (
          <section className={`${card} space-y-2 text-sm`}>
            {missed.length > 0 && (
              <p role="alert" className="flex gap-2">
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
                The app did not see all of the {missed[0]} of the best jump, so some numbers are not shown. The height
                is good. Analyse the video again to get them.
              </p>
            )}
            {r.landingDropCm > BENT && (
              <p role="alert" className="flex gap-2">
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
                The legs were bent at the landing, so the jump looks higher than it was. Land with straight legs.
              </p>
            )}
            {r.jumps.length > 1 && (
              <ol className="space-y-1">
                {r.jumps.map((j, i) => (
                  <li key={j.at} className="flex flex-wrap items-center gap-x-2 tabular-nums">
                    Jump {i + 1}: {cm(j.heightCm)}, {ms(j.flight)} in the air
                    {onSeek && (
                      <Button
                        variant="link"
                        size="sm"
                        className="h-auto p-0"
                        onClick={() => onSeek(Math.max(0, j.at - 1.5))}
                      >
                        <Play /> Watch
                      </Button>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}
        <NumberGroups groups={groups} />
      </div>
    </>
  );
  const panels = {
    overview,
    fix: (
      <>
        {newGoal}
        <section className={card}>
          <h2 className={section}>Know what to fix</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Each number against its target.{" "}
            {own ? "Some targets are the profile's own." : "The targets are rough, from the age and the height."} Set
            your own on the profile page. Open a row to see the fix.
          </p>
          <FixList metrics={metrics} categories={categories} keys={JUMP_CATEGORIES} fixes={JUMP_FIXES} />
        </section>
      </>
    ),
    metrics: (
      <MetricsTable
        metrics={metrics}
        categories={categories}
        keys={JUMP_CATEGORIES}
        previous={previous && { ...previous, metrics: jumpRatings(previous.result, targets).metrics }}
        note="The targets are rough, from the age, the sex, the level and the height. Set your own on the profile page."
      />
    ),
    coach: <Priorities coaching={coaching} profile={profile} />,
  };
  return <ResultTabs tabs={TABS} panels={panels} />;
}
