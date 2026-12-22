"use client";

import Link from "next/link";
import { useState } from "react";
import { fmt } from "@/lib/coachPayload";
import { axis } from "@/lib/progress";
import { dateText, timeText } from "../bits";

const shortDate = (d) => d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "2-digit" });
const CROWDED = 25; // with more sprints than this, only the last dot and the one under the pointer show

// One value over all sprints (two or more). points: [{ id, at, value, day }], oldest first; value is null when it was not
// measured; day: only the date counts, not the hour. target (optional): { lo, hi, noMin, noMax }, the green band. span: [from, to] puts
// the dots by date, to compare charts; without it they have equal gaps. range: fixed ends of the axis. linked: a click on a dot opens that sprint.
// Built from page elements and not SVG text, so the letters keep their size on every screen.
export default function Chart({ label, points, unit, target, range, span, linked }) {
  const [hover, setHover] = useState(null); // a point
  const measured = points.map((p, i) => ({ ...p, i })).filter((p) => p.value != null);
  if (!measured.length) {
    return <p className="flex h-36 items-center text-sm text-muted-foreground">Not measured yet.</p>;
  }

  const { lo, hi, ticks } = axis(range ?? [...measured.map((p) => p.value), ...(target ? [target.lo, target.hi] : [])]);
  // in % of the plot; the sides stay free so that a dot is never cut
  const x = (p) => 3 + (span ? (p.at - span[0]) / (span[1] - span[0]) : p.i / (points.length - 1)) * 94;
  const y = (v) => ((v - lo) / (hi - lo)) * 100;
  const band = target && [target.noMin ? 0 : y(target.lo), target.noMax ? 100 : y(target.hi)];
  const text = (v) => (unit != null ? fmt(v, unit) : `${v} out of 100`); // no unit = a score
  const last = measured.at(-1);

  function onMove(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const at = ((e.clientX - box.left) / box.width) * 100;
    setHover(measured.reduce((a, b) => (Math.abs(x(b) - at) < Math.abs(x(a) - at) ? b : a)));
  }

  return (
    <div
      role={linked ? "group" : "img"}
      aria-label={`${label}: ${text(measured[0].value)} the first time, ${text(last.value)} the last time, ${measured.length} measured`}
    >
      <div
        className="relative ml-9 h-36 text-xs tabular-nums"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-0 border-t" style={{ bottom: `${y(t)}%` }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-muted-foreground">{t}</span>
          </div>
        ))}
        {target && (
          <div
            className="absolute inset-x-0 bg-(--good) opacity-15"
            style={{ bottom: `${band[0]}%`, height: `${band[1] - band[0]}%` }}
          />
        )}
        {hover && <div className="absolute inset-y-0 border-l border-foreground/30" style={{ left: `${x(hover)}%` }} />}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <path
            d={measured.map((p, j) => `${j ? "L" : "M"}${x(p)},${100 - y(p.value)}`).join("")}
            fill="none"
            stroke="var(--series-1)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {measured.map((p) => {
          const shown = points.length <= CROWDED || p === last || p.id === hover?.id;
          const dot = (
            <span
              className={`rounded-full bg-(--series-1) ring-2 ring-card ${p.id === hover?.id ? "size-3" : "size-2.5"} ${shown ? "" : "opacity-0"}`}
            />
          );
          const place = {
            className: "absolute grid size-6 -translate-x-1/2 translate-y-1/2 place-items-center rounded-full",
            style: { left: `${x(p)}%`, bottom: `${y(p.value)}%` },
          };
          return linked ? (
            <Link
              key={p.id}
              href={`/acceleration/${p.id}`}
              aria-label={`Open the sprint of ${dateText(p.at)}: ${text(p.value)}`}
              onFocus={() => setHover(p)}
              onBlur={() => setHover(null)}
              {...place}
            >
              {dot}
            </Link>
          ) : (
            <span key={p.id} {...place}>
              {dot}
            </span>
          );
        })}
        {hover && (
          // moves with the pointer, but never past the sides of the chart
          <div
            className="pointer-events-none absolute bottom-full z-10 mb-1 rounded-lg border bg-popover px-3 py-2 whitespace-nowrap text-popover-foreground shadow-sm"
            style={{ left: `${x(hover)}%`, transform: `translateX(-${x(hover)}%)` }}
          >
            <p className="text-sm font-semibold">{text(hover.value)}</p>
            <p className="text-muted-foreground">
              {dateText(hover.at)}
              {!hover.day && `, ${timeText(hover.at)}`}
            </p>
          </div>
        )}
      </div>
      <p className="mt-2 ml-9 flex justify-between text-xs text-muted-foreground">
        <span>{shortDate(span ? new Date(span[0]) : points[0].at)}</span>
        <span>{shortDate(span ? new Date(span[1]) : points.at(-1).at)}</span>
      </p>
    </div>
  );
}

// The same numbers as a table, for all the charts on a page. columns: [{ name, value(recording) }].
export function AsTable({ recordings, columns }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted-foreground">Show as table</summary>
      <div className="mt-3 overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-left whitespace-nowrap tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-normal">Sprint</th>
              {columns.map((c) => (
                <th key={c.name} className="px-4 py-2 font-normal">
                  {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recordings.toReversed().map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-2">
                  <Link href={`/acceleration/${r.id}`} className="font-medium hover:underline">
                    {dateText(r.createdAt)}, {timeText(r.createdAt)}
                  </Link>
                </td>
                {columns.map((c) => (
                  <td key={c.name} className="px-4 py-2">
                    {c.value(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
