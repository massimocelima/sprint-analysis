// Digits after the point, for the screen and for the AI. Units that are not here get whole numbers.
export const DIGITS = { m: 2, s: 2, "steps/s": 1, "m/s": 1, "m/s²": 1, "°/step": 1, "": 2 }; // "": a ratio, as RSI
export function fmt(v, unit) {
  if (v == null) return "–";
  const d = DIGITS[unit] ?? 0;
  const n = (Number(v.toFixed(d)) || 0).toFixed(d); // no "-0"
  return unit === "°" ? `${n}°` : `${n} ${unit}`.trim();
}

const STEP_UNITS = { stepTime: "s", stepLength: "m", speed: "m/s" }; // the rest of a step is in °, cm or ms

const round = (v, unit) => (typeof v === "number" ? Number(v.toFixed(DIGITS[unit] ?? 0)) || 0 : v); // no -0

// The numbers that the AI sees for the plan: no video, and rounded as on the screen, because it copies them into its text.
export function coachPayload(r, heightCm, pictures) {
  return {
    trackingQuality: {
      picturesSeenPercent: pictures && Math.round((100 * pictures.seen) / pictures.total),
      fullyMeasuredSteps: r.steps.filter((s) => s.contactTime != null).length,
      armsLeftOutBecauseHidden: r.hiddenArms,
      legsHardToSee: r.hiddenLegs,
    },
    athleteHeightCm: heightCm,
    phase: "Acceleration, first 10 m, side-on video",
    overallScore: r.overall,
    categories: r.categories,
    metrics: Object.fromEntries(
      Object.entries(r.metrics).map(([k, m]) => [
        k,
        {
          label: m.label,
          unit: m.unit,
          value: round(m.value, m.unit),
          targetLow: round(m.lo, m.unit),
          targetHigh: round(m.hi, m.unit),
          score: m.score,
          watchFor: m.issue,
        },
      ]),
    ),
    leftRightDifferencePercent: Object.fromEntries(Object.entries(r.symmetryDetail).map(([k, v]) => [k, round(v)])),
    steps: r.steps.map(({ events, ...s }) =>
      Object.fromEntries(Object.entries(s).map(([k, v]) => [k, round(v, STEP_UNITS[k])])),
    ),
  };
}
