"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { boxFor, loadRtmpose, toMediapipe } from "@/lib/rtmpose";
import { drawSkeleton, SIDE_COLOUR } from "@/lib/skeleton";
import { analyse } from "@/lib/sprint";
import PerfectStart from "./PerfectStart";
import Dashboard from "./Dashboard";

// Keep the version in step with @mediapipe/tasks-vision in package.json.
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
// MediaPipe pose models. Full is the default; heavy is more accurate but 3x bigger.
// The default model also finds the athlete for RTMPose.
const MP_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/";
const DEFAULT_MODEL = "mediapipe-full";
const MEDIAPIPE = {
  "mediapipe-heavy": { mb: 31, url: `${MP_URL}pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task` },
  "mediapipe-full": { mb: 9, url: `${MP_URL}pose_landmarker_full/float16/1/pose_landmarker_full.task` },
};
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

const MIN_SEEN = 0.8; // warn when the app saw a smaller share of the video's pictures than this

const round = (v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v);

// The numbers the coach model sees: rounded, no video.
function coachPayload(r, heightCm, pictures) {
  return {
    trackingQuality: {
      picturesSeenPercent: pictures && Math.round((100 * pictures.seen) / pictures.total),
      fullyMeasuredSteps: r.steps.filter((s) => s.contactTime != null).length,
      armsLeftOutBecauseHidden: r.hiddenArms,
      legsHardToSee: r.hiddenLegs,
    },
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
  const [status, setStatus] = useState("Loading the pose model (9 MB, faster after the first time)…");
  const [ready, setReady] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);
  const [slowMo, setSlowMo] = useState(1);
  const [heightCm, setHeightCm] = useState(175);
  const [startAt, setStartAt] = useState(""); // "" = find the start automatically
  const [done, setDone] = useState(null);
  const [pictures, setPictures] = useState(null); // { seen, total }: pictures the app looked at, pictures in the video
  const [coaching, setCoaching] = useState({});
  const [model, setModel] = useState(DEFAULT_MODEL); // a key of MEDIAPIPE or RTMPOSE
  const modelRef = useRef(DEFAULT_MODEL); // the frame loop reads this
  const poses = useRef({}); // loaded MediaPipe models, by name
  const makePose = useRef(null); // loads a MediaPipe model by name, once the runtime is ready
  const rtm = useRef({}); // loaded RTMPose models, by name
  const queue = useRef(Promise.resolve()); // RTMPose runs one frame at a time, behind the video
  const rtmTimes = useRef([]); // ms per RTMPose frame
  const seen = useRef(0); // pictures looked at in this run
  const decodedBefore = useRef(0); // the video's picture counter when this run began
  const runId = useRef(0); // bumps on every restart, so late RTMPose frames from an old run are dropped

  const result = useMemo(
    () => done && analyse(done, { slowMo, heightCm, startAt: startAt === "" ? null : Number(startAt) }),
    [done, slowMo, heightCm, startAt],
  );
  const payload = useMemo(() => result && coachPayload(result, heightCm, pictures), [result, heightCm, pictures]);

  useEffect(() => {
    const video = videoRef.current;
    let handle;
    let cancelled = false;

    (async () => {
      const { FilesetResolver, PoseLandmarker, DrawingUtils } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(WASM);
      makePose.current = (name) =>
        PoseLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MEDIAPIPE[name].url, delegate: "GPU" },
          runningMode: "VIDEO",
        });
      const first = await makePose.current(DEFAULT_MODEL);
      if (cancelled) return first.close();
      poses.current[DEFAULT_MODEL] = first;

      const ctx = canvasRef.current.getContext("2d");
      const draw = new DrawingUtils(ctx);
      const onFrame = (now, meta) => {
        seen.current++;
        const pose = poses.current[modelRef.current] ?? poses.current[DEFAULT_MODEL];
        const lm = pose.detectForVideo(video, now).landmarks[0];
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        if (lm) {
          drawSkeleton(draw, lm, PoseLandmarker.POSE_CONNECTIONS);
          const p = lm.map((q) => ({ x: q.x * video.videoWidth, y: q.y * video.videoHeight, v: q.visibility }));
          const t = meta.mediaTime;
          const r = rtm.current[modelRef.current];
          if (r) {
            // MediaPipe finds the athlete; RTMPose places the joints. Crop now, while this frame is showing.
            const box = boxFor(p);
            const pixels = r.crop(video, box);
            const id = runId.current;
            queue.current = queue.current.then(async () => {
              if (id !== runId.current) return;
              const start = performance.now();
              const halpe = await r.run(pixels, box);
              rtmTimes.current.push(performance.now() - start);
              if (id === runId.current) frames.current.set(t, { t, p: toMediapipe(halpe, p) });
            });
          } else {
            frames.current.set(t, { t, p });
          }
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
      for (const pose of Object.values(poses.current)) pose.close();
      poses.current = {};
    };
  }, []);

  function onFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const video = videoRef.current;
    if (video.src.startsWith("blob:")) URL.revokeObjectURL(video.src);
    video.src = URL.createObjectURL(file);
    setHasVideo(true);
    restart();
    decodedBefore.current = 0; // a new video starts the counter again
  }

  function restart() {
    const video = videoRef.current;
    runId.current++;
    frames.current.clear();
    rtmTimes.current = [];
    seen.current = 0;
    decodedBefore.current = video.getVideoPlaybackQuality().totalVideoFrames;
    setDone(null);
    setCoaching({});
    video.currentTime = 0;
    video.play();
    setStatus("Analysing… let the video play to the end.");
  }

  async function onModel(e) {
    const next = e.target.value;
    setModel(next);
    if (!poses.current[next] && !rtm.current[next]) {
      setReady(false);
      try {
        if (MEDIAPIPE[next]) {
          setStatus(`Loading ${next} (${MEDIAPIPE[next].mb} MB, faster after the first time)…`);
          poses.current[next] = await makePose.current(next);
        } else {
          rtm.current[next] = await loadRtmpose(next, setStatus);
        }
      } catch (err) {
        setModel(modelRef.current);
        setReady(true);
        return setStatus(`Could not load ${next}: ${err.message}`);
      }
      setReady(true);
    }
    modelRef.current = next;
    if (hasVideo) restart();
    else setStatus("Pick a sprint start video.");
  }

  function onLoaded() {
    const { videoWidth, videoHeight } = videoRef.current;
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;
    videoRef.current.playbackRate = PLAYBACK;
  }

  async function onEnded() {
    if (rtm.current[modelRef.current]) setStatus("Finishing RTMPose…");
    await queue.current;
    const total = videoRef.current.getVideoPlaybackQuality().totalVideoFrames - decodedBefore.current;
    setPictures(total > 0 ? { seen: Math.min(seen.current, total), total } : null);
    setDone([...frames.current.values()].sort((a, b) => a.t - b.t));
    const ms = rtmTimes.current;
    const speed = ms.length ? ` RTMPose took ${Math.round(ms.reduce((a, b) => a + b) / ms.length)} ms per frame.` : "";
    setStatus(`Done. Change the inputs above to update the numbers.${speed}`);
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

      <PerfectStart />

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
        <label className="space-y-1">
          <span className="block text-sm font-medium">Pose model</span>
          <select value={model} onChange={onModel} disabled={!ready} className={`${input} w-auto`}>
            <option value="mediapipe-full">MediaPipe full</option>
            <option value="mediapipe-heavy">MediaPipe heavy</option>
            <option value="rtmpose-m">RTMPose-m (test)</option>
            <option value="rtmpose-l">RTMPose-l (test)</option>
          </select>
          <span className="block max-w-48 text-xs text-zinc-500">
            MediaPipe heavy is bigger (31 MB) and may be more exact. RTMPose may place joints more exactly but is slower: m is
            52 MB, l is 105 MB and about 3× slower than m. The overlay always shows MediaPipe.
          </span>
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
      <p className={`-mt-4 flex gap-4 text-xs text-zinc-500 ${hasVideo ? "" : "hidden"}`}>
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full" style={{ background: SIDE_COLOUR.left }} />
          Athlete’s left
        </span>
        <span>
          <span className="mr-1 inline-block size-2.5 rounded-full" style={{ background: SIDE_COLOUR.right }} />
          Athlete’s right
        </span>
      </p>

      {done && pictures && pictures.seen < MIN_SEEN * pictures.total && (
        <p role="alert" className="rounded-xl border border-zinc-200 p-4 text-sm font-medium dark:border-zinc-800">
          <span aria-hidden>⚠ </span>
          The app saw only {pictures.seen} of {pictures.total} pictures in the video, so the numbers are rough. Keep
          this page on screen while the video plays, close other heavy programs, and pick the video again.
        </p>
      )}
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
