// The 10-5 hop test set-up: the athlete with hands on hips, the first jump and the 10 hops, and the phone 3 to 4 m in
// front at hip height.
export default function SetupHop({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const line = "stroke-muted-foreground";
  // the path of the feet: one normal jump, then 10 hops, drawn side by side (they are all on one spot)
  const hops = Array.from({ length: 10 }, (_, i) => `M${276 + 17 * i} 198 q8 -46 16 0`).join(" ");
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setupHop" className={`h-auto w-full ${className}`}>
      <title id="setupHop">
        The 10-5 hop test. The player stands with hands on hips, does one normal jump and then 10 quick, high hops on
        the same spot. The phone is on a tripod 3 to 4 m in front of the player, at hip height, with the whole body and
        the feet in view.
      </title>
      <defs>
        <marker
          id="arrowHop"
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
      {/* the player, hands on hips */}
      <g className="stroke-foreground" strokeWidth="2" strokeLinecap="round" fill="none">
        <circle cx="180" cy="82" r="10" />
        <line x1="180" y1="92" x2="180" y2="145" />
        <path d="M180 106 L166 122 L179 140" />
        <path d="M180 145 L176 172 L178 199" />
        <path d="M180 145 L184 172 L182 199" />
      </g>
      <text x="156" y="126" textAnchor="end" className={text}>
        Hands on hips
      </text>
      <path d="M216 198 q26 -96 52 0" className="stroke-foreground" strokeWidth="1.5" fill="none" />
      <path d={hops} className="stroke-foreground" strokeWidth="1.5" fill="none" />
      <text x="216" y="136" className={bold}>
        1. One jump
      </text>
      <text x="312" y="136" className={bold}>
        2. Then 10 quick hops
      </text>
      <text x="312" y="153" className={text}>
        all on the same spot
      </text>
      {/* the phone on a tripod, at hip height */}
      <g className={line} strokeWidth="1" strokeDasharray="4 4">
        <line x1="528" y1="145" x2="180" y2="40" />
        <line x1="528" y1="145" x2="180" y2="200" opacity="0.5" />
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
        markerStart="url(#arrowHop)"
        markerEnd="url(#arrowHop)"
      />
      <text x="357" y="242" textAnchor="middle" className={text}>
        3 to 4 m: the whole body and the feet in view
      </text>
    </svg>
  );
}
