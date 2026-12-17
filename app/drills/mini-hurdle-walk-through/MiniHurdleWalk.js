"use client";

import Drill from "../Drill";
import { Athlete, BAD, FromAbove, joints, Mark, MARK, Muscles, pose, Scene, Words } from "../Picture";

const GAP = 75; // cm between hurdles: about 3 foot lengths

const STAND = pose(1, [1, -1, 90], [4, -4, 90], -14, 4);
const LIFT = pose(2, [88, 2, 102], [0, -3, 90], -42, 34);
const OVER = pose(3, [60, 8, 105], [-5, -8, 86], -28, 22);
const LAND = pose(3, [5, -7, 86], [-24, -58, 28], -14, 12);
const LIFT_OTHER = pose(2, [0, -3, 90], [88, 2, 102], 34, -42);
const REACH = pose(-7, [34, 20, 116], [-20, -38, 55], -34, 26);
const FLOPPY = pose(-11, [58, -12, 48], [4, -6, 90], -20, 14);

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]} hurdles={[-113, -38, 37, 112]}>
    <Athlete pose={LIFT} />
  </Scene>
);

export default function MiniHurdleWalk() {
  return (
    <Drill
      name="Mini-hurdle walk-through"
      intro="Walk over low hurdles and put each foot down under your hip. It teaches your body not to reach forward with the foot, because that slows you down."
      hero={
        <Scene
          title="An athlete walks over a row of mini hurdles: knee up, over, foot down, next knee"
          view={[-60, 640]}
          hurdles={[0, 1, 2, 3, 4, 5, 6].map((i) => 40 + i * GAP)}
        >
          <Athlete pose={STAND} opacity={0.35} />
          <Athlete pose={LIFT} x={40 + GAP * 1.5} opacity={0.5} />
          <Athlete pose={OVER} x={40 + GAP * 3.5} opacity={0.7} />
          <Athlete pose={LIFT_OTHER} x={40 + GAP * 5.5} />
        </Scene>
      }
      facts={{
        need: "6 to 8 low hurdles",
        amount: "3 to 4 times through",
        rest: "Walk back, 60 s",
        speed: "Slow walk",
      }}
      why="A foot that lands in front of the hip works like a brake. The hurdles give you short gaps, so you learn to put the foot down under you."
      when="After the warm-up and before the sprints, while your legs are fresh. It is light work, so 2 or 3 days a week is fine."
      know="This drill teaches the movement. It does not make you fast alone. Do some sprints after it, and try to feel the same foot landing."
      setup={{
        list: [
          "Put 6 to 8 hurdles in a straight line on flat ground.",
          "Use low hurdles, about 15 cm high.",
          "No hurdles? Use flat cones or sticks with the same gaps.",
        ],
        caption: "Gap to start with",
        table: [
          ["Children, up to 150 cm tall", "50 to 60 cm"],
          ["Most athletes", "70 to 80 cm"],
          ["Tall athletes, over 185 cm", "80 to 90 cm"],
        ],
        note: "Make the gap smaller if you must reach. Make it bigger if your steps feel squeezed.",
        picture: (
          <FromAbove
            title="From above: hurdles in a line, 3 foot lengths apart, with one foot in each gap, left then right"
            hurdles={[0, 1, 2, 3].map((i) => 35 + i * GAP)}
            feet={[0, 1, 2].map((i) => 35 + (i + 0.5) * GAP)}
            gap={[35, 35 + GAP, "3 foot lengths"]}
            go="Walk this way"
          />
        ),
      }}
      steps={[
        {
          name: "Stand tall",
          text: "Stand in front of the first hurdle. Keep your hips high and your back straight. Look about 10 m ahead, not down at the hurdles.",
          picture: <StandTall />,
        },
        {
          name: "Knee up, toes up",
          text: "Lift one knee straight up to the height of your hip. Pull the toes up to your shin. Bend the arms 90° at the elbow. The arm on the other side swings forward, with the hand up to your chin.",
          picture: <KneeUp />,
        },
        {
          name: "Step over the hurdle",
          text: "Take the foot over the hurdle, not around it. Keep the shin straight up and down and the toes up. Do not kick the lower leg out in front.",
          picture: <StepOver />,
        },
        {
          name: "Foot down under your hip",
          text: "Push the foot down and back, right below your hip. Land on the front part of the foot with a stiff ankle. One foot goes in each gap. This is the most important step.",
          picture: <FootDown />,
        },
        {
          name: "Change legs and go on",
          text: "Stay tall on the leg that stands. Lift the other knee right away, with the same rhythm. After the last hurdle, take 3 or 4 more good steps. Then walk back.",
          picture: <ChangeLegs />,
        },
      ]}
      say="Knee up. Toes up. Foot down under me."
      compare={[
        {
          wrong: { text: "The foot reaches out and the heel lands first.", picture: <Reach /> },
          right: { text: "The foot lands below the hip, on its front part.", picture: <Under /> },
        },
        {
          wrong: { text: "The body leans back and the toes hang down.", picture: <Floppy /> },
          right: { text: "The body is tall and the toes are up.", picture: <Tall /> },
        },
      ]}
      fixes={[
        ["You look down at the hurdles", "Pick a point 10 m ahead. Trust the gaps."],
        ["The foot swings around the hurdle", "Lift the knee straight up first, then step."],
        ["The hip drops on one side", "Go slower. Press the standing leg into the ground."],
        ["The arms cross in front of the body", "Move the hands from hip to chin, close to your sides."],
        ["You rush", "Count each step: one, two, one, two."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does each foot land below the hip?",
              "Does the knee come up to the hip, with the toes up?",
              "Does the body stay tall, with no lean back?",
            ],
          ],
          [
            "From the front",
            [
              "Do the hips stay level?",
              "Do the knees and feet point straight ahead?",
              "Do the arms stay beside the body?",
            ],
          ],
        ],
        note: "Say only one thing at a time. Start with the foot landing. When it is good, go to the next point.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "lifts the knee."],
          ["Front of the shin", "pulls the toes up."],
          ["Bottom and back of the thigh", "push the foot down and back."],
          ["Calf", "keeps the ankle stiff when you land."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles pose={LIFT} hurdles={[-38, 37]} />,
      }}
      levels={{
        list: [
          ["Sticks on the ground", "Walk over flat sticks or lines."],
          ["Walk-through", "This page."],
          ["Walk and hold", "Stop for 2 s with each knee up."],
          ["A-skip over hurdles", "Do an A-skip over the hurdles."],
          ["Wicket jog-through", "Easy jog, the same foot landing."],
          ["Wicket runs", "Run fast, with longer gaps."],
        ],
        here: 1,
        note: "Go up one level when you can walk through 3 times, do not touch a hurdle, and each foot lands below the hip.",
      }}
      stop="Stop if you feel pain. If you hit two hurdles in a row, rest first. Then start again with fewer hurdles and a slower walk. Use hurdles that fall over easily, on ground that is not wet."
    />
  );
}

const StandTall = () => {
  const { head, hip } = joints(STAND);
  return (
    <Scene title="The athlete stands straight in front of the first hurdle" view={[-95, 220]} hurdles={[45, 45 + GAP]}>
      <Mark d={`M-24,${head.y - 8} L-24,-4`} />
      <Words x={-31} y={hip.y - 14} anchor="end">
        Tall
      </Words>
      <Athlete pose={STAND} />
    </Scene>
  );
};

const KneeUp = () => {
  const { near, hip } = joints(LIFT);
  return (
    <Scene title="One knee is as high as the hip and the toes point up" view={[-85, 220]} hurdles={[-38, 37, 37 + GAP]}>
      <Mark d={`M-22,${hip.y} L92,${hip.y}`} />
      <Words x={60} y={hip.y - 7}>
        Hip height
      </Words>
      <Athlete pose={LIFT} />
      <Mark arrow d={`M${near.sole[1].x + 11},${near.sole[1].y + 9} q7,-9 2,-20`} />
      <Words x={near.sole[1].x + 23} y={near.sole[1].y + 2}>
        Toes up
      </Words>
    </Scene>
  );
};

const StepOver = () => {
  const { near } = joints(OVER);
  return (
    <Scene title="The foot goes over the hurdle" view={[-85, 220]} hurdles={[-41, 34, 34 + GAP]}>
      <Athlete pose={OVER} />
      <Mark arrow d={`M${near.sole[1].x + 7},${near.sole[1].y - 4} q12,12 5,34`} />
      <Words x={near.sole[1].x + 20} y={near.sole[1].y + 2}>
        Down
      </Words>
    </Scene>
  );
};

const FootDown = () => {
  const { hip, near } = joints(LAND);
  return (
    <Scene title="The foot lands below the hip, between two hurdles" view={[-110, 220]} hurdles={[-31, -31 + GAP]}>
      <Athlete pose={LAND} />
      <Mark d={`M${hip.x},${hip.y + 4} L${hip.x},4`} />
      <circle cx={near.ankle.x + 7} cy={2} r={15} fill="none" stroke={MARK} strokeWidth={2} />
      <Words x={22} y={-40}>
        Under your hip
      </Words>
    </Scene>
  );
};

const ChangeLegs = () => (
  <Scene title="The other knee comes up for the next hurdle" view={[-85, 220]} hurdles={[-38, 37, 37 + GAP]}>
    <Athlete pose={LIFT_OTHER} />
    <Mark arrow d="M62,-150 L112,-150" />
    <Words x={62} y={-158}>
      Next leg
    </Words>
  </Scene>
);

function Reach() {
  const { hip, near } = joints(REACH);
  return (
    <Scene title="Wrong: the foot lands far in front of the hip" view={[-75, 170]} hurdles={[18]}>
      <Athlete pose={REACH} />
      <Mark color={BAD} d={`M${hip.x},${hip.y + 4} L${hip.x},6`} />
      <Mark color={BAD} arrow d={`M${hip.x + 2},12 L${near.ankle.x - 8},12`} />
    </Scene>
  );
}
function Under() {
  const { hip } = joints(LAND);
  return (
    <Scene title="Right: the foot lands below the hip" view={[-90, 170]} hurdles={[-31, -31 + GAP]}>
      <Athlete pose={LAND} />
      <Mark d={`M${hip.x},${hip.y + 4} L${hip.x},6`} />
    </Scene>
  );
}
function Floppy() {
  const { hip, head, near } = joints(FLOPPY);
  return (
    <Scene title="Wrong: the body leans back and the toes hang down" view={[-75, 170]} hurdles={[37]}>
      <Athlete pose={FLOPPY} />
      <Mark color={BAD} d={`M${hip.x - 16},${hip.y} L${head.x - 17},${head.y}`} />
      <circle cx={near.ankle.x + 6} cy={near.ankle.y + 8} r={17} fill="none" stroke={BAD} strokeWidth={2} />
    </Scene>
  );
}
function Tall() {
  const { hip, head, near } = joints(LIFT);
  return (
    <Scene title="Right: the body is tall and the toes are up" view={[-75, 170]} hurdles={[-38, 37]}>
      <Athlete pose={LIFT} />
      <Mark d={`M${hip.x - 17},${hip.y} L${head.x - 17},${head.y}`} />
      <circle cx={near.ankle.x + 6} cy={near.ankle.y + 2} r={17} fill="none" stroke={MARK} strokeWidth={2} />
    </Scene>
  );
}
