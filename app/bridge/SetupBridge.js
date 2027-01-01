// The one-leg bridge set-up from the side: the body on the floor and in one line, the box, and the phone side-on.
export default function SetupBridge({ className = "" }) {
  const text = "fill-muted-foreground text-[13px]";
  const bold = "fill-foreground text-[13px] font-medium";
  return (
    <svg viewBox="0 0 680 332" role="img" aria-labelledby="setupBridge" className={`h-auto w-full ${className}`}>
      <title id="setupBridge">
        The one-leg bridge from the side. The athlete lies on the back, with one heel on a box of 60 cm and the knee bent
        a little. The hips go up until the shoulder, the hip and the knee are in one line. The other leg stays in the air.
        The phone is side-on, 3 m away, as high as the box.
      </title>
      <defs>
        <marker id="arrowBridge" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" />
        </marker>
      </defs>
      <line x1="60" y1="240" x2="620" y2="240" className="stroke-muted-foreground" strokeWidth="1.5" />
      <rect x="418" y="134" width="96" height="106" rx="3" fill="var(--series-2)" opacity="0.35" />
      <text x="466" y="182" textAnchor="middle" className={bold}>
        Box
      </text>
      <text x="466" y="200" textAnchor="middle" className={text}>
        60 cm
      </text>
      <g className="stroke-foreground" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <circle cx="180" cy="224" r="12" />
        {/* the start: the hips on the floor */}
        <path d="M200 222 L300 226 L360 158 L437 122" opacity="0.35" />
        {/* the top: one line from the shoulder to the knee */}
        <path d="M200 222 L280 160 L351 108 L437 122 L444 94" />
        <path d="M280 160 L322 84 L392 68 L400 44" />
      </g>
      <path d="M264 212 L264 184" className="stroke-foreground" strokeWidth="1.5" fill="none" markerEnd="url(#arrowBridge)" />
      <text x="232" y="126" textAnchor="end" className={bold}>
        Hips up, in one line
      </text>
      <text x="232" y="143" textAnchor="end" className={text}>
        shoulder, hip and knee
      </text>
      <text x="530" y="112" className={bold}>
        Heel on the box
      </text>
      <text x="530" y="129" className={text}>
        knee bent a little
      </text>
      <text x="416" y="52" className={text}>
        the other leg stays in the air
      </text>
      <g className="stroke-muted-foreground" strokeWidth="1" strokeDasharray="4 4">
        <line x1="330" y1="290" x2="160" y2="250" />
        <line x1="330" y1="290" x2="500" y2="250" />
      </g>
      <rect x="317" y="292" width="26" height="15" rx="3" className="fill-foreground" />
      <text x="356" y="300" className={bold}>
        Phone, side-on
      </text>
      <text x="356" y="317" className={text}>
        3 m away, as high as the box
      </text>
    </svg>
  );
}
