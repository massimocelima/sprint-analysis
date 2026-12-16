// RTMPose (Halpe-26: body + heels and toes) in the browser with ONNX Runtime Web.
// It is top-down: it needs a box around the athlete. We take that box from MediaPipe's landmarks,
// so no extra person detector is needed. Output is mapped onto MediaPipe's 33 landmark indices,
// so lib/sprint.js works unchanged.

// Keep the version in step with onnxruntime-web in package.json.
const ORT_WASM = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
// The rtmlib author's mirror of OpenMMLab's ONNX exports (zips; Hugging Face allows browser downloads).
// Both take a 256x192 input with the same settings. l is more accurate and about 3x slower.
const HF = "https://huggingface.co/Tau-J/RTMPose/resolve/main/rtmposev1/onnx_sdk/";
export const RTMPOSE = {
  "rtmpose-m": { mb: 52, url: `${HF}rtmpose-m_simcc-body7_pt-body7-halpe26_700e-256x192-4d3e73dd_20230605.zip` },
  "rtmpose-l": { mb: 105, url: `${HF}rtmpose-l_simcc-body7_pt-body7-halpe26_700e-256x192-2abb7558_20230605.zip` },
};

const W = 192; // model input width
const H = 256; // model input height
const PADDING = 1.25; // box padding, as in the model's pipeline.json
const SPLIT = 2; // SimCC bins per pixel
const MEAN = [123.675, 116.28, 103.53];
const STD = [58.395, 57.12, 57.375];

// Halpe-26 index -> MediaPipe index. Big toe stands in for MediaPipe's "foot index".
export const HALPE_TO_MP = {
  0: 0, // nose
  3: 7, // left ear
  4: 8, // right ear
  5: 11, 6: 12, // shoulders
  7: 13, 8: 14, // elbows
  9: 15, 10: 16, // wrists
  11: 23, 12: 24, // hips
  13: 25, 14: 26, // knees
  15: 27, 16: 28, // ankles
  24: 29, 25: 30, // heels
  20: 31, 21: 32, // big toes
};

// Pull one file out of a zip (stored or deflated; no zip64). Uses the browser's own DecompressionStream.
export async function unzipFile(buf, suffix) {
  const v = new DataView(buf);
  let end = buf.byteLength - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("Not a zip file");
  let at = v.getUint32(end + 16, true);
  const names = new TextDecoder();
  for (let i = v.getUint16(end + 10, true); i > 0; i--) {
    const method = v.getUint16(at + 10, true);
    const size = v.getUint32(at + 20, true);
    const nameLen = v.getUint16(at + 28, true);
    const name = names.decode(new Uint8Array(buf, at + 46, nameLen));
    if (name.endsWith(suffix)) {
      const local = v.getUint32(at + 42, true);
      const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const data = new Uint8Array(buf, start, size);
      if (method === 0) return data;
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    }
    at += 46 + nameLen + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  throw new Error(`${suffix} is not in the zip`);
}

// Box around the landmarks, padded and stretched to the model's 3:4 shape: { x, y, w, h } in pixels.
export function boxFor(points) {
  const xs = points.map((q) => q.x);
  const ys = points.map((q) => q.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let w = (Math.max(...xs) - Math.min(...xs)) * PADDING;
  let h = (Math.max(...ys) - Math.min(...ys)) * PADDING;
  if (w > (h * W) / H) h = (w * H) / W;
  else w = (h * W) / H;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

// SimCC output -> points in video pixels: the best bin on each axis, scaled back out of the box.
export function decode(simccX, simccY, box) {
  const k = simccX.length / (W * SPLIT);
  const best = (arr, n, j) => {
    let b = 0;
    for (let i = 1; i < n; i++) if (arr[j * n + i] > arr[j * n + b]) b = i;
    return { at: b, score: arr[j * n + b] };
  };
  return Array.from({ length: k }, (_, j) => {
    const x = best(simccX, W * SPLIT, j);
    const y = best(simccY, H * SPLIT, j);
    return {
      x: box.x + (x.at / SPLIT) * (box.w / W),
      y: box.y + (y.at / SPLIT) * (box.h / H),
      score: Math.min(x.score, y.score),
    };
  });
}

// RTMPose points on top of MediaPipe's: RTMPose replaces every point it has; MediaPipe fills the rest (eyes, mouth, hands)
// and says how well each point is seen (v).
export function toMediapipe(halpe, mediapipe) {
  const p = mediapipe.map((q) => ({ ...q }));
  for (const [h, m] of Object.entries(HALPE_TO_MP)) p[m] = { ...p[m], x: halpe[h].x, y: halpe[h].y };
  return p;
}

// Load the model. Returns { crop(video, box), run(pixels, box) }: crop must run while the frame is on
// screen; run is async and can be queued.
export async function loadRtmpose(name, onStatus = () => {}) {
  const { mb, url } = RTMPOSE[name];
  onStatus(`Downloading ${name} (${mb} MB, faster after the first time)…`);
  const ort = await import("onnxruntime-web/wasm");
  ort.env.wasm.wasmPaths = ORT_WASM;
  const zip = await fetch(url).then((r) => {
    if (!r.ok) throw new Error(`model download failed (${r.status})`);
    return r.arrayBuffer();
  });
  onStatus(`Starting ${name}…`);
  const session = await ort.InferenceSession.create(await unzipFile(zip, "end2end.onnx"), {
    executionProviders: ["wasm"],
  });
  const [xName, yName] = session.outputNames; // simcc_x, simcc_y

  const canvas = new OffscreenCanvas(W, H);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return {
    // The canvas does the crop and resize; parts of the box outside the video stay black, as in training.
    crop(video, box) {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(video, box.x, box.y, box.w, box.h, 0, 0, W, H);
      return ctx.getImageData(0, 0, W, H).data;
    },
    async run(pixels, box) {
      const input = new Float32Array(3 * W * H);
      for (let i = 0; i < W * H; i++) {
        for (let c = 0; c < 3; c++) input[c * W * H + i] = (pixels[i * 4 + c] - MEAN[c]) / STD[c];
      }
      const out = await session.run({ input: new ort.Tensor("float32", input, [1, 3, H, W]) });
      return decode(out[xName].data, out[yName].data, box);
    },
  };
}
