// The 505 set-up seen from above: the run-in, the 2 cones 5 m apart, the turn, and where the phone goes.
export default function Setup505({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const cone = (x) => <polygon points={`${x},123 ${x - 7},137 ${x + 7},137`} fill="var(--series-2)" />;
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setup505" className={`h-auto w-full ${className}`}>
      <title id="setup505">
        The 505 from above. The player starts 10 m before cone A, sprints 5 m on to the turn line at cone B, turns, and
        sprints back past cone A. The phone is side-on, level with the middle of the 5 m.
      </title>
      <defs>
        <marker id="arrow505" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <text x="240" y="66" textAnchor="middle" className={text}>
        10 m run-in
      </text>
      <text x="510" y="66" textAnchor="middle" className={text}>
        5 m
      </text>
      <line x1="60" y1="76" x2="60" y2="124" className="stroke-muted-foreground" strokeWidth="1.5" />
      <line x1="600" y1="76" x2="600" y2="124" stroke="var(--series-2)" strokeWidth="2" />
      <path
        d="M70 86 L586 86 Q602 100 586 114 L428 114"
        fill="none"
        className="stroke-foreground"
        strokeWidth="1.5"
        markerEnd="url(#arrow505)"
      />
      {cone(420)}
      {cone(600)}
      <text x="60" y="154" textAnchor="middle" className={text}>
        Start
      </text>
      <text x="410" y="154" textAnchor="end" className={bold}>
        Cone A
      </text>
      <text x="410" y="171" textAnchor="end" className={text}>
        clock on and off
      </text>
      <text x="612" y="154" className={bold}>
        Cone B
      </text>
      <text x="612" y="171" className={text}>
        turn line
      </text>
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1="510" y1="226" x2="420" y2="142" />
        <line x1="510" y1="226" x2="600" y2="142" />
      </g>
      <rect x="497" y="228" width="26" height="15" rx="3" className="fill-foreground" />
      <text x="486" y="240" textAnchor="end" className={text}>
        Phone, side-on, level with the middle of the 5 m
      </text>
    </svg>
  );
}
