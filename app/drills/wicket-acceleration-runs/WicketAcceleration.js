"use client";

import Drill from "../Drill";
import { Athlete, BAD, FromAbove, joints, Mark, MARK, Muscles, pose, Scene, swap, Words } from "../Picture";

const GAP = 110; // cm between hurdles: about 4 foot lengths

const SET = pose(40, [10, -65, 40], [38, -18, 88], 34, -56); // one foot in front, ready to go
const PUSH = pose(36, [-34, -42, 40], [70, -34, 84], 60, -40);
const LAND = pose(27, [21, -25, 80], [22, -84, 12], -4, 34);
const OVER = pose(23, [64, -20, 96], [-22, -58, 22], -38, 54, 5);
const RISE = pose(12, [-24, -42, 40], [68, -20, 96], 48, -48);
const REACH = pose(12, [42, 12, 106], [-18, -60, 22], -34, 40);
const UPRIGHT = pose(-2, [-20, -38, 44], [56, -20, 94], 40, -48);

const land = joints(LAND);
const push = joints(PUSH);
const over = joints(OVER);
const reach = joints(REACH);
const upright = joints(UPRIGHT);
const back = ({ hip, head }) => `M${hip.x - 17},${hip.y - 4} L${head.x - 17},${head.y - 4}`;

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]} hurdles={[-80, 30]}>
    <Athlete pose={OVER} />
  </Scene>
);

export default function WicketAcceleration() {
  return (
    <Drill
      name="Wicket acceleration runs"
      intro="Start from a stand and speed up through a row of low hurdles with short, even gaps. A wicket is a low hurdle. You learn short, quick first steps that land under your hip."
      hero={
        <Scene
          title="An athlete starts with a lean and speeds up through a row of low hurdles"
          view={[-48, 640]}
          hurdles={[0, 1, 2, 3, 4].map((i) => 130 + i * GAP)}
        >
          <Athlete pose={SET} opacity={0.35} />
          <Athlete pose={PUSH} x={150} opacity={0.5} />
          <Athlete pose={LAND} x={295} opacity={0.7} />
          <Athlete pose={OVER} x={450} />
        </Scene>
      }
      facts={{
        need: "6 to 8 mini hurdles or cones",
        amount: "4 times 10 m",
        rest: "Walk back, 60 to 90 s",
        speed: "Fast, from a standing start",
      }}
      why="Many athletes reach for long steps at the start. Then the foot lands in front and brakes them. The short gaps stop that. Each foot lands under the hip and pushes you forward."
      when="After the warm-up and the easy drills, while your legs are fresh. This is fast work. Do it on 1 or 2 days a week, with an easy day after it."
      know="This is not the same as wicket runs. In wicket runs you are already fast and tall. Here you start from zero, and your body leans forward."
      setup={{
        list: [
          "Put 6 to 8 hurdles or cones in a straight line. Use low hurdles, 15 cm high or less.",
          "Make all gaps the same size.",
          "Start about 1.5 m before the first hurdle.",
          "Keep 10 m free behind the last one, to slow down.",
        ],
        caption: "Gap to start with",
        table: [
          ["Children, up to 150 cm tall", "80 to 90 cm"],
          ["Most athletes", "100 to 120 cm"],
          ["Tall athletes, over 185 cm", "120 to 130 cm"],
        ],
        note: "Make the gap smaller if you must reach. Make it bigger if you trip or your steps feel squeezed.",
        picture: (
          <FromAbove
            title="From above: hurdles in a line, 4 foot lengths apart, with one foot in each gap, left then right"
            width={380}
            hurdles={[0, 1, 2, 3].map((i) => 25 + i * GAP)}
            feet={[0, 1, 2].map((i) => 25 + (i + 0.5) * GAP)}
            gap={[25, 25 + GAP, "4 foot lengths"]}
            go="Run this way"
          />
        ),
      }}
      steps={[
        {
          name: "Get set",
          text: "Put one foot in front and bend both knees. Lean forward until most of your weight is on the front foot. Put the opposite arm in front. Be still for one second.",
          picture: (
            <Scene title="The athlete leans forward with one foot in front" view={[-100, 220]} hurdles={[106]}>
              <Athlete pose={SET} />
              <Words x={-38} y={-118} anchor="end">
                Lean
              </Words>
              <Mark arrow d="M-32,-122 q18,-22 40,-30" />
            </Scene>
          ),
        },
        {
          name: "Push hard",
          text: "Push the ground back with the front foot. Drive the other knee forward. Your body makes one line, from your head to the foot that pushes.",
          picture: (
            <Scene title="The back leg is long and the other knee drives forward" view={[-110, 220]} hurdles={[22]}>
              <Athlete pose={PUSH} />
              <Mark arrow d={`M${push.near.ankle.x - 12},-16 l-32,12`} />
              <Words x={push.near.ankle.x - 18} y={-28} anchor="end">
                Push
              </Words>
            </Scene>
          ),
        },
        {
          name: "Foot down under your hip",
          text: "Put the foot down in the gap, right below your hip, not in front of it. Land on the front part of the foot. This is the most important step.",
          picture: (
            <Scene title="The foot lands below the hip, between two hurdles" view={[-100, 220]} hurdles={[-55, 55]}>
              <Athlete pose={LAND} />
              <Mark d={`M0,${land.hip.y + 4} L0,4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={34} y={-42}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
        {
          name: "Short and quick",
          text: "Take the foot low over the hurdle, with the toes up. Do not jump. One step goes in each gap. The steps have the same length, but they get faster.",
          picture: (
            <Scene title="The foot goes low over the hurdle with the toes up" view={[-95, 220]} hurdles={[28]}>
              <Athlete pose={OVER} />
              <circle
                cx={over.near.ankle.x + 6}
                cy={over.near.ankle.y + 2}
                r={17}
                fill="none"
                stroke={MARK}
                strokeWidth={2}
              />
              <Words x={over.near.ankle.x + 28} y={over.near.ankle.y + 6}>
                Toes up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Rise slowly, then run out",
          text: "Let your body come up a little with each step. Do not stand up at once. After the last hurdle, run 5 m more. Then slow down little by little.",
          picture: (
            <Scene title="The body is a little more upright after the last hurdle" view={[-110, 220]} hurdles={[-84]}>
              <Athlete pose={swap(RISE)} />
              <Mark arrow d="M48,-150 L98,-150" />
              <Words x={48} y={-158}>
                Run on
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Push. Short. Quick. Land under me."
      compare={[
        {
          wrong: {
            text: "The foot reaches for the gap and lands in front.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" view={[-72, 170]} hurdles={[-34]}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 4} L0,6`} />
                <Mark color={BAD} arrow d={`M2,12 L${reach.near.ankle.x - 8},12`} />
              </Scene>
            ),
          },
          right: {
            text: "The step is short and the foot lands under the hip.",
            picture: (
              <Scene title="Right: the foot lands below the hip" view={[-72, 170]} hurdles={[-55, 55]}>
                <Athlete pose={LAND} />
                <Mark d={`M0,${land.hip.y + 4} L0,6`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The body stands up on the first step.",
            picture: (
              <Scene title="Wrong: the body is upright on the first step" view={[-72, 170]} hurdles={[22]}>
                <Athlete pose={UPRIGHT} />
                <Mark color={BAD} d={back(upright)} />
              </Scene>
            ),
          },
          right: {
            text: "The body leans forward, so the push goes forward.",
            picture: (
              <Scene title="Right: the body leans forward" view={[-72, 170]} hurdles={[22]}>
                <Athlete pose={PUSH} />
                <Mark d={back(push)} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You jump from gap to gap", "The gaps are too long. Make each gap 10 cm shorter."],
        ["You hit the first hurdle", "Move your start 20 to 30 cm back."],
        ["You look at the hurdles", "Look at the ground 3 to 4 m ahead, then let your eyes come up."],
        ["The steps are quick, but you do not go faster", "Push harder into the ground on each step."],
        ["The body bends at the hips", "Lean from the ankles. Keep your hips in line with your chest."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does each foot land below the hip?",
              "Does the body lean forward, and come up slowly?",
              "Is there one step in each gap?",
            ],
          ],
          [
            "From the front",
            [
              "Does the athlete run in a straight line?",
              "Do the knees go forward, not out to the side?",
              "Do the arms swing from hip to chin?",
            ],
          ],
        ],
        note: "Film one run from the side in the app. Then look at foot placement and torso lean. Change the gaps before you give a tip.",
      }}
      muscles={{
        list: [
          ["Bottom and back of the thigh", "push you forward."],
          ["Front of the hip", "drives the knee forward."],
          ["Front of the shin", "pulls the toes up."],
          ["Calf", "gives the last push and keeps the ankle stiff."],
          ["Belly and back", "hold the lean."],
        ],
        picture: <Muscles pose={swap(RISE)} hurdles={[48]} />,
      }}
      levels={{
        list: [
          ["Mini-hurdle walk-through", "Walk over the hurdles."],
          ["Wicket jog-through", "Easy jog, the same foot landing."],
          ["Easy start", "Start slowly, run at half speed."],
          ["Acceleration runs", "This page."],
          ["Gaps that grow", "Each gap is 5 to 10 cm longer than the last."],
          ["Take them away", "Do the same 10 m with no hurdles."],
        ],
        here: 3,
        note: "Go up one level when you can do 4 runs, do not touch a hurdle, and each foot lands below the hip.",
      }}
      stop="Stop if you feel pain. If you feel a pull or a sting at the back of the thigh, stop at once and do not run again that day. Use hurdles that fall over easily, on ground that is not wet. Stop when you get tired and start to hit the hurdles."
    />
  );
}
