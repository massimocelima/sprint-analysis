"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, Words } from "../Picture";

// The athlete runs to the right, brakes, turns on the near foot and sprints back to the left.
const RUN = pose(14, [40, -30, 96], [-24, -62, 58], -32, 34);
const BRAKE = pose(-12, [44, 28, 112], [-10, -42, 70], 26, -18); // the step before the turn: lean back, foot ahead
const PLANT = pose(-14, [62, -18, 92], [-8, -64, 50], 30, -24); // the turn: low, the knee bent, the body over the foot
const OUT = pose(38, [46, -42, 94], [-34, -46, 56], -44, 40); // the first step back: low, with a forward lean
const HIGH = pose(-4, [22, 14, 98], [-6, -14, 84], 10, -6); // wrong: an upright turn with straight legs
const TALL = pose(6, [30, -22, 92], [-14, -30, 70], -24, 24); // wrong: upright in the first step out

const plant = joints(PLANT);
const high = joints(HIGH);
const VIEW = { view: [-100, 220] };
const PAIR = { view: [-80, 170] };

// An athlete that faces left: the way back.
const Back = ({ pose: p, x = 0, opacity }) => (
  <g transform={`translate(${x} 0) scale(-1 1)`}>
    <Athlete pose={p} opacity={opacity} />
  </g>
);

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]}>
    <Athlete pose={PLANT} />
  </Scene>
);

export default function StopAndTurn() {
  return (
    <Drill
      name="Stop and turn"
      intro="Sprint to a line, stop in a few quick steps, turn and sprint back. It trains the 3 parts of a 505: the braking, the turn and the push out."
      hero={
        <Scene
          title="An athlete runs to the line, brakes, turns low on one foot and sprints back"
          view={[-60, 640]}
          top={240}
          lines={[505]}
        >
          <Athlete pose={RUN} opacity={0.4} />
          <Athlete pose={BRAKE} x={170} opacity={0.6} />
          <Athlete pose={PLANT} x={440} opacity={0.85} />
          <Back pose={OUT} x={300} />
          <Mark arrow d="M370,-202 q50,-14 84,4" />
          <Mark arrow d="M400,-182 q-40,-14 -90,4" />
        </Scene>
      }
      facts={{
        need: "2 cones 5 m apart, and a line",
        amount: "2 times 4 turns, each foot",
        rest: "1 min between turns",
        speed: "Fast, all out",
      }}
      why="In a 505 the time is lost at the turn: a late, soft brake, a long stop, and a slow first step back. Here you practise all 3 together, the same as in the test. The app shows which part is slow on the 505 page."
      when="After the warm-up and some sprints, when your legs are fresh. 1 or 2 days a week."
      know="First learn to stop well: do the snap-down. Turn on each foot, as the 505 tests each foot. This drill is not for a sore knee or ankle."
      setup={{
        list: [
          "Put a cone at the start, and a line or a cone 5 m on.",
          "Start 5 to 10 m before the first cone, so you are fast when you reach it.",
          "Turn at the line on one foot, and sprint back past the first cone.",
          "Do half the turns on the left foot and half on the right.",
        ],
        caption: "How many turns",
        table: [
          ["You learn it", "Half speed, 2 × 3 each foot"],
          ["Most athletes", "Fast, 2 × 4 each foot"],
          ["Strong athletes", "All out, 3 × 4 each foot"],
        ],
        note: "Is one foot much slower? Start each set with that foot.",
        picture: (
          <Scene title="The cone at the start and the line 5 m on" view={[-60, 460]} top={200} lines={[-20, 360]}>
            <Athlete pose={RUN} x={60} opacity={0.6} />
            <Athlete pose={PLANT} x={330} />
            <Words x={-30} y={-180}>
              Cone
            </Words>
            <Words x={380} y={-180} anchor="end">
              Line, 5 m
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Sprint in",
          text: "Run fast at the line. Do not slow down early: a slow entry hides a slow turn.",
          picture: (
            <Scene title="The athlete sprints towards the line" {...VIEW}>
              <Athlete pose={RUN} />
            </Scene>
          ),
        },
        {
          name: "Brake early",
          text: "In the last 2 or 3 steps, lean back and land with the foot ahead of the hips. These steps do most of the braking.",
          picture: (
            <Scene title="The athlete leans back and the foot lands ahead to brake" {...VIEW}>
              <Athlete pose={BRAKE} />
              <Mark color={MARK} arrow d="M-10,-150 q-24,-6 -40,8" />
              <Words x={-94} y={-122}>
                Lean back
              </Words>
            </Scene>
          ),
        },
        {
          name: "Get low on the turn foot",
          text: "Plant the turn foot at the line. Bend the knee and drop the hips. Keep the shoulders over the foot.",
          picture: (
            <Scene title="The athlete turns low, the knee bent over the turn foot" {...VIEW}>
              <Athlete pose={PLANT} />
              <circle cx={plant.near.knee.x} cy={plant.near.knee.y} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={plant.near.knee.x + 20} y={plant.near.knee.y - 18}>
                Low
              </Words>
            </Scene>
          ),
        },
        {
          name: "Push out low",
          text: "Push the ground away with the turn foot. Lean forward, the same as in a sprint start. Do not stand up.",
          picture: (
            <Scene title="The athlete pushes back the other way with a forward lean" {...VIEW}>
              <Back pose={OUT} />
              <Mark arrow d="M-20,-120 q-30,-14 -60,-4" />
            </Scene>
          ),
        },
        {
          name: "Quick feet back",
          text: "Take short, quick steps out of the turn, then longer ones. Sprint all the way past the cone.",
          picture: (
            <Scene title="The athlete sprints back with quick steps" {...VIEW}>
              <Back pose={RUN} />
            </Scene>
          ),
        },
      ]}
      say="Brake early. Get low. Push out."
      compare={[
        {
          wrong: {
            text: "You turn tall, with straight legs. The body is high and slow to turn.",
            picture: (
              <Scene title="Wrong: an upright turn with straight legs" {...PAIR}>
                <Athlete pose={HIGH} />
                <circle cx={high.near.knee.x} cy={high.near.knee.y} r={16} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "You turn low, with the knee bent over the foot.",
            picture: (
              <Scene title="Right: a low turn with the knee bent" {...PAIR}>
                <Athlete pose={PLANT} />
                <circle
                  cx={plant.near.knee.x}
                  cy={plant.near.knee.y}
                  r={16}
                  fill="none"
                  stroke={MARK}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "You stand up after the turn, so the first steps are weak.",
            picture: (
              <Scene title="Wrong: upright in the first step out" {...PAIR}>
                <Back pose={TALL} />
              </Scene>
            ),
          },
          right: {
            text: "You push out low, with a forward lean.",
            picture: (
              <Scene title="Right: a low push out with a forward lean" {...PAIR}>
                <Back pose={OUT} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You stop with one big step", "Brake over the last 2 or 3 steps, not only on the turn foot."],
        ["You stand still at the line", "Turn as you land. Think: stop and go, no pause."],
        ["You turn tall", "Drop the hips before the line. Think: low and wide."],
        ["You stand up after the turn", "Push out with a forward lean, as in a sprint start."],
        ["The foot slips", "Slow down a little, and land the turn foot under you, not far out."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the athlete lean back in the last steps before the line?",
              "Are the hips low at the turn?",
              "Is there a forward lean in the first steps out?",
            ],
          ],
          [
            "From the front",
            [
              "Is the knee in line with the toes at the turn?",
              "Does the turn foot point the way the athlete turns?",
              "Is the turn the same on the left and the right foot?",
            ],
          ],
        ],
        note: "Watch the steps before the line first. A late brake makes everything after it slow.",
      }}
      muscles={{
        list: [
          ["Front of the thigh", "stops you when the foot lands."],
          ["Bottom", "keeps the hips low and pushes you out."],
          ["Back of the thigh", "helps to brake and to push."],
          ["Calf", "pushes off the turn foot."],
          ["Belly and back", "keep the body still as you turn."],
        ],
        picture: <Muscles names={["Front of the thigh", "Bottom", "Back of the thigh", "Calf", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Snap-down", "Drop fast into a half squat and stop."],
          ["Sprint and stop", "Sprint and stop on a line in 3 steps. No turn."],
          ["Stop and turn", "This page."],
          ["505 test", "Film it, and see the braking, the turn and the push out in numbers."],
        ],
        here: 2,
        note: "Go up one level when you turn low and fast on both feet.",
      }}
      stop="Stop at once if your knee or your ankle hurts. A turn puts a big load on the knee. Do not do it on a wet or slippery floor."
    />
  );
}
