// From the answer of the AI to the sessions of a plan.
import { placesOf } from "./drills.js";

// How many sessions of each kind a week has. where: "field", "gym" or "both". With both, each training day has a field
// session and a gym session.
export function sessionCounts({ where, sessionsPerWeek }) {
  const days = Math.min(6, Math.max(1, Math.round(Number(sessionsPerWeek)) || 3));
  return { days, field: where === "gym" ? 0 : days, gym: where === "field" ? 0 : days };
}

// weeks: from the AI, [{ week, goal, field: [session], gym: [session] }]. Gives [{ week, goal, sessions }]. Each session has
// its place, only drills that the app knows and that work there, and no drill that the athlete does already on that day.
export function planWeeks(weeks, { days }) {
  return weeks.map(({ week, goal, field = [], gym = [] }) => ({
    week,
    goal,
    sessions: Array.from({ length: days }, (_, i) => {
      const used = new Set();
      const fit = (place, drills = []) =>
        drills.filter(({ name }) => {
          const good = placesOf(name)?.includes(place) && !used.has(name);
          if (good) used.add(name);
          return good;
        });
      const session = (place, s) =>
        s && {
          day: `Day ${i + 1}`,
          ...s,
          place,
          drills: fit(place, s.drills),
          sprints: s.sprints ?? "",
          strength: fit(place, s.strength),
        };
      return [session("field", field[i]), session("gym", gym[i])].filter(Boolean);
    }).flat(),
  }));
}
