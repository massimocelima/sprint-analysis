import assert from "node:assert/strict";
import { test } from "node:test";
import { shows, TEST_PAGES } from "./profile.js";

test("a test that is off hides all its pages, and only these", () => {
  const p = { hiddenTests: ["/acceleration", "/shots"] };
  for (const href of ["/acceleration", "/acceleration/new", "/progress", "/progress/arms", "/shots", "/shots/progress"])
    assert.equal(shows(p, href), false, href);
  for (const href of ["/overview", "/planning", "/jumps", "/jumps/progress"]) assert.equal(shows(p, href), true, href);
});

test("all tests are on for a profile from before the switches", () => {
  for (const [href] of TEST_PAGES) assert.equal(shows({}, href) && shows(undefined, href), true, href);
});
