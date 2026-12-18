// A made-up runner for the tests, as MediaPipe would see it from the side.
import { SIDES } from "./sprint.js";

// Fake runner, 1.75 m tall: 1.2 m steps, 150 ms contacts, 4 steps/s, torso leaning 40°.
// hover: the foot glides 50 ms with the hips, just above the ground, before it lands.
// lean: torso tilt (°). rise: degrees per second the torso comes up. pointToes: toes point down in the air.
export function runner({ fps = 100, secs = 1.5, slowMo = 1, lean: lean0 = 40, rise = 0, pointToes = false, hover = false } = {}) {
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
