import { MAX_DIFFERENCE } from "./bridge.js";

// The left leg against the right leg, over all the tests that measure each side. Rules, no AI.
// Not here: the left-right difference of the sprints. It does not show which leg is the weak one: a short step can come
// from the landing leg or from the push of the other leg.

const DAYS_APART = 28; // the tests of the two legs must be this near to each other, or they say nothing. Rough guess

// of: the number of a side. lower: less is better. small: under this % the legs are even (a test is not more exact).
// big: a clear difference, as on the page of the test. counts: false = it does not show a weak leg.
const KINDS = [
  {
    key: "one-leg", name: "One-leg jump", href: "/one-leg", label: "Jump height", unit: "cm", counts: true,
    of: (r, side) => r[side]?.heightCm, small: 5, big: ({ pct }) => pct > 10,
  },
  {
    key: "bridge", name: "One-leg bridge", href: "/bridge", label: "Full lifts", unit: "lifts", counts: true,
    of: (r) => r.reps, small: 5, big: ({ diff }) => diff > MAX_DIFFERENCE,
  },
  {
    key: "turn", name: "Change of direction", href: "/turns", label: "505 time", unit: "s", counts: true, lower: true,
    of: (r) => r.seconds, small: 2, big: ({ pct }) => pct >= 10,
  },
  {
    key: "shot", name: "Shooting", href: "/shots", label: "Ball speed", unit: "km/h", counts: false,
    of: (r) => r.ballKmh, small: 5, big: ({ pct }) => pct > 15,
  },
];

// One row for each test: [{ key, name, href, label, unit, counts, left, right, pct, weaker, big, apart }].
// pct: the difference in % of the bigger number, or null. weaker: "left", "right", or null = even or not known.
// apart: the two tests are too far apart to compare. get(key, side): the test to use, or undefined.
export function sideRows(get) {
  return KINDS.map(({ of, small, big, lower, ...kind }) => {
    const tests = [get(kind.key, "left"), get(kind.key, "right")];
    const [left, right] = ["left", "right"].map((side, i) => (tests[i] && of(tests[i].result, side)) ?? null);
    const row = { ...kind, left, right, pct: null, weaker: null, big: false, apart: false };
    if (left == null || right == null || !Math.max(left, right)) return row;
    if (Math.abs(tests[0].createdAt - tests[1].createdAt) > DAYS_APART * 24 * 60 * 60 * 1000) return { ...row, apart: true };
    const diff = Math.abs(left - right);
    const pct = (100 * diff) / Math.max(left, right);
    if (pct < small) return { ...row, pct };
    return { ...row, pct, weaker: left < right !== Boolean(lower) ? "left" : "right", big: big({ diff, pct }) };
  });
}

// The newest test of each side. tests: from coachedTests().
export const newestRows = (tests) =>
  sideRows((key, side) => tests.find((t) => t.key === key || t.key === `${key}-${side}`)?.test);
// The test before the newest one of each side. A one-leg jump test has both legs in one test: the last one that got both. lists: { [key of KINDS]: tests, newest first }.
export const rowsBefore = (lists) =>
  sideRows((key, side) =>
    lists[key]
      ?.filter((t) => !t.side || t.side === side)
      .slice(1)
      .find((t) => t.side || (t.result.left && t.result.right)),
  );

// What the rows say together: { side, clear, text }. side: the weaker leg, or null. clear: two or more tests agree, no test
// says the other leg, and at least one difference is big.
export function verdict(rows) {
  const known = rows.filter((r) => r.counts && r.pct != null);
  const [left, right] = ["left", "right"].map((side) => known.filter((r) => r.weaker === side));
  const none = (text) => ({ side: null, clear: false, text });
  if (!known.length) return none("Test both legs to see the difference.");
  if (!left.length && !right.length) return none("Both legs are about the same.");
  if (left.length && right.length) return none("The tests do not agree, so there is no clear weak leg.");
  const side = left.length ? "left" : "right";
  const votes = left.length ? left : right;
  const big = votes.some((r) => r.big);
  const clear = votes.length > 1 && big;
  const where = `in ${votes.length} of ${known.length} ${known.length === 1 ? "test" : "tests"}`;
  if (clear) return { side, clear, text: `The ${side} leg is weaker ${where}.` };
  const next = votes.length > 1 ? "The difference is small, so it is normal." : "One test is not enough proof. Look for the same leg in 2 or 3 tests.";
  return { side, clear, text: `The ${side} leg is ${big ? "" : "a little "}weaker ${where}. ${next}` };
}
