"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, Words } from "../Picture";

// The near leg does all the jumps.
const SET = pose(16, [32, -24, 90], [-4, -64, 34], -34, 30);
const PUSH = pose(12, [-27, -33, 46], [74, -16, 94], 50, -46);
const FLY = { ...pose(8, [66, -44, 88], [-14, -62, 28], -40, 42), up: 24 };
const LAND = pose(7, [22, -10, 90], [4, -72, 24], -16, 22);
const REACH = pose(-8, [42, 26, 120], [-10, -60, 30], -30, 36);
const SINK = pose(34, [66, -38, 90], [10, -70, 24], -20, 30);

const push = joints(PUSH);
const land = joints(LAND);
const reach = joints(REACH);
const sink = joints(SINK);
const VIEW = { view: [-105, 220], top: 222 };
const PAIR = { view: [-80, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]}>
    <Athlete pose={PUSH} />
  </Scene>
);

export default function SingleLegBounds() {
  return (
    <Drill
      name="Single-leg bounds"
      intro="Jump forward again and again on the same leg. Each leg works alone, so you can see and fix a weak side. This is a hard drill."
      hero={
        <Scene title="An athlete jumps forward on one leg, flies and lands on the same leg" view={[-60, 640]} top={236}>
          <Athlete pose={SET} opacity={0.4} />
          <Athlete pose={PUSH} x={150} opacity={0.55} />
          <Athlete pose={FLY} x={285} opacity={0.75} />
          <Athlete pose={LAND} x={440} />
          <Mark arrow d="M190,-206 q110,-36 222,14" />
        </Scene>
      }
      facts={{
        need: "15 to 20 m of soft, flat ground",
        amount: "3 times 5 jumps, each leg",
        rest: "2 min",
        speed: "Strong, not rushed",
      }}
      why="A sprint is a row of jumps from one leg to the other. Here one leg does all the work. It learns to push the hip and the knee fully straight."
      when="After the warm-up, when your legs are fresh, on a day with few sprints. 1 day a week is enough. Rest the day after."
      know="First learn the pogo jumps and the bounding. This drill is not for a sore leg, and not for the first weeks of training."
      setup={{
        list: [
          "Use grass or a running track. Do not use a hard road.",
          "Put a mark on the ground where you start.",
          "Do 5 jumps on the left leg. Put a mark where you land.",
          "Walk back, and do 5 jumps on the right leg. Compare the two marks.",
        ],
        caption: "How many jumps",
        table: [
          ["You learn it", "2 × 3 small jumps, each leg"],
          ["Most athletes", "3 × 5, each leg"],
          ["Strong athletes", "3 × 8, each leg"],
        ],
        note: "Is one side more than 10% shorter? Then start each set with that leg, and do 1 more set on it.",
        picture: (
          <Scene
            title="Measure from the start mark to the mark where you land"
            view={[-60, 460]}
            top={222}
            lines={[-35, 345]}
          >
            <Athlete pose={PUSH} x={30} opacity={0.5} />
            <Athlete pose={FLY} x={165} opacity={0.7} />
            <Athlete pose={LAND} x={318} />
            <Words x={-48} y={-200}>
              Start
            </Words>
            <Words x={390} y={-200} anchor="end">
              Measure here
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Stand on one leg",
          text: "Bend the knee a little and lean forward a little. Lift the other foot behind you. Find your balance first.",
          picture: (
            <Scene title="The athlete stands on one bent leg" {...VIEW}>
              <Athlete pose={SET} />
            </Scene>
          ),
        },
        {
          name: "Push until you are long",
          text: "Push the ground back and down. The hip, the knee and the ankle get straight. Both arms help. Drive the free knee forward.",
          picture: (
            <Scene title="The leg that jumps is long behind the body" {...VIEW}>
              <Athlete pose={PUSH} />
              <Mark d={`M${push.near.ankle.x - 18},${push.near.ankle.y} L${push.hip.x - 19},${push.hip.y}`} />
              <Words x={-50} y={-66} anchor="end">
                Long
              </Words>
            </Scene>
          ),
        },
        {
          name: "Bring the same leg through",
          text: "In the air, fold the leg that jumped and bring its knee forward. Pull the toes up. The free leg swings back.",
          picture: (
            <Scene title="In the air the same leg comes forward" {...VIEW}>
              <Athlete pose={FLY} />
              <Mark arrow d="M36,-52 q26,-8 34,-34" />
              <Words x={56} y={-36}>
                Same leg
              </Words>
            </Scene>
          ),
        },
        {
          name: "Land under your hip",
          text: "Land on the whole foot, close to below your hip. Pull the foot back as it comes down. Keep the knee strong, so that you do not sink.",
          picture: (
            <Scene title="The same foot lands close to below the hip" {...VIEW}>
              <Athlete pose={LAND} />
              <Mark d={`M0,${land.hip.y + 8} V4`} />
              <circle cx={land.near.ankle.x + 6} cy={1} r={16} fill="none" stroke={MARK} strokeWidth={2} />
            </Scene>
          ),
        },
        {
          name: "Jump again at once",
          text: "Go into the next jump with no stop. Do 5 jumps, then slow down with a few easy steps. Rest, then do the other leg.",
          picture: (
            <Scene title="The athlete jumps again from the same leg" {...VIEW}>
              <Athlete pose={LAND} x={-40} opacity={0.35} />
              <Athlete pose={PUSH} x={26} />
              <Mark arrow d="M50,-198 q22,-8 42,4" />
            </Scene>
          ),
        },
      ]}
      say="Push long. Knee through. Again."
      compare={[
        {
          wrong: {
            text: "The foot lands far in front, so the jump stops you.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" {...PAIR}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 8} V6`} />
                <Mark color={BAD} arrow d={`M2,12 H${reach.near.ankle.x - 10}`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot lands close to below the hip.",
            picture: (
              <Scene title="Right: the foot lands close to below the hip" {...PAIR}>
                <Athlete pose={LAND} />
                <Mark d={`M0,${land.hip.y + 8} V6`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "You land and sink: the knee bends a lot.",
            picture: (
              <Scene title="Wrong: the knee bends a lot when the athlete lands" {...PAIR}>
                <Athlete pose={SINK} />
                <circle cx={sink.near.knee.x} cy={sink.near.knee.y} r={16} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "You land and stay tall: the knee bends a little.",
            picture: (
              <Scene title="Right: the knee bends only a little" {...PAIR}>
                <Athlete pose={LAND} />
                <circle cx={land.near.knee.x} cy={land.near.knee.y} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The knee falls in", "Make the jumps smaller. Train the split squat and the side plank."],
        ["You stay on the ground too long", "Jump less far. Think: hot ground."],
        ["You jump high, not far", "Push back more. Look 5 m ahead."],
        ["You lose your balance", "Use your arms, and do only 3 jumps."],
        ["The last jumps are weak", "Stop the set earlier. Only good jumps count."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the leg get straight in each push?",
              "Does the knee come through in the air?",
              "Does the foot land close to below the hip?",
            ],
          ],
          [
            "From the front",
            [
              "Is the knee in line with the toes when the foot lands?",
              "Do the hips stay level?",
              "Does the athlete go straight ahead?",
            ],
          ],
        ],
        note: "Look at the knee first. If it falls in, stop the drill and go down one level. Then compare the left and the right leg.",
      }}
      muscles={{
        list: [
          ["Bottom", "pushes the hip straight and keeps it level."],
          ["Front of the thigh", "makes the knee straight and stops you when you land."],
          ["Back of the thigh", "pulls the foot back to the ground."],
          ["Calf", "works like a spring."],
          ["Belly and back", "keep the body still."],
        ],
        picture: <Muscles names={["Bottom", "Front of the thigh", "Back of the thigh", "Calf", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Single-leg snap-down", "Start on two feet and land on one."],
          ["Pogo jumps", "Small, quick jumps on two feet."],
          ["One-leg hops", "Small jumps in one place, 10 each leg."],
          ["Bounding", "Long jumps from one leg to the other."],
          ["Single-leg bounds", "This page."],
          ["With a run-in", "Start with 3 to 5 easy steps."],
        ],
        here: 4,
        note: "Go up one level when you can do 3 × 5 on each leg, and the two sides are less than 10% apart.",
      }}
      stop="Stop at once if your knee, your ankle, the back of your thigh or the tendon above your heel (the strong cord at the back of the ankle) hurts. This drill puts a very big load on one leg. Do not do it with a sore hamstring. Children and beginners do small two-foot jumps instead."
    />
  );
}
