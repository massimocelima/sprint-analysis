import { CATEGORIES, TARGETS } from "./sprint.js";

// The six areas, each with its page address and its metrics.
export const AREAS = Object.entries(CATEGORIES).map(([name, metrics]) => ({
  name,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  metrics: metrics.filter((key) => key !== "pelvis"), // never measured: the model has no pelvis points
}));

// "Torso angle (steps 1–4)" -> "torso angle"
const label = (key) => TARGETS[key].label.replace(/ \(.*/, "").toLowerCase();

// The areas that these metrics are in, as [address of the progress page, name, names of the metrics]. helps: the
// same, from drills.json, for a drill of another test (the jump, the drop jump or the 505).
export const areasOf = (metrics, helps) =>
  helps ??
  AREAS.map((a) => [`/progress/${a.slug}`, a.name, a.metrics.filter((key) => metrics.includes(key)).map(label)]).filter(
    ([, , names]) => names.length,
  );

// A chart's value axis: from lo to hi with round numbers as ticks, wide enough for all the values.
export function axis(values) {
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const rough = (max - min || Math.abs(max) || 1) / 3;
  const ten = 10 ** Math.floor(Math.log10(rough));
  const step = ten * [1, 2, 5, 10].find((m) => m * ten >= rough * 0.999);
  const [from, to] = [Math.floor(min / step), Math.ceil(max / step)];
  const ticks = [];
  for (let i = from; i <= Math.max(to, from + 1); i++) ticks.push(Number((i * step).toFixed(6)));
  return { lo: ticks[0], hi: ticks.at(-1), ticks };
}
