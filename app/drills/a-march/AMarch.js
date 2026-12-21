"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, swap, Words } from "../Picture";

const STAND = pose(1, [1, -1, 90], [4, -4, 90], -14, 4);
const UP = pose(2, [88, 0, 104], [1, -3, 90], -42, 34);
const TOES = pose(3, [90, 0, 104], [3, -2, 68], -44, 36); // the heel of the other foot is up
const DOWN = pose(3, [12, -5, 88], [-10, -28, 62], 8, -10);
const LEAN = pose(-14, [58, -8, 48], [6, -8, 90], -20, 14);
const SOFT = pose(8, [60, -14, 92], [26, -26, 90], -30, 24);

const up = joints(UP);
const down = joints(DOWN);
const lean = joints(LEAN);
const soft = joints(SOFT);
const VIEW = { view: [-90, 220] };
const PAIR = { view: [-75, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]}>
    <Athlete pose={UP} />
  </Scene>
);

export default function AMarch() {
  return (
    <Drill
      name="A-march"
      intro="Walk tall and lift each knee to your hip. It is the slow form of the A-skip. You have time to make each step right."
      video={{
        href: "https://www.youtube.com/watch?v=RMAnELtRJO8",
        title: "Sprint faster with the A March",
        by: "Travis Goyeneche",
        length: "45 s",
      }}
      hero={
        <Scene title="An athlete walks with high knees" view={[-45, 640]}>
          <Athlete pose={STAND} opacity={0.35} />
          <Athlete pose={UP} x={130} opacity={0.5} />
          <Athlete pose={DOWN} x={265} opacity={0.65} />
          <Athlete pose={swap(UP)} x={385} opacity={0.8} />
          <Athlete pose={TOES} x={515} />
        </Scene>
      }
      facts={{
        need: "10 to 15 m of flat ground",
        amount: "3 times 15 m",
        rest: "Walk back, 30 s",
        speed: "Walk, no hurry",
      }}
      why="In a sprint the knee comes up with the toes up, and then the foot goes down under you. The A-march teaches this shape with no jump and no speed."
      when="In the warm-up, before the A-skip and the fast drills. It is very light, so you can do it every day."
      know="It looks easy, but it is hard to do well. Do it slowly. If you cannot stand still for 1 second on one leg, you go too fast."
      steps={[
        {
          name: "Stand tall",
          text: "Put your feet under your hips. Make your back straight and your hips high. Bend your elbows 90°.",
          picture: (
            <Scene title="The athlete stands straight" {...VIEW}>
              <Mark d={`M-24,${joints(STAND).head.y - 8} L-24,-4`} />
              <Words x={-31} y={-100} anchor="end">
                Tall
              </Words>
              <Athlete pose={STAND} />
            </Scene>
          ),
        },
        {
          name: "Knee up, toes up",
          text: "Lift one knee to the height of your hip. Pull the toes up. Keep the foot under the knee. The opposite arm goes forward.",
          picture: (
            <Scene title="One knee is as high as the hip and the toes point up" {...VIEW}>
              <Mark d={`M-22,${up.hip.y} L92,${up.hip.y}`} />
              <Words x={58} y={up.hip.y - 7}>
                Hip height
              </Words>
              <Athlete pose={UP} />
              <Mark arrow d={`M${up.near.sole[1].x + 11},${up.near.sole[1].y + 9} q7,-9 2,-20`} />
              <Words x={up.near.sole[1].x + 23} y={up.near.sole[1].y + 2}>
                Toes up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Go up on your toes",
          text: "Push the ground with the leg that stands. Make it straight and lift the heel. Hold for 1 second.",
          picture: (
            <Scene title="The heel of the standing foot is up" {...VIEW}>
              <Athlete pose={TOES} />
              <Mark arrow d="M-30,-6 V-44" />
              <Words x={-37} y={-22} anchor="end">
                Heel up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Foot down under you",
          text: "Push the lifted foot down and a little back. Land on the front part of the foot, right below your hip. The step is short.",
          picture: (
            <Scene title="The foot lands below the hip" {...VIEW}>
              <Athlete pose={DOWN} />
              <Mark d={`M0,${down.hip.y + 4} L0,4`} />
              <circle cx={down.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={34} y={-42}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
        {
          name: "Other leg",
          text: "Now lift the other knee. Walk 10 to 15 m like this. Each step looks the same as the last one.",
          picture: (
            <Scene title="The other knee comes up" {...VIEW}>
              <Athlete pose={swap(UP)} />
              <Mark arrow d="M62,-150 L112,-150" />
              <Words x={62} y={-158}>
                Next leg
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Tall. Knee up, toes up. Down."
      compare={[
        {
          wrong: {
            text: "The body leans back and the toes hang down.",
            picture: (
              <Scene title="Wrong: the body leans back and the toes hang down" {...PAIR}>
                <Athlete pose={LEAN} />
                <Mark color={BAD} d={`M-16,${lean.hip.y} L${lean.head.x - 17},${lean.head.y}`} />
                <circle
                  cx={lean.near.ankle.x + 6}
                  cy={lean.near.ankle.y + 8}
                  r={17}
                  fill="none"
                  stroke={BAD}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
          right: {
            text: "The body is tall and the toes are up.",
            picture: (
              <Scene title="Right: the body is tall and the toes are up" {...PAIR}>
                <Athlete pose={UP} />
                <Mark d={`M-17,${up.hip.y} L${up.head.x - 17},${up.head.y}`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The leg that stands is bent, so the hips are low.",
            picture: (
              <Scene title="Wrong: the standing leg is bent" {...PAIR}>
                <Athlete pose={SOFT} />
                <circle cx={soft.far.knee.x} cy={soft.far.knee.y} r={15} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "The leg that stands is long and strong.",
            picture: (
              <Scene title="Right: the standing leg is straight" {...PAIR}>
                <Athlete pose={TOES} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You lose your balance", "Look at one point ahead. Make your belly tight. Hold each knee for less time."],
        ["The foot swings out in front", "Keep it under the knee. Then push it straight down."],
        ["The knee stays low", "Think: step over the opposite knee."],
        ["The same arm and leg go forward", "Stop. Start again with the left knee and the right arm."],
        ["The steps are long", "Go forward only one foot length with each step."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Is the leg that stands straight?",
              "Are the toes up while the knee is up?",
              "Does the foot land below the hip?",
            ],
          ],
          [
            "From the front",
            [
              "Do the hips stay level?",
              "Does the knee go straight up, not out?",
              "Does the body stay still from side to side?",
            ],
          ],
        ],
        note: "If one hip drops, that side of the bottom is weak. Use shorter holds, and train the side plank and the split squat.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "lifts the knee."],
          ["Front of the shin", "pulls the toes up."],
          ["Bottom", "keeps the hips level on one leg."],
          ["Calf", "lifts the heel."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles names={["Front of the hip", "Front of the shin", "Bottom", "Calf", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Stand and lift", "Hold a wall and lift one knee, 10 each side."],
          ["A-march", "This page."],
          ["March with a stick", "Hold a light stick above your head."],
          ["A-skip", "Add a small hop to each step."],
          ["Wicket jog-through", "Use the same foot landing in a jog."],
          ["Wicket runs", "Use it in a fast run."],
        ],
        here: 1,
        note: "Go up one level when you can walk 15 m, hold each knee for 1 second, and never lose your balance.",
      }}
      stop="Stop if you feel pain. If the front of your hip hurts, lift the knee less high. If the pain stays, see a physio."
    />
  );
}
