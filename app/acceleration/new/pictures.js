import { SIDES } from "@/lib/sprint";

const SIZE = 480; // px, square
const LINES = [
  ["shoulder", "elbow"],
  ["elbow", "wrist"],
  ["shoulder", "hip"],
  ["hip", "knee"],
  ["knee", "ankle"],
  ["ankle", "heel"],
  ["heel", "toe"],
  ["toe", "ankle"],
];
const seek = (video, time) =>
  new Promise((done, fail) => {
    video.addEventListener("seeked", done, { once: true });
    video.addEventListener("error", fail, { once: true });
    video.currentTime = time;
  });

// One JPEG for each moment: a square around the athlete with the body lines, from the video on the page.
// frames: the frames that analyse() got. moments: from keyMoments(). Returns { [key]: Blob }.
export async function takePictures(video, frames, moments) {
  video.pause();
  const canvas = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
  const ctx = canvas.getContext("2d");
  const pictures = {};
  for (const m of moments) {
    const i = frames.findIndex((f) => f.t >= m.time);
    const { t, p } = frames[i];
    // a little after the frame's start: some browsers show the frame before when the time is exactly on it
    await seek(video, t + Math.min(0.004, ((frames[i + 1]?.t ?? t + 0.008) - t) / 2));
    const body = Object.values(SIDES).flatMap((s) => Object.values(s).map((j) => p[j]));
    const xs = body.map((q) => q.x);
    const ys = body.map((q) => q.y);
    const size = 1.3 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    const [x0, y0] = [(Math.min(...xs) + Math.max(...xs) - size) / 2, (Math.min(...ys) + Math.max(...ys) - size) / 2];
    const at = (q) => [((q.x - x0) * SIZE) / size, ((q.y - y0) * SIZE) / size];
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.drawImage(video, x0, y0, size, size, 0, 0, SIZE, SIZE);
    // one colour: the pose model can swap left and right in one frame, and analyse() fixes that only in its own copy
    ctx.lineCap = "round";
    for (const [width, colour] of [
      [9, "rgba(0,0,0,0.5)"],
      [5, "#fff"],
    ]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = colour;
      ctx.beginPath();
      for (const side of Object.values(SIDES)) {
        for (const [a, b] of LINES) {
          ctx.moveTo(...at(p[side[a]]));
          ctx.lineTo(...at(p[side[b]]));
        }
      }
      for (const part of ["shoulder", "hip"]) {
        ctx.moveTo(...at(p[SIDES.left[part]]));
        ctx.lineTo(...at(p[SIDES.right[part]]));
      }
      ctx.stroke();
    }
    pictures[m.key] = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  }
  return pictures;
}
