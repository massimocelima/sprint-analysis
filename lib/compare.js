import { fmt } from "./coachPayload.js";
import { CATEGORIES } from "./sprint.js";

// better, worse or same, from two scores out of 100. null when one is missing.
export function change(before, after) {
  if (before == null || after == null) return null;
  return after > before ? "better" : after < before ? "worse" : "same";
}

// Two results of analyse(), the older first. The metrics by category, as in "All metrics", with what changed.
// The score says better or worse: a number can go up and be worse, such as a longer ground contact.
export function compareMetrics(before, after) {
  return Object.entries(CATEGORIES).map(([name, keys]) => ({
    name,
    before: before.categories.find((c) => c.name === name)?.score ?? null,
    after: after.categories.find((c) => c.name === name)?.score ?? null,
    metrics: keys
      .filter((key) => after.metrics[key]?.lo != null) // pelvis is never measured
      .map((key) => {
        const [b, a] = [before.metrics[key], after.metrics[key]];
        // from the numbers on the screen, so 7.6 → 7.4 cm is "8 cm, 7 cm, −1 cm"; the same number is the same,
        // even if the score moved a little
        const shown = (v) => parseFloat(fmt(v, a.unit));
        const diff = b?.value != null && a.value != null ? shown(a.value) - shown(b.value) : null;
        const same = diff === 0;
        return {
          key,
          label: a.label,
          unit: a.unit,
          before: b?.value ?? null,
          after: a.value,
          beforeScore: b?.score ?? null,
          afterScore: a.score,
          diff: diff == null || same ? null : `${diff > 0 ? "+" : "−"}${fmt(Math.abs(diff), a.unit)}`,
          change: same ? "same" : change(b?.score, a.score),
        };
      }),
  }));
}
