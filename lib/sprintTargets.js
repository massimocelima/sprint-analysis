import { CATEGORIES, TARGETS } from "./sprint.js";
import { ratings, sized, withOwn } from "./targets.js";

// The sprint acceleration targets of a profile. The app rates each sprint with them when it shows it, so a change in the
// profile counts for old sprints too. A saved recording also has scores, from the day it was made: they are not used.

const INFO = Object.fromEntries(
  Object.entries(TARGETS).map(([k, { label, unit, issue }]) => [k, { label, unit, issue }]),
);
// The numbers that a profile can set a target for: all but the pelvis, which is never measured.
export const SPRINT_TARGETS = Object.fromEntries(Object.entries(INFO).filter(([k]) => TARGETS[k].lo != null));

// The end of the step targets that follows the level. Experienced men in field sports have contacts of about 140 ms over
// 10 m (PMC4723183), and sprinters take about 4.1-4.2 steps/s. Boys of different ages take about the same steps/s, so the
// age does not count. The steps between the levels are a guess: tune with your coach. stepLength is × the height.
const BY_LEVEL = {
  Beginner: { contactTime: 200, stepFreq: 3.7, stepLength: 0.55 },
  Representative: { contactTime: 190, stepFreq: 3.9, stepLength: 0.55 },
  Elite: { contactTime: 170, stepFreq: 4.1, stepLength: 0.6 },
};

// { key: { lo, hi, noMin, noMax, own } | null }: the steps from the level, and the height for the step length (null without
// one); the foot placement and the bounce from the height; the body angles the same for all; or the profile's own (sprintTargets).
export function sprintTargets(profile = {}) {
  const level = BY_LEVEL[profile.level] ?? BY_LEVEL.Beginner;
  const metres = (x) => +((x * profile.heightCm) / 100).toFixed(2);
  const rough = Object.fromEntries(
    Object.entries(TARGETS).map(([k, { lo, hi, noMin, noMax }]) => [k, lo == null ? null : { lo, hi, noMin, noMax }]),
  );
  for (const k of ["footPlacement", "verticalOsc"]) Object.assign(rough[k], sized(profile, rough[k].lo, rough[k].hi));
  rough.contactTime.hi = level.contactTime;
  rough.stepFreq.lo = level.stepFreq;
  rough.stepLength = profile.heightCm ? { lo: metres(level.stepLength), hi: metres(TARGETS.stepLength.hi) } : null;
  return withOwn(rough, profile.sprintTargets);
}

// A recording ({ result from analyse(), heightCm }) with the targets and the scores for this profile. The targets use the
// height of the recording. undefined and null stay as they are.
export function rateSprint(recording, profile) {
  if (!recording) return recording;
  const { result, heightCm } = recording;
  const values = Object.fromEntries(Object.entries(result.metrics).map(([k, m]) => [k, m.value]));
  const targets = sprintTargets({ ...profile, heightCm: heightCm ?? profile?.heightCm });
  const rated = ratings(values, INFO, targets, CATEGORIES);
  for (const [k, m] of Object.entries(rated.metrics)) m.sides = result.metrics[k]?.sides ?? null;
  return { ...recording, result: { ...result, ...rated } };
}
