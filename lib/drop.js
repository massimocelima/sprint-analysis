// The drop jump: the athlete steps off a low box, lands on two feet and jumps up at once. Filmed from the front, with
// a still camera, as the jump test (see jump.js): the jump height comes from the time in the air, and the scale (px a
// metre) from gravity. frames: [{ t, p }] as in sprint.js. One video can hold a few drops: the one with the best RSI counts.
import {
  dist,
  fit,
  FLIGHT,
  floors,
  FOOT,
  G,
  jumpTargets,
  kneesIn,
  median,
  meet,
  TOES_DOWN,
  UP,
  worstKnee,
} from "./jump.js";
import { smooth } from "./sprint.js";
import { ageOf, ratings, withOwn } from "./targets.js";

const TURN = 0.1; // the feet go up at least this much, as a part of the leg, in a jump
const ON_BOX = 0.75; // s: for this long before the landing the feet are above the floor. Longer than any jump.
const CONTACT = [0.05, 1]; // s: a longer stop on the floor is not a drop jump
const FALL_END = 0.1; // s: before this the feet are clearly above the floor
const FALL_SECS = 0.12; // s: the last part of the fall, to find the landing
const DOWN = 0.03; // m: a toe joint this near to its place on the floor = the foot is down. It sinks as the heel comes down.

// { rsi, contactMs, heightCm, flight, at, bendCm, kneesIn, landingDropCm, times, jumps: [the same for each drop] }: the
// drop with the best RSI, and all of them in video order. null when none is found.
// rsi: the height in m / the contact in s. The contact is from the first foot down to the last foot up, as on a jump mat.
// at: video time of the landing from the box. bendCm: how far the hips go down on the floor. kneesIn: { left, right },
// the most cm a knee comes inside its ankle on the floor. landingDropCm: the hips at the last landing, lower than at the
// take-off (bent legs). times: the video times of the key moments.
export function analyseDrop(raw, { slowMo = 1 } = {}) {
  if (raw.length < 10) return null;
  const n = raw.length;
  const t = raw.map((f) => f.t);
  const legPx = median(raw.map(({ p }) => (dist(p[23], p[27]) + dist(p[24], p[28])) / 2));
  if (!legPx) return null;
  const near = UP * legPx; // px: this close to the floor = on it
  const low = raw.map(({ p }) => Math.max(...FOOT.map((i) => p[i].y))); // y grows down the picture
  const fps = (n - 1) / (t[n - 1] - t[0]);
  const frames = smooth(raw, Math.max(1, Math.round(fps / 60)));
  const hip = frames.map(({ p }) => (p[23].y + p[24].y) / 2);

  // Each floor is found on its own: an athlete who lands a little nearer to the phone is lower in the picture.
  const all = (scale) =>
    floors(low, TURN * legPx)
      .map((i) => drop(i, scale))
      .filter(Boolean);
  const jumps = all(median(all().map((j) => j.pxPerM))); // one scale for all: a single short jump gives a rough one
  if (!jumps.length) return null;
  return { ...jumps.reduce((a, b) => (b.rsi > a.rsi ? b : a)), jumps };

  // The drop jump that has its contact around frame i, or null. scale: px a metre, or its own.
  function drop(i, scale) {
    let [s, e] = [i, i]; // the first and last frame on the floor
    while (s > 0 && low[s - 1] >= low[i] - near) s--;
    while (e < n - 1 && low[e + 1] >= low[i] - near) e++;
    const floor = median(low.slice(s, e + 1));
    // the box, without the end of the fall
    const before = low.filter((_, k) => t[k] < t[s] - FALL_END * slowMo && t[k] >= t[s] - ON_BOX * slowMo);
    if (!before.length || before.some((y) => y >= floor - 2 * near)) return null; // not from a box

    // the jump: up to the top and down again, to the floor where it lands
    let top = e;
    for (let k = e; k < n && t[k] <= t[e] + FLIGHT[1] * slowMo; k++) {
      if (low[k] < low[top]) top = k;
      if (low[k] > low[top] + TURN * legPx) break;
    }
    const down = t[top] + 1.2 * (t[top] - t[e]); // the way down takes as long as the way up; a little later it is over
    const after = low.filter((_, k) => t[k] >= down && t[k] <= down + 0.2 * slowMo);
    if (!after.length) return null; // the video ends in the air
    const floor2 = median(after);
    let land = top;
    while (land < n && low[land] < floor2 - near) land++;
    const air = [e + 1, land];
    if (land - e < 5) return null;
    const feet = fit(t.slice(...air), low.slice(...air));
    const hips = fit(t.slice(...air), hip.slice(...air));
    const own = (2 * hips.a * slowMo ** 2) / G; // as in jump.js
    const px = scale ?? own;
    const off = meet(feet, floor - TOES_DOWN * px, -1);
    const on = meet(feet, floor2 - TOES_DOWN * px, 1);
    if (!(own > 0) || off == null || on == null) return null;

    // the landing from the box, of the first foot: where the end of its fall, under the same gravity, meets the floor
    const at = Math.min(
      ...[31, 32].map((toe) => {
        const ys = raw.map(({ p }) => p[toe].y);
        const rest = median(ys.slice(s, e + 1));
        let k = s;
        while (ys[k] < rest - DOWN * px) k++;
        while (k > 1 && ys[k - 1] >= rest - DOWN * px) k--;
        const fall = ys.map((_, m) => m).filter((m) => m < k && t[m] >= t[k] - FALL_SECS * slowMo);
        const line = fitLine(
          fall.map((m) => t[m] - t[k]),
          fall.map((m) => ys[m] - hips.a * (t[m] - t[k]) ** 2),
        );
        const touch = line && meet({ a: hips.a, ...line, mid: t[k] }, rest - TOES_DOWN * px, 1);
        return Math.min(Math.max(touch ?? t[k], t[k - 1]), t[k]);
      }),
    );

    const flight = (on - off) / slowMo;
    const contact = (off - at) / slowMo;
    if (flight < FLIGHT[0] || flight > FLIGHT[1] || contact < CONTACT[0] || contact > CONTACT[1]) return null;
    const cm = (dy) => (100 * dy) / px;
    let bottom = s;
    for (let k = s; k <= e; k++) if (hip[k] > hip[bottom]) bottom = k;
    const heightCm = (100 * G * flight ** 2) / 8;
    return {
      rsi: heightCm / 100 / contact,
      contactMs: 1000 * contact,
      heightCm,
      flight,
      at,
      bendCm: cm(hip[bottom] - hip[t.findIndex((x) => x >= at)]),
      kneesIn: kneesIn(frames.slice(s, e + 1), cm),
      landingDropCm: cm(hips.at(on) - hips.at(off)),
      pxPerM: px, // the scale, for the lines on the pictures
      times: {
        touch: at,
        low: worstKnee(frames.slice(s, e + 1), cm).t,
        takeOff: off,
        top: (off + on) / 2,
        landing: Math.min(on, t[n - 1]),
      },
    };
  }
}

// The best-fit line y = b·x + c, or null with fewer than 2 points.
function fitLine(xs, ys) {
  if (xs.length < 2) return null;
  const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  const [mx, my] = [mean(xs), mean(ys)];
  const b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  return { b, c: my - b * mx };
}

// The drop jump numbers that have a target, as in jump.js.
export const DROP_TARGETS = {
  rsi: { label: "RSI", unit: "", issue: "A low jump, or too long on the floor" },
  heightCm: { label: "Jump height", unit: "cm", issue: "A low jump after the landing" },
  contactMs: { label: "Ground contact", unit: "ms", issue: "Too long on the floor" },
  kneesIn: { label: "Knee in", unit: "cm", issue: "The knee falls inside the ankle" },
};
export const DROP_CATEGORIES = { Output: ["rsi", "heightCm"], "On the floor": ["contactMs", "kneesIn"] };
export const DROP_FIXES = {
  rsi: {
    low: 'The jump is low for the time on the floor. The legs must work like a spring: stiff ankles, small bend. Cue: "hot floor". Drills: pogo jumps, ankle hops, rebound jumps.',
  },
  heightCm: {
    low: 'A low jump after the landing: the legs need more power. Push hard through the floor. Cue: "touch the ceiling with the head". Drills: jump squats, box jumps, squats, kettlebell swings.',
  },
  contactMs: {
    high: 'Too long on the floor. The knees bend too much, or the heels drop. Land on the front of the feet with stiff ankles. If it does not help, use a lower box. Cue: "touch and go". Drills: ankle hops, pogo jumps, calf raises.',
  },
  kneesIn: {
    high: 'The knee falls inside the foot on the floor. This is linked to knee (ACL) injuries. Fix this before all else, and use a lower box until the knees stay out. Cue: "knees over the toes". Drills: jump-and-stick, snap downs, lateral band walks.',
  },
};

// RSI: the ends of the groups average, above average, advanced and elite of Output Sports, for [under 18, adults].
// https://intercom.help/output-sports/en/articles/13130304-output-normative-data-drop-jump
const RSI = {
  Female: [
    [0.6, 0.7, 1, 1.3],
    [0.7, 1, 1.3, 1.6],
  ],
  Male: [
    [0.7, 1, 1.4, 1.8],
    [1, 1.4, 1.8, 2.2],
  ],
};
const LEVELS = ["Beginner", "Representative", "Elite"]; // no level = Beginner
// Up to this age, the under-18 RSI times this. The RSI grows with age, but the time on the floor does not (Laffaye 2016:
// 1.4 at 11-12 years to 2.2 at 19-20 in boys, 1.1 to 1.7 in girls). Boys of elite clubs: 1.26 under 15, 1.54 under 17 and
// 1.65 under 19 (Škorik 2026); club boys of 12 and 13: 1.0 (Namiki 2025).
const YOUNG = [
  [11, 0.7],
  [13, 0.8],
  [15, 0.9],
];
const OF_JUMP = 0.75; // rough: a jump with a short contact is lower than one with a dip

// The targets for a profile, as jumpTargets in jump.js: rough ones, or the profile's own (dropTargets).
export const dropTargets = (profile = {}, when = new Date()) =>
  withOwn(springTargets(profile, when, RSI, OF_JUMP), profile.dropTargets);

// The rough targets of a test with a short contact. rsi: a table as RSI. ofJump: the height, as a part of a normal jump.
export function springTargets(profile, when, rsi, ofJump) {
  const age = ageOf(profile, when) ?? 99; // no age = an adult
  const adult = age >= 18;
  const k = YOUNG.find(([max]) => age < max + 1)?.[1] ?? 1;
  const level = Math.max(0, LEVELS.indexOf(profile.level));
  const groups = (rsi[profile.sex] ? [rsi[profile.sex]] : Object.values(rsi)).map((g) => g[+adult]); // no sex = both
  const { lo, hi } = jumpTargets({ ...profile, jumpTargets: null }, when).heightCm;
  return {
    rsi: {
      lo: +(k * Math.min(...groups.map((g) => g[level]))).toFixed(2),
      hi: +(k * Math.max(...groups.map((g) => g[Math.min(level + 2, 3)]))).toFixed(2),
      noMax: true, // more is always better: see score in sprint.js
    },
    heightCm: { lo: Math.round(ofJump * lo), hi: Math.round(ofJump * hi), noMax: true },
    contactMs: { lo: 150, hi: 250, noMin: true },
    kneesIn: { lo: -5, hi: 3, noMin: true }, // 0 or less = the knee stays over the foot
  };
}

// The scores of a drop jump (see ratings in targets.js), with sides { left, right } for the knees.
export function dropRatings(r, targets) {
  const knees = [r.kneesIn?.left, r.kneesIn?.right].filter(Number.isFinite);
  const values = { ...r, kneesIn: knees.length ? Math.max(...knees) : null };
  const rated = ratings(values, DROP_TARGETS, targets, DROP_CATEGORIES);
  rated.metrics.kneesIn.sides = r.kneesIn;
  return rated;
}
