// The jump set-up seen from the side: the athlete with hands on hips, and the phone 3 to 4 m away at hip height.
export default function SetupJump({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setupJump" className={`h-auto w-full ${className}`}>
      <title id="setupJump">
        The jump from the side. The player stands with hands on hips, dips and jumps straight up, and lands on the same
        spot. The phone is on a tripod 3 to 4 m to the side, at hip height, with the whole body and the feet in view.
      </title>
      <defs>
        <marker id="arrowJump" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <line x1="60" y1="200" x2="620" y2="200" className="stroke-muted-foreground" strokeWidth="1.5" />
      {/* the player, hands on hips */}
      <g className="stroke-foreground" strokeWidth="2" strokeLinecap="round" fill="none">
        <circle cx="200" cy="82" r="10" />
        <line x1="200" y1="92" x2="200" y2="145" />
        <path d="M200 106 L186 122 L199 140" />
        <path d="M200 145 L196 172 L198 199" />
        <path d="M200 145 L204 172 L202 199" />
      </g>
      <line x1="235" y1="150" x2="235" y2="70" className="stroke-foreground" strokeWidth="1.5" markerEnd="url(#arrowJump)" />
      <text x="248" y="116" className={bold}>
        Jump straight up
      </text>
      <text x="248" y="133" className={text}>
        land on the same spot
      </text>
      <text x="176" y="126" textAnchor="end" className={text}>
        Hands on hips
      </text>
      {/* the phone on a tripod, at hip height */}
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1="508" y1="145" x2="200" y2="40" />
        <line x1="508" y1="145" x2="200" y2="200" />
      </g>
      <rect x="508" y="132" width="15" height="26" rx="3" className="fill-foreground" />
      <g className="stroke-muted-foreground" strokeWidth="1.5">
        <line x1="515" y1="158" x2="500" y2="200" />
        <line x1="515" y1="158" x2="515" y2="200" />
        <line x1="515" y1="158" x2="530" y2="200" />
      </g>
      <text x="540" y="140" className={bold}>
        Phone, side-on
      </text>
      <text x="540" y="157" className={text}>
        at hip height
      </text>
      <line x1="200" y1="222" x2="515" y2="222" className="stroke-muted-foreground" strokeWidth="1" markerStart="url(#arrowJump)" markerEnd="url(#arrowJump)" />
      <text x="357" y="242" textAnchor="middle" className={text}>
        3 to 4 m: the whole body and the feet in view
      </text>
    </svg>
  );
}
