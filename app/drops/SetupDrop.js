// The drop jump set-up: the athlete on a low box, the landing in front of it, and the phone 3 to 4 m away at hip height.
export default function SetupDrop({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  const player = (
    <>
      <circle cx="0" cy="-118" r="10" />
      <line x1="0" y1="-108" x2="0" y2="-55" />
      <path d="M0 -94 L-14 -78 L-1 -60" />
      <path d="M0 -55 L-4 -28 L-2 -1" />
      <path d="M0 -55 L4 -28 L2 -1" />
    </>
  );
  const arrow = { className: "stroke-foreground", strokeWidth: "1.5", fill: "none", markerEnd: "url(#arrowDrop)" };
  return (
    <svg viewBox="0 0 680 260" role="img" aria-labelledby="setupDrop" className={`h-auto w-full ${className}`}>
      <title id="setupDrop">
        The drop jump. The player stands on a 30 cm box with hands on hips, steps off, lands on two feet in front of the
        box and jumps straight up at once. The phone is on a tripod 3 to 4 m in front of the player, at hip height, with
        the box, the whole body and the feet in view.
      </title>
      <defs>
        <marker
          id="arrowDrop"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path
            d="M2 1L8 5L2 9"
            fill="none"
            stroke="context-stroke"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      </defs>
      <line x1="40" y1="200" x2="620" y2="200" className="stroke-muted-foreground" strokeWidth="1.5" />
      <rect x="112" y="178" width="52" height="22" className="fill-muted stroke-foreground" strokeWidth="1.5" />
      <text x="104" y="194" textAnchor="end" className={text}>
        30 cm box
      </text>
      <g className="stroke-foreground" strokeWidth="2" strokeLinecap="round" fill="none">
        <g transform="translate(142 178)">{player}</g>
        <g transform="translate(232 200)" opacity="0.45">
          {player}
        </g>
      </g>
      <path d="M170 172 Q196 172 212 194" {...arrow} />
      <path d="M262 160 V78" {...arrow} />
      <text x="112" y="88" textAnchor="end" className={bold}>
        1. Step off
      </text>
      <text x="274" y="132" className={bold}>
        2. Jump up at once
      </text>
      <text x="274" y="149" className={text}>
        fast off the floor
      </text>
      {/* the phone on a tripod, at hip height */}
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1="528" y1="145" x2="142" y2="26" />
        <line x1="528" y1="145" x2="232" y2="200" />
      </g>
      <rect x="528" y="132" width="15" height="26" rx="3" className="fill-foreground" />
      <g className="stroke-muted-foreground" strokeWidth="1.5">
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
        x1="232"
        y1="222"
        x2="535"
        y2="222"
        className="stroke-muted-foreground"
        strokeWidth="1"
        markerStart="url(#arrowDrop)"
        markerEnd="url(#arrowDrop)"
      />
      <text x="384" y="242" textAnchor="middle" className={text}>
        3 to 4 m: the box, the whole body and the feet in view
      </text>
    </svg>
  );
}
