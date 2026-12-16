const round = (v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v);

// The numbers the coach model sees: rounded, no video.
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
          value: round(m.value),
          targetLow: round(m.lo),
          targetHigh: round(m.hi),
          score: m.score,
          watchFor: m.issue,
        },
      ]),
    ),
    leftRightDifferencePercent: Object.fromEntries(Object.entries(r.symmetryDetail).map(([k, v]) => [k, round(v)])),
    steps: r.steps.map(({ events, ...s }) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, round(v)]))),
  };
}
