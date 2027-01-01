// Parts to draw a drill: an athlete from the side in any pose, mini hurdles, and marks with words.
// Units: cm, for an athlete of about 180 cm. x goes forward, y goes down, the ground is y = 0.
// The pictures are always on a dark panel, so the colours are the same in light and dark mode.
const INK = {
  skin: "#d3e2e2",
  far: "#5f7d82",
  shirt: "#46d1bd",
  shorts: "#17897d",
  farShorts: "#12685f",
  hair: "#8fa9ac",
};
export const MARK = "#ffd166";
export const BAD = "#ff7b72";
const HURDLE = "#f47230";

export const LEN = { thigh: 44, shin: 43, trunk: 50, upperArm: 29, forearm: 25 };
const SOLE = [
  [-7, 8],
  [19, 8],
]; // heel and toe, from the ankle
const FRONT_SOLE = [
  [-5, 9],
  [5, 9],
];
// Half the width of the body, seen from the front.
const HALF = { hip: 9, shoulder: 15 };
// Where the limbs of one side start: { hip, shoulder }. side: -1 = left in the picture, 1 = right, 0 = the middle (from the side).
export const roots = (hip, shoulder, lean, side) => {
  const out = (p, half) => ({ x: p.x + side * half * Math.cos(rad(lean)), y: p.y + side * half * Math.sin(rad(lean)) });
  return { hip: out(hip, HALF.hip), shoulder: out(shoulder, HALF.shoulder) };
};

const rad = (d) => (d * Math.PI) / 180;
// A leg can have a 4th number: how long the shin looks when it goes away from us, in a body from the front.
// Angles: 0 = straight down, 90 = straight forward, minus = back.
const from = (p, angle, len) => ({ x: p.x + Math.sin(rad(angle)) * len, y: p.y + Math.cos(rad(angle)) * len });
const n = (v) => Number(v.toFixed(1));

// A point on the way from a to b: 0 is a, 1 is b.
export const between = (a, b, part) => ({ x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part });

// The joints of a pose, with the hip at x and its lowest foot on the ground (or `up` cm above it).
// With `high`, the hip is at that height: for a body that lies, kneels or is on a box.
// facing: only for a standing body from the front. It is the side of the near limbs: -1 = left in the picture, 1 = right.
// pose: { lean, near: { leg: [thigh, shin, foot], arm: [upper, lower] }, far: the same, up }. foot: 90 = flat, more = toes up.
export function joints({ lean = 0, near, far, up = 0, high, facing = 0 }, x = 0) {
  const limbs = (hip) => {
    const shoulder = from(hip, 180 - lean, LEN.trunk);
    const side = ({ leg, arm }, at) => {
      const root = roots(hip, shoulder, lean, at);
      const knee = from(root.hip, leg[0], LEN.thigh);
      const ankle = from(knee, leg[1], leg[3] ?? LEN.shin);
      const turn = rad(facing ? 0 : 90 - leg[2]);
      const sole = (facing ? FRONT_SOLE : SOLE).map(([a, b]) => ({
        x: ankle.x + a * Math.cos(turn) - b * Math.sin(turn),
        y: ankle.y + a * Math.sin(turn) + b * Math.cos(turn),
      }));
      const elbow = from(root.shoulder, arm[0], LEN.upperArm);
      return { ...root, knee, ankle, turn: 90 - leg[2], sole, elbow, hand: from(elbow, arm[1], LEN.forearm) };
    };
    return { hip, shoulder, head: from(shoulder, 180 - lean, 25), near: side(near, facing), far: side(far, -facing) };
  };
  if (high != null) return limbs({ x, y: -high });
  const { near: a, far: b } = limbs({ x, y: 0 });
  return limbs({ x, y: -up - Math.max(...[...a.sole, ...b.sole].map((p) => p.y)) });
}

// A pose to walk or run: the elbows are bent about 90°, so each arm needs only the angle of its upper part.
export const pose = (lean, nearLeg, farLeg, nearArm, farArm, up) => ({
  lean,
  up,
  near: { leg: nearLeg, arm: [nearArm, nearArm + 92] },
  far: { leg: farLeg, arm: [farArm, farArm + 92] },
});

// The same pose with the other leg and arm in front.
export const swap = (p) => ({ ...p, near: p.far, far: p.near });

// A limb: two circles and the skin between them.
function Limb({ a, b, r, fill }) {
  const [ra, rb] = r;
  const along = Math.atan2(b.y - a.y, b.x - a.x);
  const open = Math.acos((ra - rb) / Math.hypot(b.x - a.x, b.y - a.y));
  const on = (p, radius, angle) => `${n(p.x + radius * Math.cos(angle))},${n(p.y + radius * Math.sin(angle))}`;
  return (
    <path
      fill={fill}
      d={`M${on(a, ra, along + open)}L${on(b, rb, along + open)}A${rb},${rb} 0 ${open > Math.PI / 2 ? 1 : 0} 0 ${on(b, rb, along - open)}L${on(a, ra, along - open)}A${ra},${ra} 0 ${open > Math.PI / 2 ? 0 : 1} 0 ${on(a, ra, along + open)}Z`}
    />
  );
}

function Leg({ hip, side, skin, shorts, shoe }) {
  const hem = between(hip, side.knee, 0.5);
  return (
    <>
      <Limb a={hip} b={side.knee} r={[9, 6.5]} fill={skin} />
      <Limb a={side.knee} b={side.ankle} r={[6.5, 3.8]} fill={skin} />
      <path
        transform={`translate(${n(side.ankle.x)} ${n(side.ankle.y)}) rotate(${n(side.turn)})`}
        d="M-5,-3 L4,-3 Q8,1 15,2.5 Q19,3.5 18.5,7 L-6,7 Q-8,2 -5,-3Z"
        fill={shoe}
        stroke={shoe}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Limb a={hip} b={hem} r={[11, 10]} fill={shorts} />
    </>
  );
}

function Arm({ shoulder, side, skin }) {
  return (
    <>
      <Limb a={shoulder} b={side.elbow} r={[5.8, 4.4]} fill={skin} />
      <Limb a={side.elbow} b={side.hand} r={[4.4, 3.2]} fill={skin} />
      <circle cx={n(side.hand.x)} cy={n(side.hand.y)} r={4.6} fill={skin} />
    </>
  );
}

const HAIR = "M-9.5,-1 Q-10,-13 0,-13 Q10,-13 9.5,-1 Q6,-7 0,-7 Q-6,-7 -9.5,-1Z"; // from the front

// A standing body from the front: two hips, two shoulders, and both sides in the same colours.
function FrontAthlete({ pose, x, opacity }) {
  const { hip, shoulder, head, near, far } = joints(pose, x);
  const [left, right] = pose.facing < 0 ? [near, far] : [far, near];
  const lean = pose.lean ?? 0;
  const waist = between(hip, shoulder, 0.12);
  return (
    <g opacity={opacity}>
      {/* a lifted foot is behind the other leg */}
      {[left, right]
        .toSorted((a, b) => a.ankle.y - b.ankle.y)
        .map((side) => (
          <g key={side === left ? 0 : 1}>
            <Limb a={side.hip} b={side.knee} r={[9, 6.5]} fill={INK.skin} />
            <Limb a={side.knee} b={side.ankle} r={[6.5, 3.8]} fill={INK.skin} />
            {/* the shoe, with the toes to us and a little out */}
            <path
              transform={`translate(${n(side.ankle.x)} ${n(side.ankle.y)}) scale(${side === left ? -1 : 1} 1)`}
              d="M-4,-3 L4,-3 Q9,2 9.5,6 Q9.5,9 6,9 L-3.5,9 Q-6.5,9 -6,5Z"
              fill={HURDLE}
            />
            <Limb a={side.hip} b={between(side.hip, side.knee, 0.55)} r={[11, 10.5]} fill={INK.shorts} />
          </g>
        ))}
      <Limb a={left.hip} b={right.hip} r={[10, 10.01]} fill={INK.shorts} />
      <Limb a={shoulder} b={from(shoulder, 180 - lean, 14)} r={[5.5, 4.8]} fill={INK.skin} />
      <path
        transform={`translate(${n(waist.x)} ${n(waist.y)}) rotate(${lean})`}
        d="M-13,4 Q-12,-14 -16,-29 Q-21,-42 -14,-47 Q-8,-49 -5,-50 Q0,-45 5,-50 Q8,-49 14,-47 Q21,-42 16,-29 Q12,-14 13,4 Q0,8 -13,4Z"
        fill={INK.shirt}
      />
      <Arm shoulder={left.shoulder} side={left} skin={INK.skin} />
      <Arm shoulder={right.shoulder} side={right} skin={INK.skin} />
      <g transform={`translate(${n(head.x)} ${n(head.y)}) rotate(${lean})`}>
        <ellipse rx={9} ry={11.5} fill={INK.skin} />
        <path d={HAIR} fill={INK.hair} />
      </g>
    </g>
  );
}

export function Athlete({ pose, x = 0, opacity }) {
  if (pose.facing) return <FrontAthlete pose={pose} x={x} opacity={opacity} />;
  const j = joints(pose, x);
  const neck = from(j.shoulder, 180 - (pose.lean ?? 0), 14);
  return (
    <g opacity={opacity}>
      <Arm shoulder={j.shoulder} side={j.far} skin={INK.far} />
      <Leg hip={j.hip} side={j.far} skin={INK.far} shorts={INK.farShorts} shoe="#9a4a22" />
      <Limb a={j.shoulder} b={neck} r={[5.5, 4.8]} fill={INK.skin} />
      <g transform={`translate(${n(j.head.x + 1)} ${n(j.head.y)}) rotate(${pose.lean ?? 0})`}>
        {pose.front ? (
          // seen from the front: no nose
          <>
            <ellipse rx={9} ry={11.5} fill={INK.skin} />
            <path d={HAIR} fill={INK.hair} />
          </>
        ) : (
          <>
            <path
              d="M-9,-2 A9.5,10.5 0 0 1 9.5,-3 L11.8,1.5 Q11.5,2.8 9.6,3 Q9.5,11 3,11.5 Q-7,11 -9,-2Z"
              fill={INK.skin}
            />
            <path d="M-9,5 Q-13,-12 1,-12.5 Q9,-12.5 10,-5 Q3,-7 -1,-3 Q-3,3 -9,5Z" fill={INK.hair} />
          </>
        )}
      </g>
      <Leg hip={j.hip} side={j.near} skin={INK.skin} shorts={INK.shorts} shoe={HURDLE} />
      <Limb a={j.hip} b={from(j.shoulder, 180, -3)} r={[10.5, 11.5]} fill={INK.shirt} />
      <Arm shoulder={j.shoulder} side={j.near} skin={INK.skin} />
    </g>
  );
}

const post = (x, y) => `M${x - 8},${y} L${x + 8},${y} M${x},${y} L${x},${y - 15}`;

// One picture. view: [left, width]. top: how high it shows, in cm. hurdles, lines: where they are. walls: [[left side, width]]. Children: athletes and marks.
export function Scene({ title, view: [left, width], top = 204, hurdles = [], lines = [], walls = [], children }) {
  return (
    <svg viewBox={`${left} ${-top} ${width} ${top + 20}`} role="img" aria-label={title} className="block w-full">
      <rect x={left} y={-9} width={width} height={29} fill="#173239" />
      <line x1={left} x2={left + width} y1={-9} y2={-9} stroke="#2b4d54" />
      {walls.map(([x, w]) => (
        <g key={x}>
          <rect x={x} y={-210} width={w} height={216} fill="#33565d" />
          <line x1={x} x2={x} y1={-210} y2={6} stroke="#6d9199" strokeWidth={2} />
        </g>
      ))}
      {lines.map((x) => (
        <path key={x} d={`M${x + 5},-7 L${x - 7},18`} stroke="#d3e2e2" strokeWidth={4} />
      ))}
      <g fill="none" stroke={HURDLE} strokeWidth={2.6} strokeLinecap="round">
        {hurdles.map((x) => (
          <path key={x} d={`${post(x + 6, -5)} M${x + 6},-20 L${x - 6},-8`} opacity={0.75} />
        ))}
      </g>
      {children}
      {/* the near end of each hurdle is in front of the legs */}
      <g fill="none" stroke={HURDLE} strokeWidth={3} strokeLinecap="round">
        {hurdles.map((x) => (
          <path key={x} d={post(x - 6, 7)} />
        ))}
      </g>
    </svg>
  );
}

// A dashed line, or an arrow when it has a head. d: an SVG path.
export function Mark({ d, color = MARK, arrow }) {
  const id = `head-${color.slice(1)}`;
  return (
    <>
      {arrow && (
        <marker
          id={id}
          viewBox="0 0 8 8"
          refX={5}
          refY={4}
          markerWidth={5}
          markerHeight={5}
          orient="auto-start-reverse"
        >
          <path d="M0,0 L8,4 L0,8Z" fill={color} />
        </marker>
      )}
      {/* a dark edge, so that the line also shows on the light parts of the athlete */}
      {!arrow && <path d={d} fill="none" stroke="#0d2226" strokeWidth={5} strokeLinecap="round" />}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={arrow ? undefined : "4 5"}
        markerEnd={arrow ? `url(#${id})` : undefined}
      />
    </>
  );
}

export function Words({ x, y, color = MARK, anchor = "start", children }) {
  return (
    <text x={x} y={y} fill={color} textAnchor={anchor} className="text-[11px] font-semibold">
      {children}
    </text>
  );
}

// Names with a line to a point on the body. at: [{ p: the point, to: x of the words, dy: how far down they are, name }].
export function Pins({ at }) {
  return at.map(({ p, to, dy, name }) => (
    <g key={name}>
      <path d={`M${p.x},${p.y} L${to},${p.y + dy}`} stroke={MARK} strokeWidth={1.2} />
      <circle cx={p.x} cy={p.y} r={4} fill={MARK} stroke="#0d2226" strokeWidth={1.5} />
      <Words x={to + (to < p.x ? -4 : 4)} y={p.y + dy + 4} anchor={to < p.x ? "end" : "start"}>
        {name}
      </Words>
    </g>
  ));
}

// The muscles that work, on an athlete with the near knee up.
export function Muscles({ pose, ...scene }) {
  const { hip, shoulder, near, far } = joints(pose);
  const belly = between(hip, shoulder, 0.4);
  const front = between(hip, near.knee, 0.35);
  const shin = between(near.knee, near.ankle, 0.5);
  const back = between(hip, far.knee, 0.3);
  const calf = between(far.knee, far.ankle, 0.35);
  return (
    <Scene title="The muscles that work, shown on an athlete with one knee up" view={[-168, 344]} {...scene}>
      <Athlete pose={pose} />
      <Pins
        at={[
          { p: { x: front.x, y: front.y - 4 }, to: 62, dy: -22, name: "Front of the hip" },
          { p: { x: shin.x + 3, y: shin.y }, to: 72, dy: 0, name: "Front of the shin" },
          // with a big lean the head is in front, so these words go behind the back
          { p: { x: belly.x + 4, y: belly.y }, to: pose.lean > 30 ? -38 : 62, dy: -34, name: "Belly and back" },
          { p: { x: back.x - 7, y: back.y }, to: -62, dy: -8, name: "Bottom and thigh" },
          { p: { x: calf.x - 3, y: calf.y }, to: -62, dy: 0, name: "Calf" },
        ]}
      />
    </Scene>
  );
}

// The lane from above. feet: where they land, left then right; or [x, "Left" or "Right"]. gap: [from, to, words].
export function FromAbove({ title, width = 345, hurdles = [], lines = [], feet, gap: [start, end, words], go }) {
  const middle = (start + end) / 2;
  return (
    <svg viewBox={`0 0 ${width} 165`} role="img" aria-label={title} className="block w-full">
      <rect y={42} width={width} height={88} fill="#173239" />
      <path d={`M0,42 H${width} M0,130 H${width}`} stroke="#2b4d54" />
      {hurdles.map((x) => (
        <path
          key={x}
          d={`M${x},54 V118 M${x - 7},54 H${x + 7} M${x - 7},118 H${x + 7}`}
          stroke={HURDLE}
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}
      {lines.map((x) => (
        <path key={x} d={`M${x},44 V128`} stroke="#d3e2e2" strokeWidth={5} />
      ))}
      {feet.map((foot, i) => {
        const [x, side] = Array.isArray(foot) ? foot : [foot, i % 2 ? "Right" : "Left"];
        const right = side.endsWith("Right");
        return (
          <g key={x} transform={`translate(${x} ${right ? 98 : 74})`}>
            <path
              d="M-13,0 Q-13,-5 -7,-4.5 Q0,-3.5 5,-5.5 Q14,-6 14,0 Q14,6 5,5 Q0,3.5 -7,4.5 Q-13,5 -13,0Z"
              fill={INK.shirt}
            />
            <text y={right ? 19 : -10} textAnchor="middle" fill={INK.skin} className="text-[10px]">
              {side}
            </text>
          </g>
        );
      })}
      <Mark arrow d={`M${middle},26 H${end - 2}`} />
      <Mark arrow d={`M${middle},26 H${start + 2}`} />
      <Words x={middle} y={16} anchor="middle">
        {words}
      </Words>
      <Mark arrow d={`M${width - 95},150 H${width - 20}`} />
      <Words x={width - 102} y={154} anchor="end">
        {go}
      </Words>
    </svg>
  );
}
