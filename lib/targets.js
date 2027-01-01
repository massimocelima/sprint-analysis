import { score } from "./sprint.js";

// Shared by the tests with rough targets that a profile can change: the jump and the 505.

const YEAR = 365.25 * 24 * 3600 * 1000;

// The profile on the day of a test, for the targets: the age on that day, and the height and the level that the test keeps.
// A test from before the app kept them has none, so it gets the ones of now. So do the sex and the own targets.
// The tests before this one that it can be compared with: the same side, and for a drop jump the same box. list: newest first.
export const olderTests = (list, { side, boxCm, createdAt }) =>
  list.filter((t) => t.side === side && t.boxCm === boxCm && (!createdAt || t.createdAt < createdAt));

export const asOf = (profile, { createdAt, heightCm, level }) =>
  profile && {
    ...profile,
    on: createdAt,
    heightCm: heightCm ?? profile.heightCm,
    level: level ?? profile.level,
  };

// The age in years on a date, or null when the profile has no date of birth. The day of asOf() goes first.
export const ageOf = (profile, when = new Date()) =>
  profile.dateOfBirth ? ((profile.on ?? when) - new Date(profile.dateOfBirth)) / YEAR : null;

// A target in cm that grows with the body, such as how far ahead a foot lands. lo, hi: for an athlete of 175 cm. No
// height = 175 cm.
export const sized = (profile, lo, hi) => {
  const k = (profile.heightCm || 175) / 175;
  return { lo: Math.round(lo * k), hi: Math.round(hi * k) };
};

// The rough targets { key: { lo, hi, noMin, noMax } | null }, with the profile's own lo or hi (own: { key: { lo, hi } }) on top.
// A target that is not a range is null. own: true when the profile set a part of it.
export function withOwn(rough, own = {}) {
  return Object.fromEntries(
    Object.entries(rough).map(([key, t]) => {
      const o = own?.[key] ?? {};
      const lo = o.lo ?? t?.lo;
      const hi = o.hi ?? t?.hi;
      return [key, lo != null && hi != null && lo < hi ? { ...t, lo, hi, own: o.lo != null || o.hi != null } : null];
    }),
  );
}

// The scores of a result: { metrics: { key: { label, unit, issue, value, lo, hi, own, score } }, categories:
// [{ name, score }], overall }. values: { key: number }. info: { key: { label, unit, issue } }. targets: from withOwn.
export function ratings(values, info, targets, categoryKeys) {
  const metrics = Object.fromEntries(
    Object.entries(info).map(([key, i]) => {
      const v = Number.isFinite(values[key]) ? values[key] : null;
      const t = targets[key];
      return [key, { ...i, ...t, value: v, score: t && score(v, t) }];
    }),
  );
  const mean = (xs) => {
    const v = xs.filter(Number.isFinite);
    return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null;
  };
  const categories = Object.entries(categoryKeys).map(([name, keys]) => ({
    name,
    score: mean(keys.map((k) => metrics[k].score)),
  }));
  return { metrics, categories, overall: mean(categories.map((c) => c.score)) };
}
