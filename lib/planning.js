// Dates are text like "2026-12-21": no time and no time zone, so a session never moves to another day.
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const toISO = (d) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
export const fromISO = (iso) => new Date(`${iso}T12:00`); // midday, so a clock change cannot move the day
export function addDays(iso, n) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
const weekdayIndex = (iso) => (fromISO(iso).getDay() + 6) % 7; // Monday = 0
export const weekday = (iso) => WEEKDAYS[weekdayIndex(iso)];
// The first Monday on or after a day.
export const nextMonday = (iso) => addDays(iso, (7 - weekdayIndex(iso)) % 7);

// All the days a month calendar shows: whole weeks from Monday to Sunday. month is "2026-12".
export function monthDays(month) {
  const first = `${month}-01`;
  const start = addDays(first, -weekdayIndex(first));
  const days = [];
  for (let day = start; day.slice(0, 7) <= month || days.length % 7; day = addDays(day, 1)) days.push(day);
  return days;
}
// The week of a day and the week after it, from Monday.
export const twoWeeks = (iso) => Array.from({ length: 14 }, (_, i) => addDays(iso, i - weekdayIndex(iso)));
export function addMonths(month, n) {
  const [y, m] = month.split("-").map(Number);
  return toISO(new Date(y, m - 1 + n, 1)).slice(0, 7);
}

// The same weekday each week, from start to until (both included).
// ponytail: at most 1 year (53 sessions), so one save stays small; make it longer if a coach asks.
export function weekly(start, until) {
  const days = [];
  for (let day = start; day <= until && days.length < 53; day = addDays(day, 7)) days.push(day);
  return days;
}

// The place of a session. An older session, or one that a coach made, can be without a place.
export const PLACES = { field: "Field", gym: "Gym" };

// The training days of a plan week, as ["Day 1", "Day 2"]. A day can have a field session and a gym session.
const planDays = (week) => [...new Set(week.sessions.map((s) => s.day))];
// How many training days a week a plan needs.
export const daysNeeded = (plan) => Math.max(...plan.weeks.map((w) => planDays(w).length));
// Training days with rest between them, for an athlete without fixed days.
export const spreadDays = (n) =>
  [[], ["Mon"], ["Mon", "Thu"], ["Mon", "Wed", "Fri"], ["Mon", "Tue", "Thu", "Fri"]][n] ?? WEEKDAYS.slice(0, n);

// Puts an AI plan on the calendar. Week 1 is the 7 days from start; the days of a week go on its training days,
// in order. days: weekday names, as many as daysNeeded(plan).
export function planSessions(plan, start, days) {
  const sessions = plan.weeks.flatMap((w, wi) => {
    const dates = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(start, wi * 7 + i)).filter((d) => days.includes(weekday(d)));
    const inOrder = planDays(w);
    return w.sessions.map(({ day, place = "", focus, warmup, drills, sprints, strength = [], cooldown }) => ({
      date: dates[inOrder.indexOf(day)],
      place,
      focus,
      warmup,
      drills,
      sprints,
      strength, // [] for a plan from before strength training: the store does not take undefined
      cooldown,
    }));
  });
  sessions.at(-1).retest = plan.retest;
  return sessions;
}

// How much the last session hurt: the answers in the form after a session.
export const PAIN = { none: "No pain", little: "A little", lot: "A lot" };
const PAIN_DAYS = 14; // pain counts for this long, also when a later session did not hurt. Rough guess
const daysBack = (sessions, n, today) => sessions.filter((s) => s.date > addDays(today, -n) && s.date <= today);

// The profile with what the sessions say, for the coaching: the ticks for sore places and the pain of the last 2 weeks go
// with the injuries and limits, and the sessions show which drills were done (see historyOf). sessions: from the store, or undefined.
export function withSessions(profile, sessions, today = toISO(new Date())) {
  if (!profile) return profile;
  const pain = daysBack(sessions ?? [], PAIN_DAYS, today)
    .filter((s) => s.done && s.painWhere && (s.pain === "little" || s.pain === "lot"))
    .map((s) => `${s.pain === "lot" ? "Hurts a lot" : "Hurts a little"}: ${s.painWhere} (session of ${s.date})`);
  // the newest first: the plan cuts a long text at the end
  const sore = profile.sore?.length && `Sore now: ${profile.sore.join(", ")}`;
  return { ...profile, sessions, limits: [...pain.reverse(), sore, profile.limits].filter(Boolean).join(". ") };
}

// The last 4 weeks, for a new plan: { planned, done, effort (the average, or null) }. Null when there was no session.
export function training(sessions, today = toISO(new Date())) {
  const recent = daysBack(sessions, 28, today).filter((s) => s.done || s.date < today); // today is not over yet
  if (!recent.length) return null;
  const efforts = recent.filter((s) => s.done && s.effort).map((s) => s.effort);
  return {
    planned: recent.length,
    done: recent.filter((s) => s.done).length,
    effort: efforts.length ? Math.round((10 * efforts.reduce((a, b) => a + b)) / efforts.length) / 10 : null,
  };
}
