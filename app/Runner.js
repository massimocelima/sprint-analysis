import { perfectStart } from "@/lib/perfectStart";

// The model athlete from the block start into the run: one start drawn as a row of moments.
const TIMES = [0.3, 0.9, 1.25, 1.66, 2.08]; // s; 0.3 = set position
const GAP = 0.92; // body heights between figures
const frames = perfectStart("4-point");
const POSES = TIMES.map((t) => frames.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a)).p);

const n = (v) => Number((v * 100).toFixed(1));
const line = (points) => points.map((q) => `${n(q.x)},${n(1 - q.y)}`).join(" ");
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

function Figure({ p, at }) {
  const [hip, shoulder, ear] = [mid(p[23], p[24]), mid(p[11], p[12]), mid(p[7], p[8])];
  const leg = (o) => line([p[23 + o], p[25 + o], p[27 + o], p[31 + o]]);
  const arm = (o) => line([p[11 + o], p[13 + o], p[15 + o]]);
  return (
    <g
      transform={`translate(${n(at - hip.x)} 0)`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g opacity={0.45}>
        <polyline points={leg(0)} strokeWidth={5.5} />
        <polyline points={arm(0)} strokeWidth={4} />
      </g>
      <polyline points={line([hip, shoulder])} strokeWidth={10} />
      <polyline points={leg(1)} strokeWidth={6} />
      <polyline points={arm(1)} strokeWidth={4.2} />
      <circle cx={n(ear.x)} cy={n(1 - ear.y)} r={6.5} fill="currentColor" stroke="none" />
    </g>
  );
}

// Decoration only. The colour comes from the text colour.
export default function Runner({ className }) {
  const width = n(GAP * (POSES.length - 1) + 1.25);
  return (
    <svg viewBox={`0 8 ${width} 98`} className={className} aria-hidden>
      {[0, 1, 2].map((i) => (
        <line
          key={i}
          x1={0}
          x2={width}
          y1={101 + i * 2.2}
          y2={101 + i * 2.2}
          stroke="currentColor"
          strokeWidth={0.5}
          opacity={0.5 - i * 0.15}
        />
      ))}
      {POSES.map((p, i) => (
        <g key={i} opacity={0.16 + (0.84 * i) / (POSES.length - 1)}>
          <Figure p={p} at={0.4 + i * GAP} />
        </g>
      ))}
    </svg>
  );
}
