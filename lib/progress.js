import { CATEGORIES } from "./sprint.js";

// The six areas, each with its page address and its metrics.
export const AREAS = Object.entries(CATEGORIES).map(([name, metrics]) => ({
  name,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  metrics: metrics.filter((key) => key !== "pelvis"), // never measured: the model has no pelvis points
}));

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
