"use client";

import { Muscles, toPose } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, Scene, Words } from "../Picture";

// The points of the body: [forward, up] in cm. The feet stay in one place. See toPose.
const FLAT = [
  [2, 8],
  [-3, 8],
];
const TALL = {
  hip: [3, 102],
  lean: 2,
  feet: [
    [8, 16.4, 60],
    [3, 16.4, 60],
  ],
  hands: [
    [14, 204],
    [8, 204],
  ],
};
const DROP = {
  hip: [-6, 86],
  lean: 20,
  feet: [
    [2, 13, 86],
    [-3, 13, 86],
  ],
  hands: [
    [38, 104],
    [34, 106],
  ],
};
const LAND = {
  hip: [-16, 66],
  lean: 36,
  feet: FLAT,
  hands: [
    [-24, 74],
    [-21, 76],
  ],
};
const STIFF = { hip: [-16, 91], lean: 62, feet: FLAT, hands: [[-8, 84]] };
const BACK = {
  hip: [-38, 58],
  lean: 22,
  feet: [
    [2, 10, 110],
    [-3, 10, 110],
  ],
  hands: [[24, 84]],
};

const Body = ({ at, x = 0, opacity }) => <Athlete pose={toPose(at)} x={x + at.hip[0]} opacity={opacity} />;

const land = joints(toPose(LAND), LAND.hip[0]);
const stiff = joints(toPose(STIFF), STIFF.hip[0]);
const VIEW = { view: [-115, 240], top: 222 };
const PAIR = { view: [-95, 190], top: 204 };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-145, 280]}>
    <Body at={LAND} />
  </Scene>
);

const Parallel = () => (
  <>
    <Mark d={`M${land.hip.x - 19},${land.hip.y + 4} L${land.shoulder.x - 19},${land.shoulder.y + 4}`} />
    <Mark d={`M${land.near.ankle.x + 18},${land.near.ankle.y - 6} L${land.near.knee.x + 18},${land.near.knee.y - 6}`} />
  </>
);

export default function SnapDown() {
  return (
    <Drill
      name="Snap-down"
      intro="Stand tall on your toes, then drop fast into a half squat and stop. It teaches you to hit the ground hard and stay strong when you land."
      hero={
        <Scene
          title="An athlete stands tall on the toes, drops fast and stops in a half squat"
          view={[-115, 640]}
          top={222}
        >
          <Body at={TALL} opacity={0.45} />
          <Body at={DROP} x={200} opacity={0.7} />
          <Body at={LAND} x={410} />
          <Mark arrow d="M70,-96 H130" />
          <Mark arrow d="M290,-96 H350" />
        </Scene>
      }
      facts={{
        need: "Flat ground and shoes",
        amount: "3 times 5",
        rest: "60 s",
        speed: "Drop as fast as you can",
      }}
      why="Each sprint step is a small landing. If the ankle, knee and hip are soft, you stay on the ground too long. The snap-down trains them to stop you quickly."
      when="After the warm-up and before the sprints, when your legs are fresh. 2 days a week is enough."
      know="This is not a running drill. It prepares you for jumps and fast runs. Also do a drill with steps, such as the A-skip or wicket runs."
      steps={[
        {
          name: "Stand tall",
          text: "Put your feet as wide as your hips. Go up on your toes and stretch both arms up. Make your belly tight.",
          picture: (
            <Scene title="The athlete stands on the toes with the arms up" {...VIEW}>
              <Body at={TALL} />
              <Mark arrow d="M-34,-60 V-150" />
              <Words x={-42} y={-102} anchor="end">
                Long
              </Words>
            </Scene>
          ),
        },
        {
          name: "Drop fast",
          text: "Pull your arms down hard and bend your hips and knees. Do not jump up first. Your feet leave the ground only a little, or not at all.",
          picture: (
            <Scene title="The arms and the body go down fast" {...VIEW}>
              <Body at={DROP} />
              <Mark arrow d="M62,-168 Q76,-134 58,-100" />
              <Words x={78} y={-134}>
                Pull
              </Words>
              <Mark arrow d="M-44,-120 V-66" />
              <Words x={-52} y={-90} anchor="end">
                Fast
              </Words>
            </Scene>
          ),
        },
        {
          name: "Land and stop",
          text: "Hit the ground with both feet at the same time. Land on the whole foot, with more weight on the front part. Stop at once. The arms are next to your hips.",
          picture: (
            <Scene title="The athlete stops in a half squat with both feet flat" {...VIEW}>
              <Body at={LAND} />
              <Mark d="M-24,5 H40" />
              <Words x={48} y={-12}>
                Both feet
              </Words>
            </Scene>
          ),
        },
        {
          name: "Stay still",
          text: "Hold for 2 seconds, like a statue. Your chest and your shins point the same way. Your knees are in line with your toes.",
          picture: (
            <Scene title="The line of the back and the line of the shin are parallel" {...VIEW}>
              <Body at={LAND} />
              <Parallel />
              <Words x={48} y={-40}>
                Same way
              </Words>
            </Scene>
          ),
        },
        {
          name: "Start again",
          text: "Stand up slowly and go back up on your toes. Take a breath, then do the next one. Each one must look the same.",
          picture: (
            <Scene title="The athlete stands up to start again" {...VIEW}>
              <Body at={LAND} opacity={0.35} />
              <Body at={TALL} />
              <Mark arrow d="M-52,-66 V-128" />
              <Words x={-60} y={-94} anchor="end">
                Slowly
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Tall. Snap. Freeze."
      compare={[
        {
          wrong: {
            text: "The legs stay straight and only the back bends.",
            picture: (
              <Scene title="Wrong: straight legs and a low chest" {...PAIR}>
                <Body at={STIFF} />
                <Mark
                  color={BAD}
                  d={`M${stiff.hip.x - 20},${stiff.hip.y} L${stiff.near.ankle.x - 20},${stiff.near.ankle.y}`}
                />
              </Scene>
            ),
          },
          right: {
            text: "The hips, knees and ankles all bend.",
            picture: (
              <Scene title="Right: the back and the shin are parallel" {...PAIR}>
                <Body at={LAND} />
                <Parallel />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "You go too low and fall back on your heels.",
            picture: (
              <Scene title="Wrong: the hips are far behind the feet and the toes come up" {...PAIR}>
                <Body at={BACK} />
                <Mark color={BAD} arrow d="M-52,-128 H-84" />
                <circle cx={18} cy={-4} r={16} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "Your shoulders are above your feet.",
            picture: (
              <Scene title="Right: the shoulders are above the feet" {...PAIR}>
                <Body at={LAND} />
                <Mark d={`M${land.shoulder.x},${land.shoulder.y + 6} V4`} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The knees fall in", "Push your knees out, in line with your toes. Go slower until they stay there."],
        ["You jump up first", "Start on your toes and only drop. Think: down, not up."],
        ["You sink after you land", "Stop higher. Think of a spring that is already tight."],
        ["One foot lands first", "Listen: you must hear one sound, not two."],
        ["You cannot stand still", "Drop more slowly and put your feet a little wider."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Are the back and the shins parallel?",
              "Are the shoulders above the feet?",
              "Does the athlete stop at once, or sink lower?",
            ],
          ],
          [
            "From the front",
            [
              "Are the knees in line with the toes?",
              "Do both feet land at the same time?",
              "Is the weight the same on the left and the right?",
            ],
          ],
        ],
        note: "Look at the knees first. Do not make the drill faster or harder while the knees fall in.",
      }}
      muscles={{
        list: [
          ["Front of the thigh", "stops the knee."],
          ["Bottom", "stops the hip and keeps the knees out."],
          ["Back of the thigh", "helps to stop the hip."],
          ["Calf", "keeps the ankle strong."],
          ["Belly and back", "keep the back straight."],
        ],
        picture: <Muscles names={["Front of the thigh", "Bottom", "Back of the thigh", "Calf", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Squat", "Slowly, with no weight."],
          ["Snap-down", "This page."],
          ["Snap-down and jump", "Stop for 2 seconds, then jump up."],
          ["Single-leg snap-down", "Start on two feet and land on one."],
          ["Pogo jumps", "Small, quick jumps with stiff ankles."],
          ["Snap-down to sprint", "Stop, then run 10 m."],
        ],
        here: 1,
        note: "Go up one level when you can do 3 times 5, and stand still each time with your knees in line with your toes.",
      }}
      stop="Stop if you feel pain in the knee, the ankle or the tendon above the heel (the strong cord at the back of the ankle). Do a slow squat with no weight instead. If the pain stays, stop and see a physio."
    />
  );
}
