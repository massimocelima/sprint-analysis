"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { analyse } from "@/lib/sprint";
import Dashboard from "./Dashboard";

// Keep the version in step with @mediapipe/tasks-vision in package.json.
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
// Heavy: the most accurate MediaPipe pose model (31 MB). Swap "heavy" for "full" (9 MB) if loading is too slow.
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task";
// ponytail: slow playback so more frames get analysed; seek frame-by-frame if contact times look coarse.
const PLAYBACK = 0.25;

const FILM_TIPS = [
  [
    "Keep the phone still and side-on.",
    "Put it on a tripod or rest it on something, square to the lane at about the 5 m mark. Do not turn the phone to follow the athlete.",
  ],
  [
    "Film on a straight.",
    "On a bend the athlete runs towards or away from the camera, so the angles and step lengths come out wrong.",
  ],
  [
    "Get the whole body in the picture, head to toes, from the start to 10 m.",
    "If the feet go out of the picture, the app cannot see them touch the ground.",
  ],
  [
    "Hold the phone level.",
    "A tilted phone makes the athlete look more or less upright than they are. It can add a few degrees to the torso angle.",
  ],
  [
    "Stand close enough.",
    "Hold the phone sideways and stand only as far back as you need to fit the first 10 m. A small figure in a wide picture gives less exact joint positions.",
  ],
  [
    "Film one athlete at a time.",
    "Keep other people out of the picture, most of all near the athlete. Training in pairs is fine, but film a rep where the athlete runs alone.",
  ],
  [
    "Use the normal video mode.",
    "Normal video plays in real time, so every step is timed correctly. Choose 60 fps if your phone has it. If you use slow motion, set the slow-motion factor and keep the whole sprint in the slow part.",
  ],
];

const round = (v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v);

// The numbers the coach model sees: rounded, no video.
function coachPayload(r, heightCm) {
  return {
    athleteHeightCm: heightCm,
    phase: "Acceleration, first 10 m, side-on video",
    overallScore: r.overall,
    categories: r.categories,
    metrics: Object.fromEntries(
      Object.entries(r.metrics).map(([k, m]) => [
        k,
        { label: m.label, unit: m.unit, value: round(m.value), targetLow: round(m.lo), targetHigh: round(m.hi), score: m.score, watchFor: m.issue },
      ]),
    ),
    leftRightDifferencePercent: Object.fromEntries(Object.entries(r.symmetryDetail).map(([k, v]) => [k, round(v)])),
    steps: r.steps.map(({ events, ...s }) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, round(v)]))),
  };
}

export default function Home() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const frames = useRef(new Map()); // video time -> { t, p }
  const [status, setStatus] = useState("Loading the pose model (31 MB, faster after the first time)…");
  const [ready, setReady] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);
  const [slowMo, setSlowMo] = useState(1);
  const [heightCm, setHeightCm] = useState(175);
  const [startAt, setStartAt] = useState(""); // "" = find the start automatically
  const [done, setDone] = useState(null);
  const [coaching, setCoaching] = useState({});

  const result = useMemo(
    () => done && analyse(done, { slowMo, heightCm, startAt: startAt === "" ? null : Number(startAt) }),
    [done, slowMo, heightCm, startAt],
  );
  const payload = useMemo(() => result && coachPayload(result, heightCm), [result, heightCm]);

  useEffect(() => {
    const video = videoRef.current;
    let pose;
    let handle;
    let cancelled = false;

    (async () => {
      const { FilesetResolver, PoseLandmarker, DrawingUtils } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(WASM);
      pose = await PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL, delegate: "GPU" },
        runningMode: "VIDEO",
      });
      if (cancelled) return pose.close();

      const ctx = canvasRef.current.getContext("2d");
      const draw = new DrawingUtils(ctx);
      const onFrame = (now, meta) => {
        const lm = pose.detectForVideo(video, now).landmarks[0];
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        if (lm) {
          draw.drawConnectors(lm, PoseLandmarker.POSE_CONNECTIONS, { color: "#22d3ee", lineWidth: 3 });
          draw.drawLandmarks(lm, { color: "#f43f5e", radius: 3 });
          const p = lm.map((q) => ({ x: q.x * video.videoWidth, y: q.y * video.videoHeight }));
          frames.current.set(meta.mediaTime, { t: meta.mediaTime, p });
        }
        handle = video.requestVideoFrameCallback(onFrame);
      };
      handle = video.requestVideoFrameCallback(onFrame);
      setReady(true);
      setStatus("Pick a sprint start video.");
    })().catch((e) => setStatus(`Could not load the pose model: ${e.message}`));

    return () => {
      cancelled = true;
      video.cancelVideoFrameCallback(handle);
      pose?.close();
    };
  }, []);

  function onFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const video = videoRef.current;
    frames.current.clear();
    setDone(null);
    setCoaching({});
    if (video.src.startsWith("blob:")) URL.revokeObjectURL(video.src);
    video.src = URL.createObjectURL(file);
    video.play();
    setHasVideo(true);
    setStatus("Analysing… let the video play to the end.");
  }

  function onLoaded() {
    const { videoWidth, videoHeight } = videoRef.current;
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;
    videoRef.current.playbackRate = PLAYBACK;
  }

  function onEnded() {
    setDone([...frames.current.values()].sort((a, b) => a.t - b.t));
    setStatus("Done. Change the inputs above to update the numbers.");
  }

  function seek(t) {
    videoRef.current.pause();
    videoRef.current.currentTime = t;
    videoRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function getCoaching() {
    setCoaching({ loading: true });
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setCoaching(res.ok ? { data } : { error: data.error });
    } catch (e) {
      setCoaching({ error: e.message });
    }
  }

  const input = "w-24 rounded-md border border-zinc-300 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Sprint Acceleration Analysis</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Film the first 10 m from the side, with the phone still and the whole body in frame. The video stays on
          your device.
        </p>
      </header>

      <details className="rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800">
        <summary className="cursor-pointer font-medium">How to film a good video</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-zinc-700 dark:text-zinc-300">
          {FILM_TIPS.map(([title, text]) => (
            <li key={title}>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">{title}</span> {text}
            </li>
          ))}
        </ol>
      </details>

      <div className="flex flex-wrap items-start gap-6">
        <label className="space-y-1">
          <span className="block text-sm font-medium">Video</span>
          <input
            type="file"
            accept="video/*"
            disabled={!ready}
            onChange={onFile}
            className="block text-sm file:mr-3 file:rounded-full file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-white disabled:opacity-50 dark:file:bg-zinc-100 dark:file:text-zinc-900"
          />
        </label>
        <label className="space-y-1">
          <span className="block text-sm font-medium">Athlete height (cm)</span>
          <input
            type="number"
            min="100"
            max="230"
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value) || 175)}
            className={input}
          />
          <span className="block text-xs text-zinc-500">Sets the scale for metres and cm.</span>
        </label>
        <label className="space-y-1">
          <span className="block text-sm font-medium">Slow-motion factor</span>
          <input
            type="number"
            min="1"
            step="any"
            value={slowMo}
            onChange={(e) => setSlowMo(Number(e.target.value) || 1)}
            className={input}
          />
          <span className="block max-w-56 text-xs text-zinc-500">
            Normal video = 1
            <br />
            iPhone slo-mo 240 fps = 8
            <br />
            iPhone slo-mo 120 fps = 4
            <br />
            Find yours in Settings → Camera → Record Slo-mo. Keep the whole sprint in the slow part (Photos → Edit).
          </span>
        </label>
        <label className="space-y-1">
          <span className="block text-sm font-medium">Start time (s)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Auto"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
            className={input}
          />
          <span className="block text-xs text-zinc-500">When the athlete starts moving. Empty = find it.</span>
        </label>
      </div>

      <p role="status" className="text-sm font-medium">
        {status}
      </p>

      <div className={`relative ${hasVideo ? "" : "hidden"}`}>
        <video
          ref={videoRef}
          muted
          playsInline
          controls
          onLoadedMetadata={onLoaded}
          onEnded={onEnded}
          className="block w-full rounded-2xl bg-black"
        />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>

      {result && (
        <Dashboard result={result} payload={payload} onSeek={seek} coaching={coaching} onCoach={getCoaching} />
      )}
      {done && !result && (
        <p>
          Could not find two foot contacts. Use a still camera, side-on, with the feet in view.
        </p>
      )}
    </main>
  );
}
