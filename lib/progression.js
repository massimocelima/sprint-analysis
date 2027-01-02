import { ALL, drillPage } from "./drills.js";
import { addDays, toISO } from "./planning.js";
import { safeFor, soreIn } from "./profile.js";
import { EXERCISES } from "./strength.js";

// Makes the drills of a new plan harder or easier, from what the athlete did in the last 4 weeks. Rules, no AI: the AI
// only writes the plan with them.

const DAYS = 28;
const HARD = 8; // effort from 1 to 10: from here, a session was too hard to add more. Rough guess
const READY = 3; // easy enough this many times in a row = time for the next drill. Rough guess

// The sprint drills: [easier, harder], the nearest steps on their pages that have a page too. null = none: then only the
// dose changes. The strength exercises have theirs in strength.js.
const STEPS = {
  "arm-swings": [null, "a-march"],
  "a-march": [null, "a-skip"],
  "a-skip": ["a-march", "a-run"],
  "a-run": ["a-skip", "wicket-runs"],
  "ankle-dribbles": ["a-march", "wicket-runs"],
  "quick-step-line-drill": [null, null],
  "fast-leg": ["a-skip", "wicket-runs"],
  "straight-leg-bounds": ["a-skip", "wicket-runs"],
  "mini-hurdle-walk-through": [null, "wicket-jog-through"],
  "wicket-jog-through": ["mini-hurdle-walk-through", "wicket-runs"],
  "wicket-acceleration-runs": ["wicket-jog-through", null],
  "wicket-runs": ["wicket-jog-through", null],
  "flying-sprints": ["wicket-runs", null],
  "wall-lean-knee-drive": [null, "falling-starts"],
  "wall-lean-acceleration": ["wall-lean-knee-drive", "falling-starts"],
  "falling-starts": ["wall-lean-knee-drive", "resisted-start-with-band"],
  "hill-sprints": [null, "sled-pushes"],
  "resisted-start-with-band": ["falling-starts", "sled-sprints"],
  "sled-sprints": ["falling-starts", "sled-pushes"],
  "sled-pushes": ["wall-lean-knee-drive", null],
  "single-leg-bounds": ["bounding", null],
  "snap-down": [null, "jump-and-stick"],
  "side-shuffle-and-go": ["quick-step-line-drill", "stop-and-turn"],
  "sprint-and-stop": ["snap-down", "stop-and-turn"],
  "stop-and-turn": ["sprint-and-stop", null],
};

// The easier and the harder drill, as items of ALL, or undefined. slug: of a drill or an exercise.
export function stepsOf(slug) {
  if (STEPS[slug]) return STEPS[slug].map((s) => ALL.find((d) => d.slug === s));
  const { easier, harder } = EXERCISES.find((e) => e.slug === slug);
  return [easier, harder].map((step) => {
    const d = ALL.find((x) => x.href === drillPage(step[0]));
    return d?.slug === slug ? undefined : d; // "One-leg hip thrust" has no page of its own
  });
}

// Each drill of the last 4 weeks: [{ drill, planned, done, dose, effort, move, to }], the last one first.
// move: "harder" (to: the next drill), "more" (the same drill, a little more), "same", or "easier" (to: an easier drill,
// or null = the same drill, less), or "stop": it loads a sore place. profile: from withSessions(), for the equipment and the injuries.
// ponytail: the effort and the pain are of the session, not of one drill. Ask for each drill if that is too rough.
export function progression(sessions, profile, today = toISO(new Date())) {
  const recent = sessions
    .filter((s) => s.date > addDays(today, -DAYS) && (s.date < today || (s.done && s.date === today)))
    .sort((a, b) => b.date.localeCompare(a.date));
  const uses = new Map(); // drill -> its sessions, newest first
  for (const s of recent) {
    for (const { name, dose } of [...(s.drills ?? []), ...(s.strength ?? [])]) {
      const drill = ALL.find((d) => d.href === drillPage(name));
      if (!drill) continue; // the app does not know it
      if (!uses.has(drill)) uses.set(drill, []);
      uses.get(drill).push({ dose, done: s.done, effort: s.effort, hurts: s.pain === "little" || s.pain === "lot" });
    }
  }
  const sore = soreIn(profile?.limits);
  const fits = (d) =>
    d &&
    safeFor(d, sore) &&
    (!d.equipment || d.equipment.some((e) => profile?.equipment?.includes(e)));

  return [...uses].map(([drill, all]) => {
    const done = all.filter((u) => u.done);
    const [last] = done;
    const [easier, harder] = stepsOf(drill.slug);
    const fine = (u) => u.effort && u.effort < HARD && !u.hurts;
    let [move, to] = ["same", null];
    if (!safeFor(drill, sore)) move = "stop";
    else if (last?.hurts) [move, to] = ["easier", fits(easier) ? easier.title : null];
    else if (last && fine(last) && done.length * 2 >= all.length) {
      const ready = done.length >= READY && done.slice(0, READY).every(fine) && fits(harder);
      [move, to] = ready ? ["harder", harder.title] : ["more", null];
    }
    return {
      drill: drill.title,
      planned: all.length,
      done: done.length,
      dose: (last ?? all[0]).dose || null,
      effort: last?.effort ?? null,
      move,
      to,
    };
  });
}
