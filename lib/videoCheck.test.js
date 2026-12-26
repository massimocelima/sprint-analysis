import assert from "node:assert";
import test from "node:test";
import { bodySize, gapsIn, videoProblems } from "./videoCheck.js";

const good = { width: 1920, height: 1080, seconds: 6, fps: 60, slowMo: 1, speed: 0.25, body: 300 };

test("video check: a good video has no problems", () => {
  assert.deepStrictEqual(videoProblems(good), []);
  assert.deepStrictEqual(videoProblems({ ...good, fps: null, body: undefined }), [], "unknown is not a problem");
});

test("video check: each problem has its own warning", () => {
  const one = (change, word) => {
    const found = videoProblems({ ...good, ...change });
    assert.strictEqual(found.length, 1, JSON.stringify(change));
    assert.match(found[0], word);
  };
  one({ width: 1080, height: 1920 }, /upright/);
  one({ width: 854, height: 480 }, /480 px high/);
  one({ fps: 33.4 }, /Only 30 pictures/); // a short count is a little off
  one({ body: null }, /No athlete/);
  one({ body: 90 }, /about 90 px tall/);
  one({ seconds: 95 }, /about 7 minutes/);
  one({ seconds: 95, speed: 0.5 }, /about 4 minutes/);
});

test("video check: a jump video can be upright and long, but not blurry", () => {
  const jump = { ...good, width: 1080, height: 1920, seconds: 77, jump: true };
  assert.deepStrictEqual(videoProblems(jump), []);
  assert.strictEqual(videoProblems({ ...jump, width: 480, height: 854 }).length, 1);
  assert.match(videoProblems({ ...jump, minFps: 100 })[0], /Only 60 pictures.*Film in slow motion/, "a drop jump");
  assert.deepStrictEqual(videoProblems({ ...jump, minFps: 100, fps: 30, slowMo: 4 }), []);
});

test("video check: the parts that the app did not see", () => {
  const times = [0.1, 0, 0.05, 0.4, 0.45];
  assert.deepStrictEqual(gapsIn(times), [{ from: 0.1, to: 0.4 }]);
  assert.deepStrictEqual(gapsIn(times, 8), [], "in slow motion it is only a short time");
});

test("video check: slow motion counts as more pictures per second", () => {
  assert.deepStrictEqual(videoProblems({ ...good, fps: 30, slowMo: 8 }), []);
  assert.deepStrictEqual(videoProblems({ ...good, fps: 57 }), [], "57 is 60");
});

test("video check: the body size uses only the joints that are seen", () => {
  const points = [
    { x: 0, y: 100, v: 0.9 },
    { x: 0, y: 400, v: 0.9 },
    { x: 0, y: 900, v: 0.1 }, // not seen
  ];
  assert.strictEqual(bodySize(points), 300);
  assert.strictEqual(bodySize([{ x: 0, y: 5, v: 0 }]), null);
});
