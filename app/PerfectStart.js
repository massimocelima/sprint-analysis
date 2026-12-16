"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { perfectStart, STARTS } from "@/lib/perfectStart";
import { drawSkeleton } from "@/lib/skeleton";

const ABOUT = {
  standing: "Standing start: no hands down. The front foot is just behind the line, with the weight forward over it and the opposite arm forward. Used when there is no time or room to crouch.",
  "3-point": "3-point start: one hand down, weight forward over the front leg. The usual choice for speed tests like the 40-yard dash and for sprint training without blocks.",
  "4-point": "4-point start: both hands down. More stable and closest to a block start.",
};
const SPEED = 0.25; // quarter speed, so each position can be seen
const PAUSE = 0.4; // seconds (model time) to hold the last frame before it starts again
const [W, H] = [720, 300];
const SCALE = 300; // px per body height
const GROUND = 280; // px
const HIP_X = 0.42 * W; // where the hips sit on screen, on average
const CAMERA_LAG = 0.15; // s: the camera follows an average of the hips over this much time each side,
// so each push visibly carries the body forward instead of the hips being fixed on screen

// Shown only while the box is open, so nothing runs while it is closed.
export default function PerfectStart() {
  const [open, setOpen] = useState(false);
  return (
    <details
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800"
    >
      <summary className="cursor-pointer font-medium">What a good start looks like</summary>
      {open && <Animation />}
    </details>
  );
}

function Animation() {
  const [type, setType] = useState("3-point");
  const frames = useMemo(() => perfectStart(type), [type]);
  const camera = useMemo(() => {
    const n = Math.round(CAMERA_LAG / (frames[1].t - frames[0].t));
    return frames.map((_, i) => {
      const near = frames.slice(Math.max(0, i - n), i + n + 1);
      return near.reduce((sum, f) => sum + f.p[23].x + f.p[24].x, 0) / (2 * near.length);
    });
  }, [frames]);
  const canvasRef = useRef(null);

  useEffect(() => {
    let raf;
    let cancelled = false;
    (async () => {
      const { DrawingUtils, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      if (cancelled) return;
      const ctx = canvasRef.current.getContext("2d");
      const draw = new DrawingUtils(ctx);
      const last = frames.at(-1).t;
      const begin = performance.now();
      const tick = (now) => {
        const t = ((Math.max(0, now - begin) / 1000) * SPEED) % (last + PAUSE); // rAF's time can be just before begin
        const i = Math.min(frames.length - 1, Math.round((t / last) * (frames.length - 1)));
        const { p } = frames[i];
        const hipX = camera[i];
        ctx.clearRect(0, 0, W, H);
        // ground, with marks every half body height that slide past as the athlete runs
        ctx.strokeStyle = "#a1a1aa";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, GROUND);
        ctx.lineTo(W, GROUND);
        for (let x = Math.ceil((hipX - HIP_X / SCALE) * 2) / 2; x < hipX + (W - HIP_X) / SCALE; x += 0.5) {
          const px = HIP_X + (x - hipX) * SCALE;
          ctx.moveTo(px, GROUND);
          ctx.lineTo(px, GROUND + 8);
        }
        ctx.stroke();
        const lm = p.map((q) => ({ x: (HIP_X + (q.x - hipX) * SCALE) / W, y: (GROUND - q.y * SCALE) / H }));
        drawSkeleton(draw, lm, PoseLandmarker.POSE_CONNECTIONS);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [frames, camera]);

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap gap-2">
        {Object.entries(STARTS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={type === key}
            onClick={() => setType(key)}
            className="rounded-full border border-zinc-300 px-3 py-1 aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:border-zinc-700 dark:aria-pressed:border-zinc-100 dark:aria-pressed:bg-zinc-100 dark:aria-pressed:text-zinc-900"
          >
            {label}
          </button>
        ))}
      </div>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        role="img"
        aria-label={`Stick figure doing a ${STARTS[type].toLowerCase()} and its first 6 steps, at quarter speed`}
        className="w-full rounded-lg bg-zinc-900"
      />
      <p className="text-zinc-700 dark:text-zinc-300">{ABOUT[type]}</p>
      <p className="text-zinc-700 dark:text-zinc-300">
        Whichever you use, the first steps follow the same rules: push back, hold a straight forward lean, rise
        gradually.
      </p>
      <p className="text-xs text-zinc-500">
        Quarter speed. Blue is the athlete’s left side, orange the right. The model meets every target in the
        dashboard.
      </p>
    </div>
  );
}
