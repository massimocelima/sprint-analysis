// The sprint times set-up seen from above, to scale: the cones at 0, 5, 10 and 30 m, and the phone about 25 m back,
// level with 15 m.
export default function SetupTimes({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const x = (m) => 60 + 18 * m; // 18 px a metre
  const cone = (m) => <polygon key={m} points={`${x(m)},123 ${x(m) - 7},137 ${x(m) + 7},137`} fill="var(--series-2)" />;
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setupTimes" className={`h-auto w-full ${className}`}>
      <title id="setupTimes">
        The sprint times from above. Cones on the running line at 0, 5, 10 and 30 m. The player starts with the front
        foot at the 0 m cone and sprints past the 30 m cone. The phone is side-on, about 25 m back, level with 15 m.
      </title>
      <defs>
        <marker id="arrowTimes" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <text x={x(15)} y="66" textAnchor="middle" className={bold}>
        30 m filmed
      </text>
      <text x="640" y="66" textAnchor="middle" className={text}>
        run through
      </text>
      <path d={`M${x(0) + 10} 100 L665 100`} fill="none" className="stroke-foreground" strokeWidth="1.5" markerEnd="url(#arrowTimes)" />
      {[0, 5, 10, 30].map(cone)}
      {[0, 5, 10, 30].map((m) => (
        <text key={m} x={x(m)} y="157" textAnchor="middle" className={bold}>
          {m} m
        </text>
      ))}
      <text x={x(0) - 12} y="174" className={text}>
        front foot here
      </text>
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1={x(15)} y1="226" x2={x(0)} y2="186" />
        <line x1={x(15)} y1="226" x2={x(30)} y2="186" />
      </g>
      <rect x={x(15) - 13} y="228" width="26" height="15" rx="3" className="fill-foreground" />
      <text x={x(15) - 24} y="240" textAnchor="end" className={text}>
        Phone, side-on, level with 15 m
      </text>
      <text x={x(15) + 24} y="240" className={text}>
        about 25 m back
      </text>
    </svg>
  );
}
