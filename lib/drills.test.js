import assert from "node:assert";
import { existsSync } from "node:fs";
import test from "node:test";
import { DRILL_GROUPS, groupOfPage } from "./drillGroups.js";
import { ALL, DRILLS, drillPage } from "./drills.js";
import drills from "./drills.json" with { type: "json" };
import { TARGETS } from "./sprint.js";
import { EXERCISES } from "./strength.js";

test("a drill name finds its page, other drills do not", () => {
  for (const name of [
    "Mini-hurdle walk-through",
    "Mini hurdle walk through",
    "mini-hurdle walkthrough",
    "Cone walk-through",
    "Mini hurdles walk-over",
  ])
    assert.strictEqual(drillPage(name), "/drills/mini-hurdle-walk-through", name);
  for (const name of ["Wall-lean knee drive", "Wall lean knee drives", "Wall lean march", "Wall drive", "Wall march"])
    assert.strictEqual(drillPage(name), "/drills/wall-lean-knee-drive", name);
  for (const name of ["A-skip", "A skips", "a-skip"]) assert.strictEqual(drillPage(name), "/drills/a-skip", name);
  for (const name of ["Snap-down", "Snap downs", "Snapdown drill", "Two-foot snap-down"])
    assert.strictEqual(drillPage(name), "/drills/snap-down", name);
  for (const [name, slug] of [
    ["Seated arm swings", "arm-swings"],
    ["A-marches", "a-march"],
    ["Ankle dribbles", "ankle-dribbles"],
    ["Falling start", "falling-starts"],
    ["Uphill sprints", "hill-sprints"],
    ["Sled push", "sled-pushes"],
    ["A-runs", "a-run"],
    ["High knees", "a-run"],
    ["A-skip to A-run", "a-skip"],
    ["Light sled sprints", "sled-sprints"],
    ["Sled-resisted sprint", "sled-sprints"],
    ["Resisted sprints (sled or partner)", "sled-sprints"],
    ["One-leg bounds", "single-leg-bounds"],
    ["Straight-leg bounds", "straight-leg-bounds"],
    ["Straight leg runs", "straight-leg-bounds"],
    ["Stop and turn", "stop-and-turn"],
    ["Sprint and stop", "sprint-and-stop"],
    ["sprint-and-stop", "sprint-and-stop"],
    ["Deceleration drills", "sprint-and-stop"],
    ["Fast leg", "fast-leg"],
    ["fast-leg drills", "fast-leg"],
    ["Single-leg cycling", "fast-leg"],
    ["stop-and-turn", "stop-and-turn"],
    ["Stop-and-go", "stop-and-turn"],
    ["505 turns", "stop-and-turn"],
    ["Flying sprint", "flying-sprints"],
    ["Flying 20s", "flying-sprints"],
    ["Lateral shuffle to sprint", "side-shuffle-and-go"],
  ])
    assert.strictEqual(drillPage(name), `/drills/${slug}`, name);
  for (const name of ["Wicket jog-through", "Cone jog through", "Mini-hurdle jog"])
    assert.strictEqual(drillPage(name), "/drills/wicket-jog-through", name);
  for (const name of ["Wicket runs", "Wicket run-throughs", "Mini-hurdle runs"])
    assert.strictEqual(drillPage(name), "/drills/wicket-runs", name);
  for (const name of ["Quick-step line drill", "Quick steps over lines", "Line quick-steps"])
    assert.strictEqual(drillPage(name), "/drills/quick-step-line-drill", name);
  for (const name of ["Wicket acceleration runs", "Cone accelerations"])
    assert.strictEqual(drillPage(name), "/drills/wicket-acceleration-runs", name);
  for (const name of ["Wall-lean acceleration", "Wall accelerations"])
    assert.strictEqual(drillPage(name), "/drills/wall-lean-acceleration", name);
  for (const name of ["Resisted start with band", "Band-resisted starts", "Banded start"])
    assert.strictEqual(drillPage(name), "/drills/resisted-start-with-band", name);
  for (const name of [
    "B-skip",
    "Wall sit",
    "Mini-hurdle hops",
    "Quick feet",
    "Line hops",
    "Do a run",
    "Band-resisted sprints",
    "Single-leg snap-down",
    "",
  ])
    assert.strictEqual(drillPage(name), undefined, name);
});

test("each drill in the list finds its own page", () => {
  for (const { title, href } of DRILLS) assert.strictEqual(drillPage(title), href, title);
});

test("each drill has a page, and metrics that the app knows", () => {
  for (const { slug, type, metrics } of drills) {
    assert.ok(
      type === "strength"
        ? EXERCISES.some((e) => e.slug === slug)
        : existsSync(new URL(`../app/drills/${slug}/page.js`, import.meta.url)),
      slug,
    );
    assert.ok(metrics.length, slug);
    for (const key of metrics) assert.ok(TARGETS[key], `${slug}: ${key}`);
  }
});

test("each drill is in one group, and no group has the address of a drill", () => {
  assert.deepStrictEqual(DRILL_GROUPS.flatMap((g) => g.drills).sort(), drills.map((d) => d.slug).sort());
  for (const { slug, href } of DRILL_GROUPS) {
    assert.ok(!drills.some((d) => d.slug === slug), slug);
    assert.strictEqual(groupOfPage(href), undefined, slug);
  }
  assert.strictEqual(groupOfPage("/strength/jump-squat").slug, "plyometrics");
});

test("each drill and exercise says what it helps", () => {
  for (const { title, areas } of DRILLS) assert.ok(areas.length, title);
  for (const { name, areas } of EXERCISES) assert.ok(areas.length, name);
});

test("each example video is a YouTube link with a title, a maker and a length", () => {
  for (const { title, video } of ALL.filter((d) => d.video)) {
    assert.match(video.href, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/, title);
    assert.ok(video.title && video.by && video.length, title);
  }
});
