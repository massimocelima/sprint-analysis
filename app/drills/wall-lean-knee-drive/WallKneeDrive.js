"use client";

import Drill from "../Drill";
import { Athlete, BAD, between, joints, Mark, MARK, Pins, Scene, Words } from "../Picture";

// Both hands on the wall, so one pair of arm angles is enough.
const pose = (lean, nearLeg, farLeg, arm = [88, 90]) => ({
  lean,
  near: { leg: nearLeg, arm },
  far: { leg: farLeg, arm: [arm[0] + 3, arm[1] + 2] },
});
const BACK = [-40, -40, 62]; // the leg that stands: in one line with the body, heel up
const UP = [68, -38, 78]; // the leg that drives: knee high, shin at the same angle as the body
const STAND = pose(0, [0, 0, 90], [3, -3, 90]);
const LEAN = pose(40, BACK, [-37, -42, 62]);
export const DRIVE = pose(40, UP, BACK);
const DOWN = pose(40, [8, -72, 34], BACK);
export const OTHER = pose(40, BACK, UP);
const BENT = pose(64, [52, -34, 62], [-16, -20, 74], [108, 112]);
const KICK = pose(40, [34, 8, 62], BACK);

// The wall is where the hands are.
export const wall = (p, x = 0) => joints(p, x).near.hand.x + 5;
// The line of the body, a little behind it: from the head to the foot that stands.
export const bodyLine = ({ head, far }, off = 20) =>
  `M${head.x - off},${head.y - off * 0.8} L${far.ankle.x - off},${far.ankle.y - off * 0.8}`;

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]} walls={[[wall(DRIVE), 80]]}>
    <Athlete pose={DRIVE} />
  </Scene>
);

export default function WallKneeDrive() {
  return (
    <Drill
      name="Wall-lean knee drive"
      intro="Lean on a wall with a straight body and drive one knee up. It teaches you the body shape of the first steps of a sprint, without the speed."
      hero={
        <Scene
          title="An athlete leans on a wall, drives one knee up, and then the other knee"
          view={[-100, 640]}
          walls={[0, 210, 420].map((x) => [x + wall(LEAN), 12])}
        >
          <Athlete pose={LEAN} opacity={0.4} />
          <Athlete pose={DRIVE} x={210} opacity={0.65} />
          <Athlete pose={OTHER} x={420} />
        </Scene>
      }
      facts={{
        need: "A strong wall",
        amount: "3 sets, 6 to 10 each leg",
        rest: "45 to 60 s",
        speed: "Slow first, then sharp",
      }}
      why="In the first steps of a sprint, your body leans forward. One leg pushes you, and the other knee drives up. At the wall you can learn this shape slowly, with no fear to fall."
      when="After the warm-up and before the sprints. It is light work, so you can do it on each training day. You can also do it at home."
      know="The wall holds you, so this is not a real start. Do 3 or 4 short sprints of 10 m after it, and try to feel the same body line. In your plan it can have the name wall lean march: then you change legs slowly, with no stop."
      setup={{
        list: [
          "Use a wall or a fence that does not move.",
          "Wear shoes with grip, on ground that is dry.",
          "Put your toes about 5 of your own foot lengths from the wall.",
          "Lean 40° to 45° from upright. In your first steps, the app wants 35° to 50°.",
        ],
        caption: "Toes to wall, to start with",
        table: [
          ["Children, up to 150 cm tall", "100 to 115 cm"],
          ["Most athletes", "120 to 135 cm"],
          ["Tall athletes, over 185 cm", "135 to 145 cm"],
        ],
        note: "Go closer to the wall if your back bends or your shoulders get tired first.",
        picture: <SideView angle="Lean 40° to 45°" />,
      }}
      steps={[
        {
          name: "Hands on the wall",
          text: "Stand in front of the wall. Put your hands flat on it, at the height of your shoulders and as wide as your shoulders. Keep your arms straight.",
          picture: <HandsOn />,
        },
        {
          name: "Walk back and lean",
          text: "Walk your feet back until your body leans. Lift your heels. Make one straight line from your head to your heels. Squeeze your bottom and keep your belly tight.",
          picture: <LeanIn />,
        },
        {
          name: "Drive one knee up",
          text: "Drive the knee up and forward to the wall, as high as your hip if you can. Pull the toes up to your shin. The other leg stays long and pushes into the ground.",
          picture: <KneeUp />,
        },
        {
          name: "Hold for 2 seconds",
          text: "Stop and check. Your shin has the same angle as your body. Your hips did not move back or drop. You stand on the front part of one foot.",
          picture: <Hold />,
        },
        {
          name: "Push down and back",
          text: "Push the foot down and back, to the place where it started. Land on the front part of the foot. Then drive the other knee up. This is one repetition for each leg.",
          picture: <PushBack />,
        },
      ]}
      say="Long body. Knee to the wall. Push the ground back."
      compare={[
        {
          wrong: { text: "The hips stay back, so the body bends in the middle.", picture: <BentBody /> },
          right: { text: "Head, hips and heel make one straight line.", picture: <StraightBody /> },
        },
        {
          wrong: { text: "The knee stays low and the foot kicks to the wall.", picture: <Kick /> },
          right: { text: "The knee is high, the foot is below it and the toes are up.", picture: <HighKnee /> },
        },
      ]}
      fixes={[
        ["The lower back bends in and the belly hangs", "Pull your ribs down and squeeze your bottom."],
        ["The leg that stands bends at the knee", "Push the ground away and make the leg long."],
        ["The heel comes down to the ground", "Stay on the front part of the foot. Go a little closer to the wall."],
        ["The head hangs down", "Look at the wall, just below your hands."],
        ["The hips turn or jump when you change legs", "Go slower. Keep your shoulders and hips still."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Do the ear, shoulder, hip and heel make one line?",
              "Does the shin of the lifted leg have the same angle as the body?",
              "Is the leg that stands straight, with the heel up?",
            ],
          ],
          [
            "From behind",
            [
              "Do the hips stay level when one knee goes up?",
              "Does the knee go straight to the wall, not out to the side?",
            ],
          ],
        ],
        note: "Say only one thing at a time. Start with the straight line. Go to the knee only when the line stays good.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "drives the knee up."],
          ["Front of the shin", "pulls the toes up."],
          ["Bottom", "keeps the hips forward and pushes the leg long."],
          ["Calf", "holds the heel up."],
          ["Belly and back", "keep the body in one line."],
        ],
        picture: <Muscles />,
      }}
      levels={{
        list: [
          ["Wall hold", "Lean on both feet for 20 s."],
          ["Knee drive and hold", "This page."],
          ["Wall march", "Change legs slowly, with no stop."],
          ["One switch", "Change legs in one fast move, then stop."],
          ["Three switches", "Three fast changes, then stop."],
          ["Falling start", "Lean, fall, and sprint 10 m."],
        ],
        here: 1,
        note: "Go up one level when you can do 10 knee drives with each leg and your body line does not change.",
      }}
      stop="Stop if you feel pain. If your wrists hurt, put your forearms on the wall and go closer. If your lower back hurts, stand more upright and make the knee drive smaller. If the pain stays, stop and see a physio."
    />
  );
}

export const VIEW = [-120, 234]; // the same for each step, so that the wall and the athlete do not jump

function HandsOn() {
  const { near } = joints(STAND, 30);
  return (
    <Scene
      title="The athlete stands in front of the wall with straight arms and flat hands on it"
      view={VIEW}
      walls={[[wall(STAND, 30), 60]]}
    >
      <Mark d={`M-40,${near.hand.y} L${near.hand.x},${near.hand.y}`} />
      <Words x={-46} y={near.hand.y - 3} anchor="end">
        Shoulder
      </Words>
      <Words x={-46} y={near.hand.y + 10} anchor="end">
        height
      </Words>
      <Athlete pose={STAND} x={30} />
    </Scene>
  );
}

function LeanIn() {
  const j = joints(LEAN);
  const foot = j.far.ankle;
  return (
    <Scene title="The athlete leans on the wall with a straight body" view={VIEW} walls={[[wall(LEAN), 60]]}>
      <Athlete pose={LEAN} />
      <Mark d={bodyLine(j)} />
      <Words x={-48} y={-104} anchor="end">
        One straight
      </Words>
      <Words x={-48} y={-91} anchor="end">
        line
      </Words>
      <Mark arrow d={`M${foot.x + 52},4 L${foot.x + 24},4`} />
    </Scene>
  );
}

function KneeUp() {
  const { near } = joints(DRIVE);
  return (
    <Scene title="One knee drives up and forward to the wall" view={VIEW} walls={[[wall(DRIVE), 60]]}>
      <Athlete pose={DRIVE} />
      <Mark arrow d={`M${near.knee.x + 12},${near.knee.y + 38} q12,-16 6,-36`} />
      <Words x={near.knee.x} y={near.knee.y - 13}>
        Knee up
      </Words>
      <circle cx={near.ankle.x + 8} cy={near.ankle.y + 4} r={17} fill="none" stroke={MARK} strokeWidth={2} />
      <Words x={near.ankle.x - 12} y={near.ankle.y + 33}>
        Toes up
      </Words>
    </Scene>
  );
}

function Hold() {
  const j = joints(DRIVE);
  const { knee, ankle } = j.near;
  return (
    <Scene title="The shin of the lifted leg has the same angle as the body" view={VIEW} walls={[[wall(DRIVE), 60]]}>
      <Athlete pose={DRIVE} />
      <Mark d={bodyLine(j)} />
      <Mark d={`M${knee.x + 14},${knee.y + 6} L${ankle.x + 9},${ankle.y + 22}`} />
      <Words x={-48} y={-104} anchor="end">
        Same angle
      </Words>
    </Scene>
  );
}

function PushBack() {
  const { near } = joints(DOWN);
  return (
    <Scene title="The foot goes down and back to the start" view={VIEW} walls={[[wall(DOWN), 60]]}>
      <Athlete pose={DOWN} />
      <Mark arrow d={`M${near.knee.x + 22},${near.knee.y - 8} q6,38 -34,47`} />
      <Words x={near.knee.x + 32} y={near.knee.y + 8}>
        Down
      </Words>
      <Words x={near.knee.x + 32} y={near.knee.y + 21}>
        and back
      </Words>
    </Scene>
  );
}

const SMALL = [-76, 182];

export function BentBody() {
  const { head, hip, far } = joints(BENT);
  return (
    <Scene title="Wrong: the body bends at the hips" view={[-62, 182]} walls={[[wall(BENT), 60]]}>
      <Athlete pose={BENT} />
      <Mark
        color={BAD}
        d={`M${head.x - 12},${head.y - 20} L${hip.x - 18},${hip.y - 10} L${far.ankle.x - 16},${far.ankle.y}`}
      />
    </Scene>
  );
}
export function StraightBody() {
  return (
    <Scene title="Right: the body is one straight line" view={SMALL} walls={[[wall(DRIVE), 60]]}>
      <Athlete pose={DRIVE} />
      <Mark d={bodyLine(joints(DRIVE), 16)} />
    </Scene>
  );
}
function Kick() {
  const { near } = joints(KICK);
  return (
    <Scene title="Wrong: the knee is low and the foot kicks to the wall" view={SMALL} walls={[[wall(KICK), 60]]}>
      <Athlete pose={KICK} />
      <circle cx={near.ankle.x + 6} cy={near.ankle.y + 5} r={18} fill="none" stroke={BAD} strokeWidth={2} />
    </Scene>
  );
}
function HighKnee() {
  const { near } = joints(DRIVE);
  return (
    <Scene title="Right: the knee is high and the toes are up" view={SMALL} walls={[[wall(DRIVE), 60]]}>
      <Athlete pose={DRIVE} />
      <circle cx={near.ankle.x + 8} cy={near.ankle.y + 4} r={18} fill="none" stroke={MARK} strokeWidth={2} />
    </Scene>
  );
}

// How far from the wall, and how much lean.
export function SideView({ angle }) {
  const j = joints(LEAN);
  const toe = j.far.sole[1].x;
  const side = wall(LEAN);
  const { x, y } = j.far.ankle;
  return (
    <Scene
      title="From the side: the toes are about 5 foot lengths from the wall, and the body leans"
      view={[-180, 330]}
      walls={[[side, 70]]}
    >
      <Mark d={`M${x},${y - 8} L${x},-165`} />
      <Athlete pose={LEAN} />
      {/* the angle between upright and the body */}
      <path
        d={`M${x},${y - 118} A118,118 0 0 1 ${x + 118 * Math.sin((32 * Math.PI) / 180)},${y - 118 * Math.cos((32 * Math.PI) / 180)}`}
        fill="none"
        stroke={MARK}
        strokeWidth={2}
      />
      <Words x={x - 8} y={y - 112} anchor="end">
        {angle}
      </Words>
      <Mark arrow d={`M${(toe + side) / 2},12 H${side - 2}`} />
      <Mark arrow d={`M${(toe + side) / 2},12 H${toe + 2}`} />
      <Words x={(toe + side) / 2} y={4} anchor="middle">
        5 foot lengths
      </Words>
    </Scene>
  );
}

function Muscles() {
  const { hip, shoulder, near, far } = joints(DRIVE);
  const belly = between(hip, shoulder, 0.45);
  const front = between(hip, near.knee, 0.45);
  const shin = between(near.knee, near.ankle, 0.5);
  const calf = between(far.knee, far.ankle, 0.35);
  return (
    <Scene title="The muscles that work, shown at the wall" view={[-165, 375]} walls={[[wall(DRIVE), 10]]}>
      <Athlete pose={DRIVE} />
      <Pins
        at={[
          { p: { x: belly.x - 2, y: belly.y - 2 }, to: -38, dy: -30, name: "Belly and back" },
          { p: { x: hip.x - 7, y: hip.y + 3 }, to: -58, dy: -14, name: "Bottom" },
          { p: { x: calf.x - 3, y: calf.y }, to: -80, dy: -10, name: "Calf" },
          { p: { x: front.x, y: front.y - 3 }, to: 108, dy: -2, name: "Front of the hip" },
          { p: { x: shin.x + 3, y: shin.y }, to: 108, dy: 8, name: "Front of the shin" },
        ]}
      />
    </Scene>
  );
}
