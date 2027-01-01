import { BRIDGE_FIXES, BRIDGE_TARGETS } from "./bridge.js";
import { drillsFor } from "./coaching.js";
import { DROP_FIXES, DROP_TARGETS } from "./drop.js";
import { FLYING_FIXES, FLYING_TARGETS } from "./flying.js";
import { HOP_FIXES, HOP_TARGETS } from "./hop.js";
import { JUMP_FIXES, JUMP_TARGETS } from "./jump.js";
import { LONG_JUMP_FIXES, LONG_JUMP_TARGETS } from "./longJump.js";
import { ONE_LEG_FIXES, ONE_LEG_TARGETS } from "./oneLeg.js";
import { REPEAT_FIXES, REPEAT_TARGETS } from "./repeat.js";
import { SHOT_FIXES, SHOT_TARGETS } from "./shot.js";
import { FIXES, TARGETS } from "./sprint.js";
import { KINDS } from "./topThree.js";
import { TURN_FIXES, TURN_TARGETS } from "./turn.js";

const RULES = {
  recordings: [TARGETS, FIXES],
  jumps: [JUMP_TARGETS, JUMP_FIXES],
  longJumps: [LONG_JUMP_TARGETS, LONG_JUMP_FIXES],
  oneLegs: [ONE_LEG_TARGETS, ONE_LEG_FIXES],
  drops: [DROP_TARGETS, DROP_FIXES],
  hops: [HOP_TARGETS, HOP_FIXES],
  flying: [FLYING_TARGETS, FLYING_FIXES],
  turns: [TURN_TARGETS, TURN_FIXES],
  repeats: [REPEAT_TARGETS, REPEAT_FIXES],
  bridges: [BRIDGE_TARGETS, BRIDGE_FIXES],
  shots: [SHOT_TARGETS, SHOT_FIXES],
};
const WHEN = { low: "Too low", high: "Too high" };

// The metrics of each test with the drills for them, for the Metrics page: the same drills as in the coaching, best first.
// [{ id, name, metrics: [{ key, label, issue, groups: [{ when, drills }] }] }]. No groups = no drill yet.
export const METRICS = KINDS.map(([kind, id, name]) => {
  const [targets, fixes] = RULES[kind];
  return {
    id,
    name,
    metrics: Object.entries(fixes).map(([key, sides]) => {
      const groups = Object.keys(sides)
        .map((side) => ({ when: WHEN[side], drills: drillsFor(key, side, fixes, kind === "recordings") }))
        .filter((g) => g.drills.length);
      const [a, b] = groups.map((g) => g.drills.map((d) => d.slug).join());
      return {
        key,
        label: targets[key].label,
        issue: targets[key].issue,
        groups: a && a === b ? [{ when: "Too low or too high", drills: groups[0].drills }] : groups,
      };
    }),
  };
});
