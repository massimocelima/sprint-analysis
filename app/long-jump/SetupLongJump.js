// The standing long jump set-up from the side: the 2 marks 3 m apart, the jump between them, and the phone side-on.
export default function SetupLongJump({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const arrow = { className: "stroke-foreground", strokeWidth: "1.5", fill: "none", markerEnd: "url(#arrowLong)" };
  const mark = (x) => <rect x={x - 3} y="176" width="6" height="8" fill="var(--series-2)" />;
  return (
    <svg viewBox="0 0 680 332" role="img" aria-labelledby="setupLong" className={`h-auto w-full ${className}`}>
      <title id="setupLong">
        The standing long jump from the side. The player stands with the toes at the start mark, jumps forward from two
        feet and lands on two feet. A second mark is 3 m from the start mark. The distance is from the start to the
        nearest heel. The phone is side-on, 5 to 6 m away, level with the middle of the 3 m.
      </title>
      <defs>
        <marker
          id="arrowLong"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <line x1="60" y1="180" x2="620" y2="180" className="stroke-muted-foreground" strokeWidth="1.5" />
      {mark(170)}
      {mark(530)}
      <g className="stroke-foreground" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* the start: a dip, with the arms back */}
        <circle cx="172" cy="78" r="9" />
        <path d="M166 88 L140 126 L168 148 L154 176 L170 176" />
        <path d="M162 94 L138 96 L120 84" />
        {/* the landing: a squat, with the arms to the front */}
        <g opacity="0.45">
          <circle cx="428" cy="88" r="9" />
          <path d="M422 98 L392 132 L424 148 L414 176 L430 176" />
          <path d="M418 104 L440 116 L462 110" />
        </g>
      </g>
      <path d="M200 74 Q300 6 396 76" {...arrow} />
      <text x="298" y="30" textAnchor="middle" className={bold}>
        Jump to the front
      </text>
      <text x="170" y="202" textAnchor="middle" className={bold}>
        Start mark
      </text>
      <text x="530" y="202" textAnchor="middle" className={bold}>
        3 m mark
      </text>
      <line
        x1="172"
        y1="218"
        x2="412"
        y2="218"
        className="stroke-foreground"
        strokeWidth="1"
        markerStart="url(#arrowLong)"
        markerEnd="url(#arrowLong)"
      />
      <text x="292" y="236" textAnchor="middle" className={text}>
        the distance: toes to the nearest heel
      </text>
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1="350" y1="290" x2="150" y2="246" />
        <line x1="350" y1="290" x2="550" y2="246" />
      </g>
      <rect x="337" y="292" width="26" height="15" rx="3" className="fill-foreground" />
      <text x="376" y="300" className={bold}>
        Phone, side-on
      </text>
      <text x="376" y="317" className={text}>
        5 to 6 m away, level with the middle of the 3 m
      </text>
    </svg>
  );
}
