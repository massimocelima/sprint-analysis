import { fromISO, toISO } from "./planning.js";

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
    }));

// One group for each distance and way to time: a stopwatch gives faster times than gates, so they do not mix.
// times: [{ date, metres, seconds, how }]. points: the best of each day, oldest first, for <Chart>.
export function groupTimes(times) {
  const groups = Map.groupBy(times, (t) => `${t.metres} m, ${t.how.toLowerCase()}`);
  return [...groups]
    .map(([name, list]) => {
      const points = [...Map.groupBy(list, (t) => t.date)]
        .map(([date, day]) => ({
          id: date,
          day: true,
          at: fromISO(date),
          value: Math.min(...day.map((t) => t.seconds)),
        }))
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
