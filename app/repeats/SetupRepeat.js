// The repeat sprint set-up seen from above, to scale: 2 cones 30 m apart, sprints there and back, and the phone side-on.
export default function SetupRepeat({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const x = (m) => 90 + 16 * m; // 16 px a metre
  const arrow = { className: "stroke-foreground", strokeWidth: "1.5", fill: "none", markerEnd: "url(#arrowRepeat)" };
  return (
    <svg viewBox="0 0 680 270" role="img" aria-labelledby="setupRepeat" className={`h-auto w-full ${className}`}>
      <title id="setupRepeat">
        The repeat sprints from above. 2 cones are 30 m apart. Sprint 1 goes from cone A past cone B. Sprint 2 goes back
        from cone B past cone A, and so on, 6 times. A new sprint starts each 30 s. The phone is side-on, about 25 m back,
        level with the middle.
      </title>
      <defs>
        <marker id="arrowRepeat" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <text x={x(15)} y="36" textAnchor="middle" className={bold}>
        6 sprints of 30 m, a new one each 30 s
      </text>
      <text x={x(15)} y="66" textAnchor="middle" className={text}>
        sprints 1, 3 and 5
      </text>
      <path d={`M${x(0)} 76 L${x(30) + 44} 76`} {...arrow} />
      <path d={`M${x(30)} 102 L${x(0) - 44} 102`} {...arrow} />
      <text x={x(15)} y="122" textAnchor="middle" className={text}>
        sprints 2, 4 and 6
      </text>
      {[0, 30].map((m) => (
        <g key={m}>
          <polygon points={`${x(m)},123 ${x(m) - 7},137 ${x(m) + 7},137`} fill="var(--series-2)" />
          <text x={x(m)} y="157" textAnchor="middle" className={bold}>
            Cone {m ? "B" : "A"}
          </text>
        </g>
      ))}
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1={x(15)} y1="232" x2={x(0) - 30} y2="176" />
        <line x1={x(15)} y1="232" x2={x(30) + 30} y2="176" />
      </g>
      <rect x={x(15) - 13} y="234" width="26" height="15" rx="3" className="fill-foreground" />
      <text x={x(15) + 24} y="242" className={bold}>
        Phone, side-on
      </text>
      <text x={x(15) + 24} y="259" className={text}>
        about 25 m back, level with the middle
      </text>
    </svg>
  );
}
