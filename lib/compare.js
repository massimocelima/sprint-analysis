import { fmt } from "./coachPayload.js";
import { CATEGORIES } from "./sprint.js";

// better, worse or same, from two scores out of 100. null when one is missing.
export function change(before, after) {
  if (before == null || after == null) return null;
  return after > before ? "better" : after < before ? "worse" : "same";
}

const shown = (v, unit) => parseFloat(fmt(v, unit)); // the number on the screen

// better, worse or same, from the value of a metric before and the metric now: { value, unit, lo, hi, noMin, noMax }.
// With one limit, more (or less) is always better. Else nearer to the target is better, and two numbers in it are the same.
export function changeOf(before, now) {
  if (before == null || now?.value == null || now.lo == null) return null;
  const [b, a] = [shown(before, now.unit), shown(now.value, now.unit)];
  const off = (v) =>
    now.noMax ? -v : now.noMin ? v : Math.max(shown(now.lo, now.unit) - v, v - shown(now.hi, now.unit), 0);
  return change(-off(b), -off(a));
}

// How much a metric moved since the value before, as on the screen: "+30 ms". null when it is the same or not measured.
// From the numbers on the screen, so 7.6 → 7.4 cm is "8 cm, 7 cm, −1 cm".
export function diffOf(before, now) {
  if (before == null || now?.value == null) return null;
  const d = shown(now.value, now.unit) - shown(before, now.unit);
  return d ? `${d > 0 ? "+" : "−"}${fmt(Math.abs(d), now.unit)}` : null;
}

// Two results of analyse(), the older first. The metrics by category, as in "All metrics", with what changed.
export function compareMetrics(before, after) {
  return Object.entries(CATEGORIES).map(([name, keys]) => ({
    name,
    before: before.categories.find((c) => c.name === name)?.score ?? null,
    after: after.categories.find((c) => c.name === name)?.score ?? null,
    metrics: keys
      .filter((key) => after.metrics[key]?.lo != null) // pelvis is never measured
      .map((key) => {
        const [b, a] = [before.metrics[key], after.metrics[key]];
        return {
          key,
          label: a.label,
          unit: a.unit,
          before: b?.value ?? null,
          after: a.value,
          diff: diffOf(b?.value, a),
          change: changeOf(b?.value, a),
        };
      }),
  }));
}
