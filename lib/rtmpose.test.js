import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateRawSync } from "node:zlib";
import { boxFor, decode, toMediapipe, unzipFile } from "./rtmpose.js";

// Smallest zip with one deflated file: local header, data, central directory, end record.
function zipOf(name, text) {
  const raw = Buffer.from(text);
  const data = deflateRawSync(raw);
  const n = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(raw.length, 22);
  local.writeUInt16LE(n.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(raw.length, 24);
  central.writeUInt16LE(n.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(46 + n.length, 12);
  end.writeUInt32LE(30 + n.length + data.length, 16);
  const zip = Buffer.concat([local, n, data, central, n, end]);
  return zip.buffer.slice(zip.byteOffset, zip.byteOffset + zip.byteLength);
}

test("unzipFile pulls a deflated file out of a zip", async () => {
  const out = await unzipFile(zipOf("dir/end2end.onnx", "model bytes ".repeat(50)), "end2end.onnx");
  assert.equal(Buffer.from(out).toString(), "model bytes ".repeat(50));
  await assert.rejects(unzipFile(zipOf("a.txt", "x"), "end2end.onnx"));
});

test("boxFor pads by 1.25 and keeps the model's 3:4 shape", () => {
  const b = boxFor([
    { x: 100, y: 100 },
    { x: 140, y: 300 },
  ]);
  assert.equal(b.h, 250); // 200 tall x 1.25
  assert.equal(b.w, (250 * 192) / 256);
  assert.equal(b.x + b.w / 2, 120); // centred
});

test("decode turns the best SimCC bins into video pixels", () => {
  const x = new Float32Array(26 * 384);
  const y = new Float32Array(26 * 512);
  x[5 * 384 + 100] = 1; // keypoint 5: x bin 100 = 50 px into the model input
  y[5 * 512 + 40] = 0.8; // y bin 40 = 20 px
  const p = decode(x, y, { x: 10, y: 20, w: 384, h: 512 }); // box is 2x the model input
  assert.equal(p.length, 26);
  assert.deepEqual([p[5].x, p[5].y], [10 + 100, 20 + 40]);
  assert.ok(Math.abs(p[5].score - 0.8) < 1e-6);
});

test("toMediapipe puts heels and toes where lib/sprint.js expects them", () => {
  const halpe = Array.from({ length: 26 }, (_, i) => ({ x: i, y: i }));
  const mp = Array.from({ length: 33 }, () => ({ x: -1, y: -1, v: 0.3 }));
  const p = toMediapipe(halpe, mp);
  assert.deepEqual([p[29].x, p[30].x, p[31].x, p[32].x], [24, 25, 20, 21]); // heels, big toes
  assert.equal(p[2].x, -1); // eyes stay MediaPipe's
  assert.equal(p[31].v, 0.3); // MediaPipe's visibility stays on every point
});
