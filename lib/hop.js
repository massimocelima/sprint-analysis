// The 10-5 hop test: one normal jump, then 10 quick, high hops in one place. The score is the average RSI of the best 5.
// Filmed from the front, with a still camera, as the drop jump (see drop.js): the times come from the feet, the jump
// heights from the time in the air, and the scale (px a metre) from gravity. frames: [{ t, p }] as in sprint.js.
import { DROP_CATEGORIES, DROP_TARGETS, dropRatings, floors, meet, springTargets } from "./drop.js";
import { dist, fit, FLIGHT, FOOT, G, kneesIn, median, UP, worstKnee } from "./jump.js";
import { smooth } from "./sprint.js";
import { withOwn } from "./targets.js";

export const HOPS = 10; // the hops of a full test
export const BEST = 5; // the hops that count
const RISE = 0.07; // the feet go up at least this much, as a part of the leg, in a hop
const CONTACT = [0.05, 0.6]; // s: a longer stop on the floor ends the set
const FALL_SECS = 0.25; // s: the feet are on the floor this soon after they start to fall

const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// { rsi, contactMs, heightCm, bendCm, kneesIn, at, times, jumps: [{ rsi, contactMs, heightCm, flight, at, bendCm,
// kneesIn, counts }] }: the averages of the best 5 hops, and the hops in video order. null with fewer than 5 hops.
// A hop is a time on the floor and the jump after it, so the first jump of the set is no hop. counts: one of the best 5.
// The other names are as in analyseDrop, but kneesIn is the average of all the hops: one bad picture does not change it.
// at and times are of the hop with the best RSI.
export function analyseHops(raw, { slowMo = 1 } = {}) {
  const found = findAirs(raw, slowMo);
  if (!found) return null;
  const { t, frames, hip, airs } = found;

  // The sets: hops with no stop between them. The longest one counts, and then the one with the best score.
  const sets = [[]];
  airs.forEach((after, i) => {
    const before = airs[i - 1];
    const contact = before && after ? (after.off - before.on) / slowMo : null;
    if (contact >= CONTACT[0] && contact <= CONTACT[1]) sets.at(-1).push({ before, after, contact });
    else sets.push([]);
  });
  const tests = sets.filter((s) => s.length >= BEST).map((s) => result(s.slice(0, HOPS)));
  if (!tests.length) return null;
  return tests.reduce((a, b) => ((b.jumps.length - a.jumps.length || b.rsi - a.rsi) > 0 ? b : a));

  function result(set) {
    const px = median(set.map((h) => h.after.px)); // one scale for all: a single short jump gives a rough one
    const cm = (dy) => (100 * dy) / px;
    const all = set.map(({ before: { on }, after: { off, flight }, contact }) => {
      const s = t.findIndex((x) => x >= on);
      const e = t.findLastIndex((x) => x <= off);
      let bottom = s;
      for (let k = s; k <= e; k++) if (hip[k] > hip[bottom]) bottom = k;
      const heightCm = (100 * G * flight ** 2) / 8;
      return {
        rsi: heightCm / 100 / contact,
        contactMs: 1000 * contact,
        heightCm,
        flight,
        at: on,
        bendCm: Math.max(0, cm(hip[bottom] - hip[s])),
        kneesIn: kneesIn(frames.slice(s, e + 1), cm),
        times: {
          touch: on,
          low: worstKnee(frames.slice(s, e + 1), cm).t,
          takeOff: off,
          top: off + (flight * slowMo) / 2,
        },
      };
    });
    const best = all.toSorted((a, b) => b.rsi - a.rsi).slice(0, BEST);
    const of = (key) => mean(best.map((h) => h[key]));
    const knee = (side) => mean(all.map((h) => h.kneesIn[side]));
    return {
      rsi: of("rsi"),
      contactMs: of("contactMs"),
      heightCm: of("heightCm"),
      bendCm: of("bendCm"),
      kneesIn: { left: knee("left"), right: knee("right") },
      at: best[0].at,
      times: best[0].times,
      pxPerM: px, // the scale, for the lines on the pictures
      jumps: all.map(({ times, ...h }) => ({ ...h, counts: best.some((b) => b.at === h.at) })),
    };
  }
}

// The jumps in a video from the front, for this test and the one-leg jump: { t, frames (smoothed), hip (y), legPx, near,
// airs: [{ off, on, flight, px, floor } | null] }. off and on: the video times of the take-off and the landing. floor: the y
// of the floor at the landing. null when there is no athlete.
export function findAirs(raw, slowMo) {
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

  // The jumps: one after each time on the floor. Each end of a jump has its own floor, because an athlete who moves to the
  // phone gets lower in the picture (and walks to the start place before the test).
  const airs = floors(low, RISE * legPx).map(air);
  return { t, frames, hip, legPx, near, airs };

  // The jump after frame i on the floor: { off, on } (video times), flight (s) and px (a metre). null when it is none.
  function air(i) {
    const to = across(i, 1);
    const from = to && across(to.at, -1);
    if (!from || to.end - from.end < 5) return null;
    const range = [from.end + 1, to.end];
    const feet = fit(t.slice(...range), low.slice(...range));
    const px = (2 * fit(t.slice(...range), hip.slice(...range)).a * slowMo ** 2) / G; // as in jump.js
    const [off, on] = [meet(feet, from.floor, -1), meet(feet, to.floor, 1)];
    const flight = (on - off) / slowMo;
    if (!(px > 0) || off == null || on == null || flight < FLIGHT[0] || flight > FLIGHT[1]) return null;
    return { off, on, flight, px, floor: to.floor };
  }

  // The floor on the other side of a jump, from frame i in direction step (1 or -1): { at, end, floor }. at: a frame on it,
  // end: the one next to the jump. null when the video ends in the air.
  function across(i, step) {
    let k = i;
    for (let top = i; low[k] <= low[top] + RISE * legPx; k += step) {
      if (!(k + step in low)) return null;
      if (low[k] < low[top]) top = k;
    }
    let at = k; // the lowest point soon after
    for (let m = k; m in low && Math.abs(t[m] - t[k]) <= FALL_SECS * slowMo; m += step) if (low[m] > low[at]) at = m;
    const on = (m) => low[m] >= low[at] - near;
    let [end, far] = [at, at];
    while (on(end - step)) end -= step;
    while (on(far + step) && Math.abs(t[far] - t[end]) <= FALL_SECS * slowMo) far += step;
    return { at, end, floor: median(low.slice(Math.min(end, far), Math.max(end, far) + 1)) };
  }
}

// The same numbers have a target as in the drop jump.
export { DROP_CATEGORIES as HOP_CATEGORIES, dropRatings as hopRatings, DROP_TARGETS as HOP_TARGETS };
export const HOP_FIXES = {
  rsi: {
    low: 'The hops are low for the time on the floor. The legs must work like a spring: stiff ankles, small bend. Cue: "hot floor". Drills: pogo jumps, ankle hops, rebound jumps.',
  },
  heightCm: {
    low: 'Low hops: the legs need more power. Push hard through the floor each time. Cue: "touch the ceiling with the head". Drills: jump squats, squats, rebound jumps.',
  },
  contactMs: {
    high: 'Too long on the floor. The knees bend too much, or the heels drop. Land on the front of the feet with stiff ankles, and hop a little lower until the contact is short. Cue: "touch and go". Drills: ankle hops, pogo jumps, calf raises.',
  },
  kneesIn: {
    high: 'The knee falls inside the foot on the floor. This is linked to knee (ACL) injuries. Fix this before all else, and do no hard jumps until the knees stay out. Cue: "knees over the toes". Drills: jump-and-stick, snap downs, lateral band walks.',
  },
};

// The ends of the groups average, above average, advanced and elite of Output Sports, for [under 18, adults].
// https://intercom.help/output-sports/en/articles/12992372-output-normative-data-10-5-test
const RSI = {
  Female: [
    [0.8, 1.1, 1.3, 1.6],
    [0.9, 1.2, 1.4, 1.7],
  ],
  Male: [
    [0.9, 1.2, 1.6, 1.9],
    [1.1, 1.4, 1.8, 2.1],
  ],
};
const OF_JUMP = 0.6; // rough: a hop is about 0.8 times as high as a drop jump (0.75 times a normal jump)

// The targets for a profile: rough ones, or the profile's own (hopTargets).
export const hopTargets = (profile = {}, when = new Date()) =>
  withOwn(springTargets(profile, when, RSI, OF_JUMP), profile.hopTargets);
