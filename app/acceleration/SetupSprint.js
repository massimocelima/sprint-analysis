// The sprint start set-up seen from above, to scale: the cones at 0 m and 10 m, and the phone about 10 m back, level
// with 5 m.
export default function SetupSprint({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const cone = (x) => <polygon points={`${x},123 ${x - 7},137 ${x + 7},137`} fill="var(--series-2)" />;
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setupSprint" className={`h-auto w-full ${className}`}>
      <title id="setupSprint">
        The sprint start from above. The player starts with the front foot at the cone at 0 m and sprints past the cone
        at 10 m. The phone is side-on, about 10 m back from the running line, level with 5 m.
      </title>
      <defs>
        <marker id="arrowSprint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <text x="340" y="66" textAnchor="middle" className={bold}>
        10 m filmed
      </text>
      <text x="600" y="66" textAnchor="middle" className={text}>
        run through
      </text>
      <path d="M160 100 L640 100" fill="none" className="stroke-foreground" strokeWidth="1.5" markerEnd="url(#arrowSprint)" />
      {cone(150)}
      {cone(530)}
      <text x="140" y="154" textAnchor="end" className={bold}>
        Cone at 0 m
      </text>
      <text x="140" y="171" textAnchor="end" className={text}>
        front foot here
      </text>
      <text x="540" y="154" className={bold}>
        Cone at 10 m
      </text>
      <text x="540" y="171" className={text}>
        keep sprinting
      </text>
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1="340" y1="226" x2="150" y2="142" />
        <line x1="340" y1="226" x2="530" y2="142" />
      </g>
      <rect x="327" y="228" width="26" height="15" rx="3" className="fill-foreground" />
      <text x="316" y="240" textAnchor="end" className={text}>
        Phone, side-on, level with 5 m
      </text>
      <text x="364" y="240" className={text}>
        about 10 m back
      </text>
    </svg>
  );
}
