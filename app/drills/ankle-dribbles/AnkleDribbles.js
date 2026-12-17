"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, swap, Words } from "../Picture";

const STAND = pose(3, [1, -3, 90], [4, -6, 90], -14, 4);
const OVER = pose(4, [36, -28, 96], [1, -5, 88], -26, 18); // the foot passes over the other ankle
const LAND = pose(4, [13, -7, 89], [-6, -36, 58], -6, 4);
const PUSH = pose(5, [-11, -21, 66], [34, -22, 98], 14, -24);
const KICK = pose(4, [6, -82, 20], [2, -6, 88], -26, 18);
const REACH = pose(-5, [34, 18, 118], [-16, -34, 58], -34, 26);

const over = joints(OVER);
const land = joints(LAND);
const kick = joints(KICK);
const reach = joints(REACH);
const VIEW = { view: [-95, 220] };
const PAIR = { view: [-80, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-135, 280]}>
    <Athlete pose={OVER} />
  </Scene>
);

export default function AnkleDribbles() {
  return (
    <Drill
      name="Ankle dribbles"
      intro="Go forward with tiny, quick steps. Each foot goes only over the other ankle. It teaches your foot to land flat and fast, with the toes up."
      hero={
        <Scene title="An athlete moves forward with tiny steps" view={[-45, 640]}>
          <Athlete pose={OVER} opacity={0.35} />
          <Athlete pose={LAND} x={120} opacity={0.5} />
          <Athlete pose={swap(OVER)} x={240} opacity={0.65} />
          <Athlete pose={swap(LAND)} x={365} opacity={0.8} />
          <Athlete pose={OVER} x={490} />
        </Scene>
      }
      facts={{
        need: "10 to 15 m of flat ground",
        amount: "3 times 15 m",
        rest: "Walk back, 30 to 45 s",
        speed: "Slow forward, quick feet",
      }}
      why="If the heel lands first or the toes hang down, each step brakes you. With tiny steps you can feel how the foot lands. Then you take the same landing into bigger steps."
      when="In the warm-up, before the A-skip and the wicket runs. It is light work, so you can do it on each training day."
      know="Think of a small wheel under your body. Your feet go around on that wheel. They do not kick back and they do not reach forward."
      steps={[
        {
          name: "Stand tall",
          text: "Stand straight and lean forward only a little. Bend your elbows 90°. Put your weight on the front part of your feet.",
          picture: (
            <Scene title="The athlete stands tall with a very small lean" {...VIEW}>
              <Athlete pose={STAND} />
              <Mark d={`M-22,${joints(STAND).hip.y} L${joints(STAND).head.x - 20},${joints(STAND).head.y - 4}`} />
              <Words x={-28} y={-118} anchor="end">
                Tall
              </Words>
            </Scene>
          ),
        },
        {
          name: "Foot over the ankle",
          text: "Lift one foot with the toes up. It goes over the other ankle, not higher. The knee comes up only a little.",
          picture: (
            <Scene title="One foot passes just above the other ankle" {...VIEW}>
              <Athlete pose={OVER} />
              <Mark d={`M-24,${over.far.ankle.y - 4} H70`} />
              <Words x={46} y={over.far.ankle.y - 24}>
                Ankle height
              </Words>
            </Scene>
          ),
        },
        {
          name: "Land under your hip",
          text: "Put the foot down below your hip. Land on the front part of the foot. The heel touches only very lightly. This is the most important step.",
          picture: (
            <Scene title="The foot lands below the hip" {...VIEW}>
              <Athlete pose={LAND} />
              <Mark d={`M0,${land.hip.y + 4} V4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
            </Scene>
          ),
        },
        {
          name: "Leave the ground fast",
          text: "The ground is hot. Take the foot away at once and pull the toes up again. Do not let it stay behind you.",
          picture: (
            <Scene title="The back foot leaves the ground" {...VIEW}>
              <Athlete pose={PUSH} />
              <Mark arrow d="M-50,-8 q4,-26 26,-32" />
              <Words x={-54} y={-26} anchor="end">
                Quick
              </Words>
            </Scene>
          ),
        },
        {
          name: "Many small steps",
          text: "Go on for 15 m. Each step is about one foot length. Listen: you hear quick, light taps. The hips stay at one height.",
          picture: (
            <Scene title="The other foot does the same" {...VIEW}>
              <Athlete pose={swap(OVER)} />
              <Mark arrow d={`M-60,${over.hip.y} H-22`} />
              <Mark arrow d={`M26,${over.hip.y} H74`} />
              <Words x={34} y={over.hip.y - 8}>
                Level hips
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Toes up. Tap, tap, tap."
      compare={[
        {
          wrong: {
            text: "The heel kicks up behind you.",
            picture: (
              <Scene title="Wrong: the foot kicks up behind" {...PAIR}>
                <Athlete pose={KICK} />
                <circle cx={kick.near.ankle.x} cy={kick.near.ankle.y} r={18} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "The foot stays low and goes over the ankle.",
            picture: (
              <Scene title="Right: the foot stays low" {...PAIR}>
                <Athlete pose={OVER} />
                <Mark d={`M-24,${over.far.ankle.y - 4} H70`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The foot reaches forward and the heel lands first.",
            picture: (
              <Scene title="Wrong: the heel lands far in front of the hip" {...PAIR}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 4} V6`} />
                <Mark color={BAD} arrow d={`M2,12 H${reach.near.ankle.x - 10}`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot lands below the hip.",
            picture: (
              <Scene title="Right: the foot lands below the hip" {...PAIR}>
                <Athlete pose={LAND} />
                <Mark d={`M0,${land.hip.y + 4} V6`} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The steps get too big", "Slow down. Go forward only one foot length each time."],
        ["The toes hang down", "Think: pull your laces to your shin."],
        ["You make a lot of noise", "Use less force. The foot taps, it does not stamp."],
        ["You bounce up and down", "Keep the top of your head at one height."],
        ["You get tense", "Let your shoulders and your hands go soft."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the foot go over the ankle, not higher?",
              "Are the toes up when the foot is in the air?",
              "Does the foot land below the hip?",
            ],
          ],
          [
            "From the front",
            [
              "Do the feet go straight, with no turn out?",
              "Do the hips stay level?",
              "Is the rhythm the same on the left and the right?",
            ],
          ],
        ],
        note: "Look only at the feet. A slow-motion video from the side shows at once if the heel lands first.",
      }}
      muscles={{
        list: [
          ["Front of the shin", "holds the toes up."],
          ["Calf", "keeps the ankle stiff when you land."],
          ["Front of the hip", "lifts the leg a little."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles names={["Front of the shin", "Calf", "Front of the hip", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["A-march", "Slow steps with high knees."],
          ["Ankle dribbles", "This page."],
          ["Shin dribbles", "The foot goes over the middle of the shin."],
          ["Knee dribbles", "The foot goes over the knee."],
          ["Dribble and run", "Dribble 10 m, then run 20 m."],
          ["Wicket runs", "The same landing in a fast run."],
        ],
        here: 1,
        note: "Go up one level when you can do 15 m with light taps, and no heel lands first.",
      }}
      stop="Stop if the front of your shin, your calf or the tendon above your heel (the strong cord at the back of the ankle) hurts. Do it on grass, or do fewer steps. If the pain stays, see a physio."
    />
  );
}
