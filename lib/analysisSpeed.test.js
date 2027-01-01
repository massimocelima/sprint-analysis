import assert from "node:assert/strict";
import { test } from "node:test";
import { ANALYSIS_SPEED, analysisSpeed } from "./analysisSpeed.js";

test("analysis speed: each test has 3 speeds that a browser can play", () => {
  for (const name of ["sprint", "flying", "505", "shot", "longJump", "bridge", "repeat", "times", "jump", "oneLeg", "drop", "hop"])
    for (const kind of ["normal", "fps120", "fps240"]) {
      const speed = ANALYSIS_SPEED[name]?.[kind];
      assert.ok(speed >= 0.0625 && speed <= 16, `${name} ${kind}: ${speed}. Use a number from 0.0625 to 16.`);
    }
});

test("analysis speed: the slow motion picks the speed", () => {
  const { normal, fps120, fps240 } = ANALYSIS_SPEED.jump;
  assert.deepEqual(
    [1, 2, 4, 8, 10].map((slowMo) => analysisSpeed("jump", slowMo)),
    [normal, fps120, fps120, fps240, fps240],
  );
});
