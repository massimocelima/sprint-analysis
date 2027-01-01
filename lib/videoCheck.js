// A quick look at a new video, before the analysis: what can make the numbers rough, or give none.
export const MIN_BODY = 150; // px: a smaller athlete gives unsure joint positions
export const MIN_FPS = 50; // real pictures per second: fewer give coarse contact times. The drop jump needs more.
const MAX_WAIT = 120; // s that the analysis takes
const RATES = [24, 25, 30, 50, 60, 120, 240]; // what cameras film at

// A count of pictures over less than a second is a few % off: 33 is 30.
export const commonRate = (fps) => RATES.find((r) => Math.abs(fps - r) <= r * 0.15) ?? Math.round(fps);

const GAP = 0.1; // s, real time: a longer time without a picture can hide a part of the movement

// The parts of a video that the app did not see: [{ from, to }]. times: the video times of the pictures that it saw.
export function gapsIn(times, slowMo = 1) {
  const ts = times.toSorted((a, b) => a - b);
  return ts.slice(1).flatMap((to, i) => (to - ts[i] > GAP * slowMo ? [{ from: ts[i], to }] : []));
}

// The athlete's size in px: from the highest to the lowest joint, or from side to side when the body lies. points: [{ x, y, v }] in video px.
export function bodySize(points) {
  const seen = points.filter((q) => q.v == null || q.v > 0.5);
  const long = (vs) => Math.max(...vs) - Math.min(...vs);
  return seen.length ? Math.max(long(seen.map((q) => q.x)), long(seen.map((q) => q.y))) : null;
}

// width, height: the picture in px. seconds: the length. fps: pictures per second as it plays, null if unknown.
// slowMo: the slow-motion factor. speed: how fast the analysis plays the video, see analysisSpeed.js. body: the athlete's size in px, null if nobody was found, undefined if unknown.
// jump: a jump, drop jump or hop test. The athlete stays in one place, so an upright video is good, and a few jumps with rests in slow
// motion make a long video, so that is normal.
// long: a test with a long video, such as the repeat sprints.
export function videoProblems({ width, height, seconds, fps, slowMo, speed, body, jump, long, minFps = MIN_FPS }) {
  const side = Math.min(width, height);
  const real = fps && commonRate(fps) * slowMo;
  return [
    !jump &&
      height > width &&
      "The video is upright. Hold the phone sideways, so the athlete runs across the whole picture.",
    side < 720 && `The picture is only ${side} px high. Film in HD (1080p) or better, so the joints are sharp.`,
    real &&
      real < minFps &&
      `Only ${real} pictures per second, so the times are rough. Film ${minFps > 60 ? "" : "at 60 fps, or "}in slow motion and set the ${minFps > 60 ? "video speed" : "slow-motion factor"}.`,
    body === null &&
      "No athlete was found in the middle of the video. Check that the whole body is in the picture, and that the light is good.",
    body != null &&
      body < MIN_BODY &&
      `The athlete is small in the picture: about ${Math.round(body)} px tall. Stand closer, so the athlete is at least ${MIN_BODY} px tall, or film in a higher resolution.`,
    !jump &&
      !long &&
      seconds / speed > MAX_WAIT &&
      `The video is ${Math.round(seconds)} s long, so the analysis takes about ${Math.ceil(seconds / speed / 60)} minutes. Cut it to the part you need first.`,
  ].filter(Boolean);
}
