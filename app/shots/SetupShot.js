// The shooting set-up seen from above: the run-up, the ball at the first flat cone, the second cone 3 m on, the goal, and
// the phone on the side of the kicking foot.
export default function SetupShot({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const line = "stroke-muted-foreground";
  const cone = (x) => <ellipse cx={x} cy="100" rx="10" ry="4.5" fill="var(--series-2)" />;
  return (
    <svg viewBox="0 0 680 290" role="img" aria-labelledby="setupShot" className={`h-auto w-full ${className}`}>
      <title id="setupShot">
        The shooting test from above. The ball lies at a flat cone. A second flat cone is 3 m on, on the line to the
        goal. The player runs up and shoots straight along the line. The phone is 7 to 8 m to the side, on the side of
        the kicking foot, level with a place just in front of the ball.
      </title>
      <defs>
        <marker
          id="arrowShot"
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
      {/* the run-up, a little from the side */}
      <path d="M110 48 L218 90" className="stroke-foreground" strokeWidth="1.5" markerEnd="url(#arrowShot)" />
      <text x="110" y="36" textAnchor="middle" className={text}>
        Run-up
      </text>
      {/* the shot line */}
      {cone(240)}
      {cone(420)}
      <circle cx="240" cy="96" r="8" className="fill-card stroke-foreground" strokeWidth="1.5" />
      <line
        x1="256"
        y1="96"
        x2="590"
        y2="96"
        className="stroke-foreground"
        strokeWidth="1.5"
        strokeDasharray="7 5"
        markerEnd="url(#arrowShot)"
      />
      <text x="505" y="86" textAnchor="middle" className={text}>
        Straight shot
      </text>
      <text x="240" y="128" textAnchor="middle" className={bold}>
        Ball
      </text>
      <text x="420" y="128" textAnchor="middle" className={bold}>
        Flat cone
      </text>
      <line
        x1="240"
        y1="62"
        x2="420"
        y2="62"
        className={line}
        strokeWidth="1"
        markerStart="url(#arrowShot)"
        markerEnd="url(#arrowShot)"
      />
      <text x="330" y="52" textAnchor="middle" className={text}>
        3 m
      </text>
      <path d="M612 52 L600 52 L600 140 L612 140" fill="none" className="stroke-foreground" strokeWidth="2" />
      <text x="606" y="160" textAnchor="middle" className={text}>
        Goal or net
      </text>
      {/* the phone */}
      <g className={line} strokeWidth="1" strokeDasharray="4 4">
        <line x1="310" y1="246" x2="150" y2="140" />
        <line x1="310" y1="246" x2="470" y2="140" />
      </g>
      <rect x="297" y="248" width="26" height="15" rx="3" className="fill-foreground" />
      <text x="336" y="253" className={bold}>
        Phone, on the side of the kicking foot
      </text>
      <text x="336" y="270" className={text}>
        7 to 8 m from the line, on a tripod
      </text>
    </svg>
  );
}
