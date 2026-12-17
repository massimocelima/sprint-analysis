"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, Scene, swap, Words } from "../Picture";

// The athlete sits with long legs. near, far: the two angles of each arm.
const sit = (near, far, lean = 0) => ({
  lean,
  high: 12,
  near: { leg: [90, 90, 172], arm: near },
  far: { leg: [90, 90, 172], arm: far },
});
const REST = sit([-4, 8], [-2, 10]);
const READY = sit([0, 92], [2, 94]);
const SWING = sit([-52, 42], [62, 160]); // near hand at the hip, far hand at the chin
const SHORT = sit([-12, 80], [10, 102]);
const STRAIGHT = sit([-48, -22], [42, 62]);

const swing = joints(SWING);
const front = joints(swap(SWING));
const VIEW = { view: [-62, 162], top: 124 };
const PAIR = { view: [-62, 170], top: 124 };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-70, 180]} top={124}>
    <Athlete pose={SWING} />
  </Scene>
);

export default function ArmSwings() {
  return (
    <Drill
      name="Arm swings"
      intro="Sit on the ground and swing your arms as in a sprint. Your legs are still, so you can think only about your arms."
      hero={
        <Scene title="An athlete sits on the ground and swings the arms" view={[-70, 480]} top={124}>
          <Athlete pose={READY} opacity={0.45} />
          <Athlete pose={SWING} x={150} opacity={0.7} />
          <Athlete pose={swap(SWING)} x={300} />
        </Scene>
      }
      facts={{
        need: "Only flat ground",
        amount: "3 times 15 s",
        rest: "30 to 45 s",
        speed: "Slow first, then sprint speed",
      }}
      why="The arms balance the legs. When one knee goes forward, the opposite arm goes forward too. A short or crooked swing can turn your body and break the rhythm of your legs."
      when="In the warm-up, on any day. It is light work, so it is also good for a rest day or when your legs are sore."
      know="When you sit, your hand must go past your hip and not hit the ground. So you feel at once if your elbow is too straight."
      steps={[
        {
          name: "Sit tall",
          text: "Sit on the ground with long legs. Make your back straight. Let your shoulders hang low. Look straight ahead.",
          picture: (
            <Scene title="The athlete sits with a straight back and long legs" {...VIEW}>
              <Athlete pose={REST} />
              <Mark d="M-20,-14 V-96" />
              <Words x={-26} y={-54} anchor="end">
                Tall
              </Words>
            </Scene>
          ),
        },
        {
          name: "Bend your elbows",
          text: "Bend both elbows to about 90°, like the corner of a book. Keep your hands open and soft.",
          picture: (
            <Scene title="Both elbows are bent 90 degrees" {...VIEW}>
              <Athlete pose={READY} />
              <Words x={34} y={-48}>
                90°
              </Words>
            </Scene>
          ),
        },
        {
          name: "Drive one elbow back",
          text: "Push the elbow back hard. Your hand goes to your hip. The move comes from the shoulder. The arm can open a little behind you.",
          picture: (
            <Scene title="One elbow goes back and the hand is at the hip" {...VIEW}>
              <Athlete pose={SWING} />
              <Mark arrow d={`M${swing.near.elbow.x - 4},${swing.near.elbow.y - 24} q-14,4 -18,18`} />
              <Words x={-30} y={swing.near.elbow.y - 30} anchor="middle">
                Back
              </Words>
            </Scene>
          ),
        },
        {
          name: "The other hand to your chin",
          text: "At the same time the other hand comes up in front, to the height of your chin. It does not go past the middle of your body.",
          picture: (
            <Scene title="The front hand is at the height of the chin" {...VIEW}>
              <Athlete pose={swap(SWING)} />
              <Mark d={`M${front.near.hand.x + 10},${front.near.hand.y} H92`} />
              <Words x={62} y={front.near.hand.y - 6}>
                Chin
              </Words>
            </Scene>
          ),
        },
        {
          name: "Change, faster and faster",
          text: "Do 5 s slowly, 5 s faster and 5 s at sprint speed. The swing stays big. If your bottom bounces a little, your arms work hard.",
          picture: (
            <Scene title="The arms change places fast" {...VIEW}>
              <Athlete pose={SWING} opacity={0.35} />
              <Athlete pose={swap(SWING)} />
              <Mark arrow d="M-44,-98 q44,-34 88,-4" />
            </Scene>
          ),
        },
      ]}
      say="Hip to chin. Elbow back."
      compare={[
        {
          wrong: {
            text: "The arms are long, so they swing slowly.",
            picture: (
              <Scene title="Wrong: straight arms" {...PAIR}>
                <Athlete pose={STRAIGHT} />
                <circle
                  cx={joints(STRAIGHT).near.elbow.x}
                  cy={joints(STRAIGHT).near.elbow.y}
                  r={11}
                  fill="none"
                  stroke={BAD}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
          right: {
            text: "The elbows stay bent, about 90°.",
            picture: (
              <Scene title="Right: bent elbows" {...PAIR}>
                <Athlete pose={SWING} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The swing is small. The hands stay in front.",
            picture: (
              <Scene title="Wrong: a small swing" {...PAIR}>
                <Athlete pose={SHORT} />
              </Scene>
            ),
          },
          right: {
            text: "The hand goes from the hip to the chin.",
            picture: (
              <Scene title="Right: a big swing" {...PAIR}>
                <Athlete pose={swap(SWING)} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The hands cross in front of you", "Point your thumbs up and drive the elbows straight back."],
        ["The shoulders go up to your ears", "Breathe out and let them drop. Then start again, slower."],
        ["The body turns left and right", "Make your belly tight. Only the arms move."],
        ["The hands are fists", "Hold a thin leaf between two fingers. Do not break it."],
        ["The swing gets small when you go fast", "Go back to the speed where the swing is big."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the hand pass the hip behind?",
              "Does the front hand come up to the chin, not higher?",
              "Is the elbow at about 90° in front?",
            ],
          ],
          [
            "From the front",
            [
              "Do the hands stay on their own side?",
              "Are the shoulders low and still?",
              "Is the swing the same on the left and the right?",
            ],
          ],
        ],
        note: "Give one cue only: elbow back. The front hand then comes up by itself.",
      }}
      muscles={{
        list: [
          ["Shoulders and arms", "swing the arm and hold the elbow bent."],
          ["Belly and back", "keep the body tall and still."],
        ],
        picture: <Muscles names={["Shoulders and arms", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Slow swings", "Sit and swing slowly, 10 each side."],
          ["Arm swings", "This page."],
          ["On your knees", "The same, but on both knees."],
          ["Standing", "Stand with one foot in front."],
          ["A-march", "Add the legs: walk with high knees."],
          ["In a run", "Run 20 m and think only about your arms."],
        ],
        here: 1,
        note: "Go up one level when you can do 5 s at sprint speed, and the swing stays big and straight.",
      }}
      stop="Stop if your shoulder or your back hurts. If it is hard to sit with long legs, bend your knees a little or sit on a low box."
    />
  );
}
