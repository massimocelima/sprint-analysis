import assert from "node:assert/strict";
import { test } from "node:test";
import { perfectStart } from "./perfectStart.js";
import { analyse, jointAngle, SIDES, score } from "./sprint.js";

// Fake runner, 1.75 m tall: 1.2 m steps, 150 ms contacts, 4 steps/s, torso leaning 40°.
// hover: the foot glides 50 ms with the hips, just above the ground, before it lands.
// lean: torso tilt (°). rise: degrees per second the torso comes up. pointToes: toes point down in the air.
function runner({ fps = 100, secs = 1.5, slowMo = 1, lean: lean0 = 40, rise = 0, pointToes = false, hover = false } = {}) {
  const pxPerM = 300 / (0.491 * 1.75); // thigh 150 px + shank 150 px
  const stepPx = 1.2 * pxPerM;
  const hipV = 4.8 * pxPerM; // px per real second
  const [tc, step, ground, hipY] = [0.15, 0.25, 490, 340];
  // foot 0 lands at steps 0, 2, 4…; foot 1 at 1, 3, 5…; step k starts at 0.05 + k * 0.25 s
  const toe = (foot, time) => {
    for (let k = foot - 2; k < 40; k += 2) {
      const s = 0.05 + k * step;
      if (time >= s && time <= s + tc) return { x: k * stepPx, y: ground };
      const u = (time - s - tc) / (2 * step - tc);
      const left = s + 2 * step - time; // s until this foot lands
      if (hover && u > 0 && left > 0 && left < 0.05) return { x: (k + 2) * stepPx - left * hipV, y: ground - left * 0.8 * pxPerM };
      if (u > 0 && u < 1) return { x: (k + 2 * u) * stepPx, y: ground - 60 * Math.sin(Math.PI * u) };
    }
  };
  return Array.from({ length: secs * fps * slowMo }, (_, i) => {
    const time = i / fps / slowMo; // real time
    const p = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
    const H = { x: (time - 0.05 - tc / 2) * hipV, y: hipY };
    const lean = ((lean0 - rise * time) * Math.PI) / 180;
    const S = { x: H.x + 200 * Math.sin(lean), y: H.y - 200 * Math.cos(lean) };
    // ears 50 px further up the body line; nose 30 px out, 20° below square to the body (hip-ear-nose = 70°)
    p[7] = p[8] = { x: S.x + 50 * Math.sin(lean), y: S.y - 50 * Math.cos(lean) };
    const nose = lean + (20 * Math.PI) / 180;
    p[0] = { x: p[7].x + 30 * Math.cos(nose), y: p[7].y + 30 * Math.sin(nose) };
    const E = { x: S.x + 30, y: S.y + 80 };
    const W = { x: E.x + 60, y: E.y - 20 };
    [SIDES.left, SIDES.right].forEach((ids, foot) => {
      let T = toe(foot, time);
      const A = { x: T.x - 20, y: T.y - 10 };
      if (pointToes && T.y < ground - 5) T = { x: A.x + 5, y: A.y + 19 }; // toe below the ankle, in the air
      const d = Math.hypot(A.x - H.x, A.y - H.y);
      const h = Math.sqrt(Math.max(0, 150 ** 2 - (d / 2) ** 2));
      const [ux, uy] = [(A.x - H.x) / d, (A.y - H.y) / d];
      const sign = -uy >= 0 ? 1 : -1; // bend the knee forward
      const K = { x: (H.x + A.x) / 2 - sign * uy * h, y: (H.y + A.y) / 2 + sign * ux * h };
      Object.assign(p, {
        [ids.hip]: H, [ids.knee]: K, [ids.ankle]: A, [ids.toe]: T, [ids.heel]: { x: T.x - 40, y: T.y - 5 },
        [ids.shoulder]: S, [ids.elbow]: E, [ids.wrist]: W,
      });
    });
    return { t: i / fps, p };
  });
}

const mirror = (frames) => frames.map((f) => ({ t: f.t, p: f.p.map((q) => ({ x: 5000 - q.x, y: q.y })) }));
// Camera follows the runner: the hips hardly move in the picture, planted feet slide backwards.
const pan = (frames) =>
  frames.map((f) => ({ t: f.t, p: f.p.map((q) => ({ x: q.x - 0.9 * f.p[23].x, y: q.y })) }));
// Camera swings round to a front view from time `from`: the shoulders spread apart.
const turn = (frames, from) =>
  frames.map((f) => ({
    t: f.t,
    p: f.p.map((q, j) => (f.t < from ? q : j === 11 ? { ...q, x: q.x - 60 } : j === 12 ? { ...q, x: q.x + 60 } : q)),
  }));
const near = (actual, expected, tol, name) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${name}: got ${actual}, expected ${expected} ± ${tol}`);

test("angles and scores", () => {
  assert.equal(Math.round(jointAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 })), 90);
  assert.equal(score(50, { lo: 40, hi: 60 }), 100);
  assert.equal(score(30, { lo: 40, hi: 60 }), 50);
  assert.equal(score(0, { lo: 40, hi: 60 }), 0);
});

test("two cones give the scale and the 10 m time", () => {
  const pxPerM = 300 / (0.491 * 1.75); // as in runner()
  const at = (m) => ({ x: m * pxPerM, y: 490 });
  const run = (o, cones, frames = runner({ secs: 3 })) => analyse(frames, { heightCm: 175, cones, ...o });
  const right = run({}, [at(1), at(11)]);
  near(right.cones.seconds, 10 / 4.8, 0.01, "10 m time");
  near(right.cones.heightCm, 175, 5, "height from the cones");
  near(right.metrics.stepLength.value, 1.2, 0.03, "step length");
  assert.equal(right.steps.length, 10); // the contacts at 0 to 10.8 m: the one at 12 m is past the second cone
  near(run({ heightCm: 140 }, [at(11), at(1)]).metrics.stepLength.value, 1.2, 0.03, "a wrong height and order do not matter");
  near(run({ slowMo: 8 }, [at(1), at(11)], runner({ secs: 3, slowMo: 8 })).cones.seconds, 10 / 4.8, 0.01, "slow motion");
  const left = [1, 11].map((m) => ({ x: 5000 - m * pxPerM, y: 490 }));
  near(run({}, left, mirror(runner({ secs: 3 }))).cones.seconds, 10 / 4.8, 0.01, "running left");

  assert.equal(run({}, [at(5), at(15)]).cones.seconds, null, "the clip ends before the second cone");
  for (const [problem, r] of [
    ["wrong", run({}, [at(1), at(2)])],
    ["wrong", run({}, [at(-12), at(-2)])],
    ["moved", run({}, [at(1), at(11)], pan(runner({ secs: 3 })))],
  ]) {
    assert.deepEqual(r.cones, { problem });
    near(r.metrics.stepLength.value, 1.2, 0.05, "then the height gives the scale");
  }
  assert.equal(run({}, null).cones, null);
});

for (const [name, frames, slowMo] of [
  ["running right", runner(), 1],
  ["running left", mirror(runner()), 1],
  ["4x slow-mo", runner({ slowMo: 4 }), 4],
  ["camera following, running left", pan(mirror(runner())), 1],
]) {
  test(`fake runner: ${name}`, () => {
    const r = analyse(frames, { slowMo, heightCm: 175 });
    const m = (k) => r.metrics[k].value;
    assert.equal(r.steps.length, 6, "steps found");
    assert.deepEqual(r.steps.map((s) => s.side), ["left", "right", "left", "right", "left", "right"]);
    near(m("stepFreq"), 4, 0.1, "stride frequency");
    near(m("stepLength"), 1.2, 0.03, "stride length");
    near(m("contactTime"), 150, 25, "contact time");
    near(m("torso"), 40, 1, "torso");
    near(m("footPlacement"), 36, 10, "foot placement");
    near(m("symmetry"), 0, 5, "symmetry");
    near(r.steps[3].flightTime, 100, 25, "flight time"); // 250 ms step - 150 ms contact
    near(r.steps[3].speed, 4.8, 0.1, "speed"); // 1.2 m / 0.25 s
    assert.ok(r.overall >= 0 && r.overall <= 100, "overall score");
  });
}

test("8x slow-mo with a shaky pose model: one contact a step, feet alternate", () => {
  let seed = 1;
  const jitter = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 8; // ± 4 px
  const frames = runner({ fps: 30, slowMo: 8 }).map((f, i) => {
    const p = f.p.map((q) => ({ x: q.x + jitter(), y: q.y + jitter() }));
    // left and right legs swapped for 5 frames, every 40 frames
    if (i % 40 < 5) for (const k of ["knee", "ankle", "heel", "toe"]) [p[SIDES.left[k]], p[SIDES.right[k]]] = [p[SIDES.right[k]], p[SIDES.left[k]]];
    return { t: f.t, p };
  });
  const r = analyse(frames, { slowMo: 8, heightCm: 175 });
  assert.deepEqual(r.steps.map((s) => s.side), ["left", "right", "left", "right", "left", "right"]);
  near(r.metrics.contactTime.value, 150, 25, "contact time");
  near(r.metrics.stepFreq.value, 4, 0.2, "stride frequency");
});

test("clip ends just after a foot lands: that step keeps a sensible length", () => {
  // step 6 lands at 1.3 s; the foot still slides forward (0.8 m/s) as it settles, so it tells nothing about the camera
  const frames = runner({ secs: 1.36 }).map((f) => {
    const p = [...f.p];
    if (f.t > 1.3) for (const k of ["ankle", "heel", "toe"]) p[SIDES.right[k]] = { ...p[SIDES.right[k]], x: p[SIDES.right[k]].x + 280 * (f.t - 1.3) };
    return { t: f.t, p };
  });
  for (const [name, clip] of [["still camera", frames], ["camera following", pan(frames)]]) {
    const r = analyse(clip, { heightCm: 175 });
    assert.equal(r.steps.length, 6, `steps found, ${name}`);
    near(r.steps[5].stepLength, 1.2, 0.05, `length of the last step, ${name}`);
  }
});

test("a foot that glides just above the ground has not landed yet", () => {
  for (const fps of [60, 240]) {
    const clip = runner({ fps, hover: true });
    for (const [name, frames] of [["still camera", clip], ["camera following", pan(clip)]]) {
      const r = analyse(frames, { heightCm: 175 });
      assert.equal(r.steps.length, 6, `steps found, ${name}, ${fps} fps`);
      near(r.metrics.contactTime.value, 150, 17, `contact time, ${name}, ${fps} fps`);
      near(r.metrics.stepLength.value, 1.2, 0.03, `step length, ${name}, ${fps} fps`);
    }
  }
});

test("joint angle curves: each leg on its own, and both together", () => {
  // right shoulder moved 30 px forward: only the right hip angle may change
  const bent = runner().map((f) => ({ t: f.t, p: f.p.map((q, j) => (j === SIDES.right.shoulder ? { x: q.x + 30, y: q.y } : q)) }));
  const [a, b] = [runner(), bent].map((frames) => analyse(frames, { heightCm: 175 }).curves);
  assert.equal(b.left.strides + b.right.strides, b.both.strides);
  assert.ok(b.left.strides > 0 && b.right.strides > 0);
  const hips = (c) => c.points.map((q) => Math.round(q.hip));
  assert.deepEqual(hips(b.left), hips(a.left), "left leg unchanged");
  assert.notDeepEqual(hips(b.right), hips(a.right), "right leg changed");
  const mean = (b.left.points[4].hip * b.left.strides + b.right.points[4].hip * b.right.strides) / b.both.strides;
  near(b.both.points[4].hip, mean, 0.01, "both = average of all strides");
});

test("hip angle carries on past straight (180)", () => {
  const hip = (lean) => analyse(runner({ lean }), { heightCm: 175 }).metrics.hipExt.value;
  assert.ok(hip(-10) > 185, "leaning back with the leg behind is past straight");
  near(hip(-10) - hip(20), 30, 0.5, "30° less lean = 30° more hip angle");
});

test("symmetry needs 3 steps on each leg", () => {
  const short = analyse(runner({ secs: 1.2 }), { heightCm: 175 });
  assert.equal(short.metrics.symmetry.value, null);
  assert.equal(short.metrics.symmetry.score, null);
  assert.ok(Number.isFinite(short.overall), "the other scores still count");
});

test("arm swing is the average over the strides, not the two most extreme moments", () => {
  // upper arms swing ±30° twice a second; in one 50 ms moment they jump 40° further forward
  const frames = runner().map(({ t, p }) => {
    const q = [...p];
    const a = ((30 * Math.sin(4 * Math.PI * t) + (t > 1.1 && t < 1.15 ? 40 : 0)) * Math.PI) / 180;
    for (const L of [SIDES.left, SIDES.right]) q[L.elbow] = { x: q[L.shoulder].x + 90 * Math.sin(a), y: q[L.shoulder].y + 90 * Math.cos(a) };
    return { t, p: q };
  });
  const swing = analyse(frames, { heightCm: 175 }).metrics.armSwing.value;
  assert.ok(swing > 55 && swing < 80, `got ${swing}`);
});

test("a hidden arm is left out; a hidden leg is only flagged", () => {
  // left elbow straight (a bad guess) and hidden in most frames; right knee hidden in most frames
  const L = SIDES.left;
  const see = (mostly) =>
    runner().map(({ t, p }, i) => {
      const q = p.map((x) => ({ ...x, v: 1 }));
      const v = (i % 10 < 7) === mostly ? 0.1 : 0.9;
      q[L.elbow] = { x: (q[L.shoulder].x + q[L.wrist].x) / 2, y: (q[L.shoulder].y + q[L.wrist].y) / 2, v };
      q[SIDES.right.knee].v = v;
      return { t, p: q };
    });
  const r = analyse(see(true), { heightCm: 175 });
  assert.deepEqual([r.hiddenArms, r.hiddenLegs], [["left"], ["right"]]);
  assert.equal(r.metrics.elbow.sides.left, null);
  assert.equal(r.metrics.elbow.value, r.metrics.elbow.sides.right, "only the arm that is seen");
  assert.equal(r.steps.length, 6, "the hidden leg's steps stay in");

  const seen = analyse(see(false), { heightCm: 175 });
  assert.deepEqual([seen.hiddenArms, seen.hiddenLegs], [[], []], "hidden in 3 frames of 10 is fine");
  assert.deepEqual(analyse(runner(), { heightCm: 175 }).hiddenArms, [], "no confidence given = seen");
});

test("camera turns to a front view: later steps are left out", () => {
  const r = analyse(turn(runner(), 1.0), { heightCm: 175 });
  assert.equal(r.steps.length, 4, "steps before the turn");
  assert.equal(r.skippedSteps, 2, "steps after the turn");
});

test("block start: steps before the athlete leaves the blocks are ignored", () => {
  // back flat (torso 95° from vertical) until 0.4 s, like the "set" position
  const crouch = runner().map((f) =>
    f.t >= 0.4
      ? f
      : { t: f.t, p: f.p.map((q, j) => (j === 11 || j === 12 ? { x: f.p[23].x + 200, y: f.p[23].y + 17 } : q)) },
  );
  const r = analyse(crouch, { heightCm: 175 });
  near(r.startTime, 0.39, 0.02, "start time");
  assert.equal(r.steps.length, 5, "contact ending before 0.4 s is dropped");
  assert.equal(r.steps[0].contactTime, null, "push from the blocks has no contact time");
  assert.equal(r.steps[0].verticalOsc, null, "no bounce measured across the start");
  assert.equal(r.steps[0].events.midStance, null, "no mid-stance in the blocks");
  near(r.steps[1].contactTime, 150, 25, "first real contact");
  // the fake arms only move before the start, so no arm swing may be measured
  near(r.metrics.armSwing.value, 0, 1, "arm swing ignores the blocks");
  assert.equal(r.startAuto, true);
});

test("start time typed in by hand overrides the automatic one", () => {
  const r = analyse(runner(), { heightCm: 175, startAt: 0.4 });
  near(r.startTime, 0.39, 0.02, "start time");
  assert.equal(r.startAuto, false);
  assert.equal(r.steps.length, 5, "contact ending before 0.4 s is dropped");
  assert.equal(r.steps[0].contactTime, null, "contact spanning the start has no contact time");
});

test("standing start: first-step time, 0–5 m time and start push from the first movement", () => {
  // the model standing start holds still until 0.6 s; in pixels as analysePerfectStart() makes them
  const frames = perfectStart("standing").map(({ t, p }) => ({ t, p: p.map((q) => ({ x: q.x * 500, y: (2 - q.y) * 500 })) }));
  const typed = analyse(frames, { heightCm: 175, startAt: 0.6 }).launch;
  for (const [name, list] of [["240 fps", frames], ["30 fps", frames.filter((_, i) => i % 8 === 0)]]) {
    const auto = analyse(list, { heightCm: 175 }).launch;
    near(auto.at, 0.6, 1 / 30, `${name}: first movement found`);
    near(auto.firstStep, typed.firstStep, 1 / 30, `${name}: first step`);
    near(auto.fiveMetres, typed.fiveMetres, 1 / 30, `${name}: 0–5 m`);
    near(auto.push, typed.push, 1, `${name}: start push`);
  }
  near(typed.firstStep, 0.44, 0.02, "first step");
  assert.ok(typed.fiveMetres > 1 && typed.fiveMetres < 1.5, `0–5 m: ${typed.fiveMetres}`);
  assert.ok(typed.push > 5 && typed.push < 15, `start push: ${typed.push}`);
  assert.equal(analyse(runner(), { heightCm: 175 }).launch, null, "already running in the first frame");
  assert.equal(analyse(pan(runner()), { heightCm: 175, startAt: 0.4 }).launch, null, "a camera that follows");
});

test("new checks: head, foot strike, toes up, torso rise", () => {
  const r = analyse(runner(), { heightCm: 175 });
  near(r.metrics.head.value, 70, 2, "head in line");
  near(r.metrics.footStrike.value, -7, 2, "forefoot: heel 5 px above the toe, 40 px back");
  near(r.metrics.torsoRise.value, 0, 0.5, "constant lean");
  assert.equal(r.metrics.footStrike.score, 100);

  const up = analyse(runner({ rise: 20 }), { heightCm: 175 });
  near(up.metrics.torsoRise.value, 5, 1, "20°/s at 4 steps/s = 5° per step");

  const pointed = analyse(runner({ pointToes: true }), { heightCm: 175 });
  assert.ok(pointed.metrics.toesUp.value > r.metrics.toesUp.value + 10, "pointed toes give a bigger ankle angle");
});

test("drive phase: torso on steps 1-4, body line, step frequency limit", () => {
  const up = analyse(runner({ rise: 20 }), { heightCm: 175 });
  const first4 = up.steps.map((x) => x.torso).filter((v) => v != null).slice(0, 4);
  near(up.metrics.torso.value, first4.reduce((a, b) => a + b) / 4, 0.01, "torso = mean of steps 1-4");
  const shin4 = up.steps.map((x) => x.shin).filter((v) => v != null).slice(0, 4);
  near(up.metrics.shin.value, shin4.reduce((a, b) => a + b) / 4, 0.01, "shin = mean of steps 1-4");

  const r = analyse(runner(), { heightCm: 175 });
  const s0 = r.steps.find((x) => x.torso != null);
  near(s0.bodyLine, s0.torso - s0.shin, 0.01, "body line = trunk minus shin");
  const bent = analyse(runner({ lean: 55 }), { heightCm: 175 });
  near(bent.metrics.bodyLine.value - r.metrics.bodyLine.value, 15, 1, "15° more lean, same shins");
  assert.equal(r.metrics.stepFreq.score, 50, "4.0 steps/s is half a range below 4.3");
});

test("triple extension: knee and ankle angles are taken at toe-off", () => {
  const frames = runner();
  const r = analyse(frames, { heightCm: 175 });
  const done = r.steps.filter((x) => x.kneeExt != null);
  assert.ok(done.length >= 3);
  for (const x of done) {
    const { p } = frames.find((f) => Math.abs(f.t - x.events.toeOff) < 1e-9);
    const L = SIDES[x.side];
    near(x.kneeExt, jointAngle(p[L.hip], p[L.knee], p[L.ankle]), 5, "knee at toe-off (smoothing blurs a fast knee)");
    near(x.ankleExt, jointAngle(p[L.knee], p[L.ankle], p[L.toe]), 5, "ankle at toe-off");
  }
});

test("every metric has info for its popup", async () => {
  const { INFO } = await import("./info.js");
  const { TARGETS, CATEGORIES } = await import("./sprint.js");
  assert.deepEqual(Object.keys(TARGETS).filter((k) => !INFO[k]), []);
  // the metrics table lists metrics by category, so one outside every category would not show
  assert.deepEqual(Object.values(CATEGORIES).flat().sort(), Object.keys(TARGETS).sort());
});
