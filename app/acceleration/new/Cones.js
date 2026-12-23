"use client";

import { useRef, useState } from "react";

const STEP = 2; // video pixels for one press of an arrow key
const clamp = (v) => Math.min(1, Math.max(0, v));

// A layer over the video with the marked cones. cones: [{ x, y, left, top }]: the place in video pixels, and as a part of
// the width and height. onTap(cone): the user marks a cone. Without it the layer only shows the marks.
// A finger hides a small cone, so a magnifier shows the place: hold, move to the cone, let go.
// metres: the distance between 2 cones, for the label. names (optional): a label for each cone, in the order they are
// marked; then a line joins all the cones. what: what the user marks, for a screen reader.
export default function Cones({ videoRef, cones, onTap, metres = 10, names, what = "a cone" }) {
  const [at, setAt] = useState(null); // the place under the pointer
  const magnifier = useRef(null);

  function look(left, top) {
    const video = videoRef.current;
    const { videoWidth: w, videoHeight: h } = video;
    const cone = { left: clamp(left), top: clamp(top) };
    cone.x = cone.left * w;
    cone.y = cone.top * h;
    const r = Math.max(w, h) / 30;
    const ctx = magnifier.current.getContext("2d");
    ctx.clearRect(0, 0, 160, 160);
    ctx.drawImage(video, cone.x - r, cone.y - r, 2 * r, 2 * r, 0, 0, 160, 160);
    setAt(cone);
  }
  function onPointer(e) {
    const box = e.currentTarget.getBoundingClientRect();
    look((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  }
  function onKeyDown(e) {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? [];
    const { left, top } = at ?? { left: 0.5, top: 0.5 };
    const fast = e.shiftKey ? 10 : 1;
    if (dx != null) {
      const { videoWidth: w, videoHeight: h } = videoRef.current;
      look(left + (fast * dx * STEP) / w, top + (fast * dy * STEP) / h);
    } else if (e.key === "Enter" && at) onTap(at);
    else return;
    e.preventDefault(); // the arrow keys must not scroll the page
  }

  const marks = (
    <>
      {cones.length > 1 && (names || cones.length === 2) && (
        <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <polyline
            points={cones.map((c) => `${c.left},${c.top}`).join(" ")}
            fill="none"
            stroke="var(--series-2)"
            strokeWidth={2}
            strokeDasharray="6 5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {cones.map((c) => (
        <span
          key={`${c.left} ${c.top}`}
          className="absolute size-4 -translate-1/2 rounded-full border-2 border-white bg-(--series-2) shadow"
          style={{ left: `${100 * c.left}%`, top: `${100 * c.top}%` }}
        />
      ))}
      {names &&
        cones.map((c, i) => (
          <span
            key={`${c.left} ${c.top} name`}
            className="absolute -translate-x-1/2 -translate-y-[calc(100%+0.6rem)] rounded bg-black/70 px-1.5 py-0.5 text-xs font-medium text-white"
            style={{ left: `${100 * c.left}%`, top: `${100 * c.top}%` }}
          >
            {names[i]}
          </span>
        ))}
      {!names && cones.length === 2 && (
        <span
          className="absolute -translate-x-1/2 translate-y-2 rounded bg-black/70 px-2 py-0.5 text-xs font-medium text-white"
          style={{ left: `${50 * (cones[0].left + cones[1].left)}%`, top: `${50 * (cones[0].top + cones[1].top)}%` }}
        >
          {metres} m
        </span>
      )}
    </>
  );
  if (!onTap) return <div className="pointer-events-none absolute inset-0">{marks}</div>;

  return (
    <div
      role="application"
      tabIndex={0}
      ref={(el) => el?.focus({ preventScroll: true })}
      aria-label={`Mark ${what}. Move with the arrow keys, with Shift for big steps, then press Enter.`}
      onKeyDown={onKeyDown}
      onPointerDown={onPointer}
      onPointerMove={onPointer}
      onPointerUp={() => {
        if (at) onTap(at);
        setAt(null);
      }}
      onPointerCancel={() => setAt(null)}
      onPointerLeave={() => setAt(null)}
      className="absolute inset-0 cursor-crosshair touch-none rounded-lg ring-2 ring-(--series-2) outline-none select-none"
    >
      {marks}
      {at && (
        <span
          className="pointer-events-none absolute size-5 -translate-1/2 rounded-full border-2 border-white shadow"
          style={{ left: `${100 * at.left}%`, top: `${100 * at.top}%` }}
        />
      )}
      <div
        className={`pointer-events-none absolute top-2 overflow-hidden rounded-lg border-2 border-white shadow-lg ${at ? "" : "hidden"} ${at?.left < 0.5 ? "right-2" : "left-2"}`}
      >
        <canvas ref={magnifier} width={160} height={160} className="block size-28 bg-black sm:size-40" />
        <span className="absolute inset-x-0 top-1/2 border-t border-white/80" />
        <span className="absolute inset-y-0 left-1/2 border-l border-white/80" />
      </div>
    </div>
  );
}
