import assert from "node:assert";
import test from "node:test";
import { drillPage } from "./drills.js";
import { EXERCISES, GROUPS } from "./strength.js";

test("each exercise finds its own page, also with other names", () => {
  for (const { name, slug } of EXERCISES) assert.strictEqual(drillPage(name), `/strength/${slug}`, name);
  for (const [name, slug] of [
    ["Back squats", "squat"],
    ["Squat jumps", "jump-squat"],
    ["Split squats", "bulgarian-split-squat"],
    ["RDL", "romanian-deadlift"],
    ["Glute bridge", "hip-thrust"],
    ["KB swings", "kettlebell-swing"],
    ["Russian kettlebell swing", "kettlebell-swing"],
    ["Single-leg RDL", "one-leg-kettlebell-deadlift"],
    ["One-leg Romanian deadlift", "one-leg-kettlebell-deadlift"],
    ["Trap bar deadlift", "deadlift"],
    ["Broad jump", "standing-long-jump"],
    ["Med ball chest throw", "medicine-ball-throw"],
    ["Step-ups", "power-step-up"],
    ["Stick landings", "jump-and-stick"],
    ["Single-leg hop to stick", "one-leg-hop-and-hold"],
    ["One-leg landings", "one-leg-hop-and-hold"],
    ["Jump and hold", "jump-and-stick"],
    ["Lateral bounds", "side-jump-and-hold"],
    ["Skater jumps", "side-jump-and-hold"],
    ["Bounds", "bounding"],
    ["Sliding leg curls", "hamstring-slides"],
    ["Nordic hamstring curl", "nordic-curl"],
    ["Reactive jumps", "rebound-jumps"],
    ["Repeated vertical jumps", "rebound-jumps"],
    ["Monster walks", "lateral-band-walk"],
    ["Band walks", "lateral-band-walk"],
    ["Banded side steps", "lateral-band-walk"],
    ["Copenhagen side planks", "copenhagen-plank"],
    ["One-step shots", "one-step-shot"],
    ["Low driven shots", "low-drive"],
    ["Plant and hold", "plant-and-freeze"],
  ])
    assert.strictEqual(drillPage(name), `/strength/${slug}`, name);
  for (const name of ["B-skip", "Long run"]) assert.strictEqual(drillPage(name), undefined, name);
});

test("each exercise has a known group", () => {
  for (const { name, group } of EXERCISES)
    assert(
      GROUPS.some((g) => g.name === group),
      `${name}: ${group}`,
    );
});

test("the legs and arms are long enough for each picture", () => {
  for (const { name, steps } of EXERCISES)
    for (const { name: step, moment } of steps)
      for (const { hip, lean = 0, feet, hands = [], facing = 0 } of [moment.body, moment.partner].filter(Boolean)) {
        const r = (lean * Math.PI) / 180;
        const shoulder = [hip[0] + 50 * Math.sin(r), hip[1] + 50 * Math.cos(r)];
        const far = ([x, h], [x2, h2]) => Math.hypot(x - x2, h - h2);
        // from the front, each limb starts at its own hip or shoulder: see roots() in app/drills/Picture.js
        const root = ([x, h], half, i) => {
          const out = (i ? -facing : facing) * half;
          return [x + out * Math.cos(r), h - out * Math.sin(r)];
        };
        feet.forEach((foot, i) => {
          const long = far(root(hip, 9, i), foot);
          assert(long < 45.5 + (foot[3] ?? 43), `${name}, ${step}: leg ${long.toFixed(1)}`);
        });
        hands.forEach((hand, i) => {
          const long = far(root(shoulder, 15, i), hand);
          assert(long < 55.5, `${name}, ${step}: arm ${long.toFixed(1)}`);
        });
      }
});
