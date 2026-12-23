import { fromISO, toISO } from "./planning.js";
import { score } from "./sprint.js";
import { ageOf, withOwn } from "./targets.js";

export const DISTANCES = [10, 20, 30, 40, 60]; // m, from a still start
export const HOW = ["Stopwatch", "Timing gates"];
// Outside these, the time is a typing mistake: faster than 11 m/s from a still start, or slower than a walk.
export const limits = (metres) => ({ min: Math.ceil((100 * metres) / 11) / 100, max: metres / 2 });

// The 10 m times that the app measured between two cones, in the same form as a typed time.
export const videoTimes = (recordings) =>
  recordings
    .filter((r) => r.result.cones?.seconds)
    .map((r) => ({
      id: r.id,
      recordingId: r.id,
      date: toISO(r.createdAt),
      metres: 10,
      seconds: r.result.cones.seconds,
      how: "Video",
      level: r.level,
    }));

// One group for each distance and way to time: a stopwatch gives faster times than gates, so they do not mix.
// times: [{ date, metres, seconds, how, level }]. points: the best of each day, oldest first, for <Chart>.
export function groupTimes(times) {
  const groups = Map.groupBy(times, (t) => `${t.metres} m, ${t.how.toLowerCase()}`);
  return [...groups]
    .map(([name, list]) => {
      const points = [...Map.groupBy(list, (t) => t.date)]
        .map(([date, day]) => {
          const { seconds, level } = day.reduce((a, b) => (b.seconds < a.seconds ? b : a));
          return { id: date, day: true, at: fromISO(date), value: seconds, level };
        })
        .sort((a, b) => a.at - b.at);
      const best = points.reduce((a, b) => (b.value < a.value ? b : a));
      return { name, metres: list[0].metres, how: list[0].how, points, best };
    })
    .sort((a, b) => a.metres - b.metres || a.how.localeCompare(b.how));
}

// How the newest day compares with the first. null with one day.
export function sinceFirstDay(points) {
  if (points.length < 2) return null;
  const change = Number((points.at(-1).value - points[0].value).toFixed(2));
  return change
    ? `${Math.abs(change).toFixed(2)} s ${change < 0 ? "faster" : "slower"} than on the first day`
    : "Same as on the first day";
}

// The times that have a target, one for each distance. The 5 m time comes only from a video. A target is { lo, hi } in s.
const OF_30 = { 5: 0.24, 10: 0.42, 20: 0.715, 30: 1, 40: 1.285, 60: 1.84 }; // the time as a part of the 30 m time
export const TIME_TARGETS = Object.fromEntries(
  Object.keys(OF_30).map((metres) => [`m${metres}`, { label: `${metres} m`, unit: "s" }]),
);
// Rough 30 m times [lo, hi] up to this age, for Male and Female. Lower is better; lo is very fast. From times with timing
// gates and a standing start: boys about 4.7 s at 13 years, 4.5 s at 14 and 4.4 s at 15 (rugby, in a review by Carron
// 2023); girls and women in top English clubs 4.85 s at 13 years, 4.6 s at 17 and 4.5 s as adults (LJMU centiles), and in
// a Spanish club 5.2 s at 13 to 5.0 s at 17 (Mainer-Pardos 2021). The youngest ages and males over 15 are a guess: tune with
// your coach.
const BY_AGE = [
  [11, { Male: [5.05, 5.6], Female: [5.15, 5.75] }],
  [13, { Male: [4.65, 5.1], Female: [4.95, 5.45] }],
  [15, { Male: [4.45, 4.9], Female: [4.85, 5.3] }],
  [17, { Male: [4.3, 4.75], Female: [4.75, 5.2] }],
  [Infinity, { Male: [4.2, 4.65], Female: [4.65, 5.1] }],
];
const BY_LEVEL = { Representative: 0.97, Elite: 0.94 }; // the time times this

// The targets for a profile, from the age, the sex and the level; or the profile's own (timeTargets). when: the date for
// the age. ponytail: a stopwatch gives faster times than gates, but it gets the same targets.
export function timeTargets(profile = {}, when = new Date()) {
  const [, bySex] = BY_AGE.find(([max]) => (ageOf(profile, when) ?? 99) < max + 1); // no age = an adult
  const [lo, hi] = bySex[profile.sex] ?? [bySex.Male[0], bySex.Female[1]]; // no sex = both
  const s = (time, part) => +(time * part * (BY_LEVEL[profile.level] ?? 1)).toFixed(2);
  const rough = Object.entries(OF_30).map(([m, part]) => [`m${m}`, { lo: s(lo, part), hi: s(hi, part), noMin: true }]);
  return withOwn(Object.fromEntries(rough), profile.timeTargets);
}

// One time against its target: { label, unit, value, lo, hi, noMin, own, score }. targets: from timeTargets().
export function timeRating({ metres, seconds }, targets) {
  const key = `m${metres}`;
  const t = targets[key];
  return { ...TIME_TARGETS[key], ...t, value: seconds, score: t ? score(seconds, t) : null };
}
