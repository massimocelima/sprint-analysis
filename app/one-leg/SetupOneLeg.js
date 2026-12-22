// The one-leg jump set-up: the athlete on one leg with hands on hips, and the phone 3 to 4 m in front at hip height.
export default function SetupOneLeg({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const line = "stroke-muted-foreground";
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setupOneLeg" className={`h-auto w-full ${className}`}>
      <title id="setupOneLeg">
        The one-leg jump. The player stands on one leg with hands on hips, jumps straight up, lands on the same leg and
        holds still for 2 s: 3 jumps on the left leg, then 3 on the right leg. The phone is on a tripod 3 to 4 m in
        front of the player, at hip height, with the whole body and the feet in view.
      </title>
      <defs>
        <marker
          id="arrowOneLeg"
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
      <line x1="60" y1="200" x2="640" y2="200" className={line} strokeWidth="1.5" />
      {/* the player: hands on hips, one foot off the floor behind */}
      <g className="stroke-foreground" strokeWidth="2" strokeLinecap="round" fill="none">
        <circle cx="180" cy="82" r="10" />
        <line x1="180" y1="92" x2="180" y2="145" />
        <path d="M180 106 L166 122 L179 140" />
        <path d="M180 145 L184 172 L181 199" />
        <path d="M180 145 L181 173 L158 180" />
      </g>
      <text x="154" y="126" textAnchor="end" className={text}>
        Hands on hips
      </text>
      <line
        x1="212"
        y1="150"
        x2="212"
        y2="70"
        className="stroke-foreground"
        strokeWidth="1.5"
        markerEnd="url(#arrowOneLeg)"
      />
      <text x="226" y="126" className={bold}>
        3 jumps left, then 3 right
      </text>
      <text x="226" y="143" className={text}>
        Land on the same leg. Hold still for 2 s.
      </text>
      {/* the phone on a tripod, at hip height; the lines stop at the text */}
      <g className={line} strokeWidth="1" strokeDasharray="4 4">
        <line x1="528" y1="145" x2="180" y2="40" />
        <line x1="528" y1="145" x2="180" y2="200" />
      </g>
      <rect x="528" y="132" width="15" height="26" rx="3" className="fill-foreground" />
      <g className={line} strokeWidth="1.5">
        <line x1="535" y1="158" x2="520" y2="200" />
        <line x1="535" y1="158" x2="535" y2="200" />
        <line x1="535" y1="158" x2="550" y2="200" />
      </g>
      <text x="560" y="140" className={bold}>
        Phone, in front
      </text>
      <text x="560" y="157" className={text}>
        at hip height
      </text>
      <line
        x1="180"
        y1="222"
        x2="535"
        y2="222"
        className={line}
        strokeWidth="1"
        markerStart="url(#arrowOneLeg)"
        markerEnd="url(#arrowOneLeg)"
      />
      <text x="357" y="242" textAnchor="middle" className={text}>
        3 to 4 m: the whole body and the feet in view
      </text>
    </svg>
  );
}
