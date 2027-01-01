import { Athlete, joints, LEN, Mark, MARK, Pins, pose, roots, Scene, Words } from "../drills/Picture";

const METAL = "#c3d0d2";
const BAND = "#c3b1ff";
const deg = (r) => (r * 180) / Math.PI;
const rad = (d) => (d * Math.PI) / 180;

// The two angles of a leg or arm that goes from a to b. bend: 1 = the knee goes forward, -1 = the elbow goes back.
function limb([ax, ah], [bx, bh], long, short, bend) {
  const d = Math.min(long + short - 0.01, Math.max(Math.abs(long - short) + 0.01, Math.hypot(bx - ax, bh - ah)));
  const line = deg(Math.atan2(bx - ax, ah - bh));
  const first = deg(Math.acos((long ** 2 + d ** 2 - short ** 2) / (2 * long * d)));
  const second = deg(Math.acos((short ** 2 + d ** 2 - long ** 2) / (2 * short * d)));
  return [line + bend * first, line - bend * second];
}

// From the points of a body in lib/strength.js to a pose for <Athlete>.
export function toPose({ hip, lean = 0, feet, hands, rack, front, facing = 0, knees }) {
  const shoulder = [hip[0] + Math.sin(rad(lean)) * LEN.trunk, hip[1] + Math.cos(rad(lean)) * LEN.trunk];
  // a bar on the shoulders: the hands are at the shoulder, the elbows point back or forward
  const hold = rad((rack === "front" ? 30 : 9) - lean);
  const side = (i) => {
    const [x, h, foot, shinLength = LEN.shin] = feet[i] ?? feet[0];
    // y goes down in roots(), and up here
    const at = i ? -facing : facing;
    const start = roots({ x: hip[0], y: -hip[1] }, { x: shoulder[0], y: -shoulder[1] }, lean, at);
    const [thigh, shin] = limb([start.hip.x, -start.hip.y], [x, h], LEN.thigh, shinLength, knees?.[i] ?? 1);
    const hand = rack
      ? [shoulder[0] + 5 * Math.sin(hold), shoulder[1] - 5 * Math.cos(hold)]
      : (hands?.[i] ?? hands?.[0] ?? [shoulder[0] + 4, shoulder[1] - 53]);
    return {
      leg: [thigh, shin, foot ?? (h === 8 ? 90 : shin + 98), shinLength], // flat on the ground, else the ankle at about 90°
      arm: limb(
        [start.shoulder.x, -start.shoulder.y],
        hand,
        LEN.upperArm,
        LEN.forearm,
        at || (rack === "front" ? 1 : -1), // from the front, the elbows go out
      ),
    };
  };
  return { lean, high: hip[1], front, facing, near: side(0), far: side(1) };
}

// Whole numbers, because the server and the browser do not agree on the last digits.
const Plate = ({ at: [x, h] }) => (
  <g transform={`translate(${Math.round(x)} ${Math.round(-h)})`}>
    <circle r={20} fill={METAL} fillOpacity={0.3} stroke={METAL} strokeWidth={3} />
    <circle r={3.5} fill={METAL} />
  </g>
);

// It hangs from the hand, in line with the forearm.
const Bell = ({ elbow, hand }) => (
  <g
    transform={`translate(${Math.round(hand.x)} ${Math.round(hand.y)}) rotate(${Math.round(deg(Math.atan2(hand.y - elbow.y, hand.x - elbow.x))) - 90})`}
    stroke={METAL}
    strokeWidth={3}
  >
    <path d="M-7,14 L-5,0 H5 L7,14" fill="none" strokeLinejoin="round" />
    <circle cy={21} r={10} fill="#5d7f87" />
  </g>
);

// One moment of an exercise. See lib/strength.js for what it can have.
function Moment({ body, partner, boxes = [], walls = [], bar, weights, bell, ball, band, line, arrow, words }) {
  const p = toPose(body);
  const { near, far, shoulder, hip } = joints(p, body.hip[0]);
  const BARS = {
    back: [shoulder.x - 6, 4 - shoulder.y],
    front: [shoulder.x + 10, 2 - shoulder.y],
    hands: [near.hand.x, -near.hand.y],
    hip: [hip.x + 3, 15 - hip.y],
  };
  return (
    <>
      {walls.map(([x, w]) => (
        <rect key={x} x={x} y={-300} width={w} height={306} fill="#33565d" />
      ))}
      {boxes.map(([x, w, h]) => (
        <g key={x}>
          <rect x={x} y={-h} width={w} height={h + 6} rx={2} fill="#33565d" />
          <path d={`M${x},${-h} h${w}`} stroke="#6d9199" strokeWidth={3} />
        </g>
      ))}
      {partner && <Athlete pose={toPose(partner)} x={partner.hip[0]} opacity={0.5} />}
      <Athlete pose={p} x={body.hip[0]} />
      {band && (
        <path
          d={`M${[far.ankle.x + 8, far.ankle.y + 4, near.ankle.x + 8, near.ankle.y + 4].map(Math.round)}`}
          stroke={BAND}
          strokeWidth={4}
          strokeLinecap="round"
        />
      )}
      {bar && <Plate at={BARS[bar]} />}
      {weights && (
        <path
          d={`M${[near.hand.x - 13, near.hand.y].map(Math.round)} h26`}
          stroke={METAL}
          strokeWidth={13}
          strokeDasharray="8 10 8"
          fill="none"
        />
      )}
      {bell && <Bell {...near} />}
      {ball && <circle cx={ball[0]} cy={-ball[1]} r={13} fill="#f47230" stroke="#9a4a22" strokeWidth={2} />}
      {line && <Mark d={`M${line.map(([x, h]) => `${x},${-h}`).join(" L")}`} />}
      {arrow && <Mark arrow d={`M${arrow.map(([x, h]) => `${x},${-h}`).join(" L")}`} />}
      {words && (
        <Words x={words[0]} y={-words[1]} anchor={words[3]}>
          {words[2]}
        </Words>
      )}
    </>
  );
}

// One picture of one moment.
export const Picture = ({ exercise: { view, top }, moment, title }) => (
  <Scene title={title} view={view} top={top}>
    <Moment {...moment} />
  </Scene>
);

// All moments next to each other.
export const Hero = ({ exercise: { name, view, top, steps } }) => (
  <Scene
    title={`${name}: ${steps.map((s) => s.name).join(", then ")}`}
    view={[view[0], view[1] * steps.length]}
    top={top}
  >
    {steps.map(({ moment: { arrow, words, line, ...moment } }, i) => (
      <g key={i} transform={`translate(${i * view[1]} 0)`} opacity={[0.45, 0.7, 1][i]}>
        <Moment {...moment} />
      </g>
    ))}
  </Scene>
);

// Where each muscle is, on an athlete with one knee up.
const LIFT = pose(2, [88, 2, 102], [0, -3, 90], -42, 34);
const { hip, shoulder, near, far } = joints(LIFT);
const on = (a, b, part, dx = 0, dy = 0) => ({ x: a.x + (b.x - a.x) * part + dx, y: a.y + (b.y - a.y) * part + dy });
const PLACES = {
  "Shoulders and arms": [on(shoulder, shoulder, 0), 62, -166],
  "Belly and back": [on(hip, shoulder, 0.42, 4), 62, -143],
  "Front of the hip": [on(hip, near.knee, 0.15, 0, -5), 62, -120],
  "Front of the thigh": [on(hip, near.knee, 0.72, 0, -4), 66, -98],
  "Inner thigh": [on(hip, far.knee, 0.4, 5), 62, -20],
  "Front of the shin": [on(near.knee, near.ankle, 0.5, 3), 70, -70],
  Bottom: [on(hip, far.knee, 0.05, -10), -58, -108],
  "Back of the thigh": [on(hip, far.knee, 0.6, -5), -58, -76],
  Calf: [on(far.knee, far.ankle, 0.35, -3), -58, -40],
};

export const MUSCLES = Object.keys(PLACES);

export const Muscles = ({ names }) => (
  <Scene title={`The muscles that work: ${names.join(", ")}`} view={[-175, 355]}>
    <Athlete pose={LIFT} />
    <Pins
      at={names.map((name) => {
        const [p, to, y] = PLACES[name];
        return { p, to, dy: y - p.y, name };
      })}
    />
  </Scene>
);
