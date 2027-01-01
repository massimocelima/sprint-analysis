import {
  bridgeCoach,
  coach,
  dropCoach,
  flyingCoach,
  hopCoach,
  jumpCoach,
  longJumpCoach,
  oneLegCoach,
  repeatCoach,
  shotCoach,
  turnCoach,
} from "./coaching.js";
import { bridgeTargets } from "./bridge.js";
import { dropTargets } from "./drop.js";
import { hopTargets } from "./hop.js";
import { jumpTargets } from "./jump.js";
import { longJumpTargets } from "./longJump.js";
import { oneLegTargets } from "./oneLeg.js";
import { repeatTargets } from "./repeat.js";
import { shotTargets } from "./shot.js";
import { rateSprint } from "./sprintTargets.js";
import { asOf, olderTests } from "./targets.js";
import { turnTargets } from "./turn.js";

// What the older tests say about a fault: does it get better? If not, the coaching gives another drill. Rules, no AI.
// ponytail: the app does not know if the athlete did the drill. Ask after each session if that matters.

const DAY = 24 * 60 * 60 * 1000;
const WAIT = 14; // days: a drill needs this long to work, so a test sooner than this says nothing. Rough guess
const BETTER = 0.2; // the number must come this much nearer to the target. Less can be chance. Rough guess
const MOST = 12; // older tests to look at

const withTargets = (coachOf, targetsOf) => (t, p, opts) => coachOf(t.result, targetsOf(p), opts);
// The coaching of one test of each list: (test, the profile on that day, { equipment, limits, history }).
export const COACHES = {
  recordings: (t, p, opts) => {
    const { result, pictures } = rateSprint(t, p);
    return coach(result, { ...opts, seen: pictures && Math.round((100 * pictures.seen) / pictures.total) });
  },
  flying: (t, p, { history }) => flyingCoach(t.result, p, history),
  jumps: withTargets(jumpCoach, jumpTargets),
  longJumps: withTargets(longJumpCoach, longJumpTargets),
  oneLegs: withTargets(oneLegCoach, oneLegTargets),
  drops: withTargets(dropCoach, dropTargets),
  hops: withTargets(hopCoach, hopTargets),
  turns: withTargets(turnCoach, turnTargets),
  repeats: withTargets(repeatCoach, repeatTargets),
  bridges: withTargets(bridgeCoach, bridgeTargets),
  shots: withTargets(shotCoach, shotTargets),
};

// The history of the faults of a test, for coach(): { "metric side": { tries, stuckDays } }. kind: a key of COACHES.
// list: all tests of this kind, newest first. Only tests with the same side and box count.
export function historyOf(kind, list, test, profile) {
  if (!profile || !list) return {};
  const tests = [test, ...olderTests(list, test).slice(0, MOST)];
  return trends(tests.map((t) => ({ at: t.createdAt, faults: COACHES[kind](t, asOf(profile, t), {}).faults })));
}

const daysFrom = (a, b) => Math.round((b - a) / DAY); // rounded: a day can have 23 hours when the clock changes

// tests: [{ at, faults }], newest first. tries: how many times the fault did not get better with the drill it had.
// stuckDays: for how long it is no better now, or null when it gets better or when it is too soon to know.
// ponytail: a fault that a test could not measure looks fixed, so its history starts again.
export function trends([now, ...older]) {
  const history = {};
  for (const { key, side } of now.faults) {
    const streak = []; // the tests in a row with this fault, oldest first
    for (const { at, faults } of [now, ...older]) {
      const fault = faults.find((f) => f.key === key && f.side === side);
      if (!fault) break;
      streak.unshift({ at, ...fault });
    }
    let [from] = streak; // the test that the next ones must beat
    let [tries, since] = [0, null];
    for (const f of streak.slice(1)) {
      if (f.miss <= (1 - BETTER) * from.miss) [from, since] = [f, null];
      else if (daysFrom(from.at, f.at) >= WAIT) {
        // only a fault in the top 3 had a drill
        if (from.top) [tries, since] = [tries + 1, since ?? from.at];
        from = f;
      }
    }
    if (tries) history[`${key} ${side}`] = { tries, stuckDays: since && daysFrom(since, now.at) };
  }
  return history;
}
