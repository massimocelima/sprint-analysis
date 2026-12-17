// The flying 10 m set-up seen from above, to scale: the 20 m run-in, the 2 cones 10 m apart, the run-out, and where
// the phone goes.
export default function SetupFlying({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const cone = (x) => <polygon points={`${x},123 ${x - 7},137 ${x + 7},137`} fill="var(--series-2)" />;
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setupFlying" className={`h-auto w-full ${className}`}>
      <title id="setupFlying">
        The flying 10 m from above. The player starts 20 m before cone A and is at full speed by cone A. The time is
        from cone A to cone B, 10 m on. The player keeps sprinting past cone B, then slows down. The phone is side-on,
        level with the middle of the 10 m.
      </title>
      <defs>
        <marker id="arrowFlying" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <text x="190" y="66" textAnchor="middle" className={text}>
        20 m run-in: get to full speed
      </text>
      <text x="380" y="66" textAnchor="middle" className={bold}>
        10 m timed
      </text>
      <text x="565" y="66" textAnchor="middle" className={text}>
        run-out
      </text>
      <line x1="40" y1="76" x2="40" y2="124" className="stroke-muted-foreground" strokeWidth="1.5" />
      <path d="M50 100 L630 100" fill="none" className="stroke-foreground" strokeWidth="1.5" markerEnd="url(#arrowFlying)" />
      {cone(310)}
      {cone(450)}
      <text x="40" y="154" textAnchor="middle" className={text}>
        Start
      </text>
      <text x="300" y="154" textAnchor="end" className={bold}>
        Cone A
      </text>
      <text x="300" y="171" textAnchor="end" className={text}>
        clock on
      </text>
      <text x="460" y="154" className={bold}>
        Cone B
      </text>
      <text x="460" y="171" className={text}>
        clock off, keep sprinting
      </text>
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1="380" y1="226" x2="310" y2="142" />
        <line x1="380" y1="226" x2="450" y2="142" />
      </g>
      <rect x="367" y="228" width="26" height="15" rx="3" className="fill-foreground" />
      <text x="356" y="240" textAnchor="end" className={text}>
        Phone, side-on, level with the middle of the 10 m
      </text>
    </svg>
  );
}
