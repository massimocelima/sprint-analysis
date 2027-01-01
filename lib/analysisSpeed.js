// How fast the app plays a video while it analyses it. Change the numbers here, for each test.
// 1 = as the video plays, 0.5 = half as fast, 2 = two times faster. The browser takes 0.0625 to 16.
// Faster takes less time, but the app sees fewer pictures: a computer looks at about 15 to 20 pictures a second.
//   normal: a video that is not in slow motion. It has few pictures, so play it slowly.
//   fps120, fps240: slow motion at 120 and at 240 pictures a second. The video is slow already.
// Measured with one one-leg jump at 240 fps: 0.25, 1 and 2 gave the same height and hold, and 4 gave 1 cm less.
export const ANALYSIS_SPEED = {
  // Tests with a still camera and few fast steps
  jump: { normal: 0.25, fps120: 0.5, fps240: 1 },
  oneLeg: { normal: 0.25, fps120: 0.5, fps240: 1 },
  drop: { normal: 0.25, fps120: 0.5, fps240: 1 },
  hop: { normal: 0.25, fps120: 0.5, fps240: 1 },
  bridge: { normal: 1, fps120: 2, fps240: 4 }, // one-leg bridge: slow lifts, in a long video
  repeat: { normal: 1, fps120: 2, fps240: 4 }, // repeat sprints: a video of 3 minutes, and only the hips at the cones count
  // Runs and kicks: the foot is on the ground, or at the ball, for a very short time, so these play slower
  sprint: { normal: 0.25, fps120: 0.25, fps240: 0.5 }, // sprint acceleration
  flying: { normal: 0.25, fps120: 0.25, fps240: 0.5 }, // top speed
  505: { normal: 0.25, fps120: 0.25, fps240: 0.5 }, // change of direction
  shot: { normal: 0.25, fps120: 0.25, fps240: 0.5 }, // shooting
  longJump: { normal: 0.25, fps120: 0.5, fps240: 1 }, // standing long jump
  times: { normal: 0.25, fps120: 0.25, fps240: 0.5 }, // sprint times
};

// The play speed for a test. slowMo: how many times slower than real the video is (8 for 240 fps, 4 for 120 fps).
export function analysisSpeed(test, slowMo) {
  const { normal, fps120, fps240 } = ANALYSIS_SPEED[test];
  return slowMo >= 8 ? fps240 : slowMo > 1 ? fps120 : normal;
}
