"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, Words } from "../Picture";

// Both legs stay almost straight. The near leg swings forward, then paws back and lands under the hip.
const SWING = pose(2, [50, 47, 114], [-14, -16, 72], -36, 38); // the straight leg swings forward, toes up
const PAW = pose(2, [16, 13, 100], [-24, -27, 66], -14, 18); // it sweeps down and back
const STRIKE = pose(2, [2, 0, 90], [-30, -33, 62], 18, -24); // the foot lands under the hip
const FLY = { ...pose(2, [-28, -31, 64], [42, 39, 110], 34, -34), up: 12 }; // the other leg comes forward
const REACH = pose(-6, [40, 38, 122], [-14, -18, 70], -36, 30); // wrong: the foot lands far in front
const SOFT = pose(10, [34, -24, 90], [-30, -58, 60], -24, 26); // wrong: the knee bends a lot as it lands

const swing = joints(SWING);
const strike = joints(STRIKE);
const reach = joints(REACH);
const soft = joints(SOFT);
const VIEW = { view: [-100, 220] };
const PAIR = { view: [-80, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]}>
    <Athlete pose={PAW} />
  </Scene>
);

export default function StraightLegBounds() {
  return (
    <Drill
      name="Straight-leg bounds"
      intro="Run forward with both legs almost straight, like scissors. Each foot sweeps down and back, and lands under the hip. It teaches a stiff leg at touchdown."
      hero={
        <Scene
          title="An athlete runs with straight legs: the leg swings forward, paws back and lands"
          view={[-60, 640]}
          top={220}
        >
          <Athlete pose={SWING} opacity={0.4} />
          <Athlete pose={PAW} x={150} opacity={0.6} />
          <Athlete pose={STRIKE} x={290} opacity={0.8} />
          <Athlete pose={FLY} x={440} />
          <Mark arrow d="M208,-60 q-4,34 -22,52" />
        </Scene>
      }
      facts={{
        need: "20 to 30 m of flat ground",
        amount: "3 to 4 times 20 m",
        rest: "Walk back",
        speed: "Quick, light contacts",
      }}
      why="At top speed the leg must be stiff when the foot lands, and the foot must land under the hips. Here the straight leg can only work in one way: it sweeps down and back, like a wheel. That teaches a quick, strong touchdown with no braking."
      when="After the warm-up and the A-skips, before the sprints. 2 days a week."
      know="First learn the A-skip and the ankle dribbles. Keep the legs almost straight, not locked. This drill is not for a sore hamstring."
      setup={{
        list: [
          "Use grass or a running track.",
          "Put a cone at the start and one 20 m on.",
          "Start slowly. Go a little faster on each run.",
        ],
        caption: "How fast",
        table: [
          ["You learn it", "A walk, 2 × 10 m"],
          ["Most athletes", "A jog, 3 × 20 m"],
          ["Strong athletes", "Fast, 4 × 20 m"],
        ],
        note: "Speed comes from quick contacts, not from big steps.",
        picture: (
          <Scene title="Run from one cone to the other, 20 m apart" view={[-60, 460]} top={210} lines={[-35, 345]}>
            <Athlete pose={PAW} x={60} opacity={0.6} />
            <Athlete pose={STRIKE} x={210} />
            <Words x={-48} y={-190}>
              Start
            </Words>
            <Words x={390} y={-190} anchor="end">
              20 m
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Stand tall",
          text: "Stand tall on the balls of your feet. The hips are high, the body is straight. Look ahead.",
          picture: (
            <Scene title="The athlete stands tall" {...VIEW}>
              <Athlete pose={STRIKE} />
            </Scene>
          ),
        },
        {
          name: "Swing a straight leg forward",
          text: "Swing one leg forward from the hip. The knee stays almost straight. Pull the toes up.",
          picture: (
            <Scene title="The straight leg swings forward with the toes up" {...VIEW}>
              <Athlete pose={SWING} />
              <Words x={swing.near.ankle.x + 6} y={swing.near.ankle.y - 12}>
                Toes up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Paw the ground back",
          text: "Sweep the leg down and back, as if you scrape the ground with your foot. The hip does the work, not the knee.",
          picture: (
            <Scene title="The straight leg sweeps down and back" {...VIEW}>
              <Athlete pose={PAW} />
              <Mark arrow d="M70,-44 q-6,24 -30,40" />
              <Words x={116} y={-80} anchor="end">
                Paw back
              </Words>
            </Scene>
          ),
        },
        {
          name: "Land under the hip",
          text: "Land on the ball of the foot, under the hip. Keep the leg stiff, so the hips stay high.",
          picture: (
            <Scene title="The foot lands under the hip with a stiff leg" {...VIEW}>
              <Athlete pose={STRIKE} />
              <Mark d={`M0,${strike.hip.y + 8} V4`} />
              <circle cx={strike.near.ankle.x + 6} cy={1} r={16} fill="none" stroke={MARK} strokeWidth={2} />
            </Scene>
          ),
        },
        {
          name: "Switch legs at once",
          text: "As the foot lands, the other straight leg is already on its way forward. Keep going to the cone.",
          picture: (
            <Scene title="The other straight leg swings forward" {...VIEW}>
              <Athlete pose={FLY} />
              <Mark arrow d="M10,-60 q30,-6 46,14" />
            </Scene>
          ),
        },
      ]}
      say="Toes up. Paw back. Hot ground."
      compare={[
        {
          wrong: {
            text: "The foot lands far in front, so each step brakes.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" {...PAIR}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 8} V6`} />
                <Mark color={BAD} arrow d={`M2,12 H${reach.near.ankle.x - 10}`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot lands under the hip.",
            picture: (
              <Scene title="Right: the foot lands under the hip" {...PAIR}>
                <Athlete pose={STRIKE} />
                <Mark d={`M0,${strike.hip.y + 8} V6`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The knee bends a lot as the foot lands, so the hips sink.",
            picture: (
              <Scene title="Wrong: the knee bends a lot as the foot lands" {...PAIR}>
                <Athlete pose={SOFT} />
                <circle cx={soft.near.knee.x} cy={soft.near.knee.y} r={16} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "The leg stays almost straight, and the hips stay high.",
            picture: (
              <Scene title="Right: the leg stays almost straight" {...PAIR}>
                <Athlete pose={STRIKE} />
                <circle
                  cx={strike.near.knee.x}
                  cy={strike.near.knee.y}
                  r={16}
                  fill="none"
                  stroke={MARK}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You lean back", "Stand tall, hips forward. Look ahead, not up."],
        ["The foot lands in front", "Pull it back sooner. Think: scrape the ground back."],
        ["The knee bends a lot", "Go slower, and keep the leg a little stiffer."],
        ["You land on the heel", "Pull the toes up in the air, and land on the ball of the foot."],
        ["The steps get long and slow", "Make them shorter and quicker. Hot ground."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Are both legs almost straight?",
              "Does the foot land under the hip?",
              "Does the body stay tall, not leaning back?",
            ],
          ],
          [
            "From the front",
            [
              "Do the feet land in line with the hips?",
              "Do the arms swing forward and back, not across?",
              "Do the hips stay level?",
            ],
          ],
        ],
        note: "Look at the foot as it lands first. If it lands in front of the hip, slow down until it lands under it.",
      }}
      muscles={{
        list: [
          ["Back of the thigh", "pulls the straight leg down and back."],
          ["Bottom", "pushes the hip straight."],
          ["Front of the hip", "swings the leg forward."],
          ["Calf", "keeps the ankle stiff as the foot lands."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles names={["Back of the thigh", "Bottom", "Front of the hip", "Calf", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Ankle dribbles", "Small steps, the heel comes up under the hip."],
          ["A-skip", "Lift the knee and snap the foot down."],
          ["Straight-leg bounds", "This page."],
          ["Wicket runs", "Run fast over low hurdles, with one foot in each gap."],
        ],
        here: 2,
        note: "Go up one level when the foot lands under the hip on every step, at a fast pace.",
      }}
      stop="Stop at once if the back of your thigh (the hamstring) hurts or feels tight. This drill puts a big load on it. Do not do it with a sore hamstring."
    />
  );
}
