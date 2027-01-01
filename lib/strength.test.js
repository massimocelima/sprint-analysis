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
      for (const { hip, lean = 0, feet, hands = [] } of [moment.body, moment.partner].filter(Boolean)) {
        const r = (lean * Math.PI) / 180;
        const shoulder = [hip[0] + 50 * Math.sin(r), hip[1] + 50 * Math.cos(r)];
        const far = ([x, h], [x2, h2]) => Math.hypot(x - x2, h - h2);
        for (const foot of feet) assert(far(hip, foot) < 88.5, `${name}, ${step}: leg ${far(hip, foot).toFixed(1)}`);
        for (const hand of hands)
          assert(far(shoulder, hand) < 55.5, `${name}, ${step}: arm ${far(shoulder, hand).toFixed(1)}`);
      }
});
