"use client";

import Drill from "../Drill";
import { Athlete, BAD, FromAbove, joints, Mark, MARK, Muscles, pose, Scene, swap, Words } from "../Picture";

const GAP = 150; // cm between hurdles: 5 to 6 foot lengths

const START = pose(16, [-20, -44, 40], [60, -22, 92], 44, -52);
const OFF = pose(6, [-22, -42, 40], [68, -16, 100], 42, -54); // the last touch of the ground
const AIR = pose(5, [70, -14, 102], [-24, -62, 18], -56, 40, 10);
const LAND = pose(5, [15, -7, 86], [4, -94, 6], -22, 14);
const REACH = pose(-4, [40, 20, 112], [-22, -62, 22], -40, 30);
const SIT = pose(15, [46, -32, 88], [-4, -88, 8], -22, 14);

const off = joints(OFF);
const air = joints(AIR);
const land = joints(LAND);
const reach = joints(REACH);
const sit = joints(SIT);

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]} hurdles={[18]}>
    <Athlete pose={AIR} />
  </Scene>
);

export default function WicketRuns() {
  return (
    <Drill
      name="Wicket runs"
      intro="Run fast over a row of low hurdles, with one foot in each gap. A wicket is a low hurdle. The gaps stop you from reaching, so each foot lands under your hip."
      hero={
        <Scene
          title="An athlete runs over a row of low hurdles: foot down, push, over the hurdle"
          view={[-20, 640]}
          hurdles={[0, 1, 2, 3].map((i) => 40 + i * GAP)}
        >
          <Athlete pose={LAND} x={110} opacity={0.4} />
          <Athlete pose={OFF} x={295} opacity={0.65} />
          <Athlete pose={AIR} x={490} />
        </Scene>
      }
      facts={{
        need: "6 to 8 low hurdles or cones",
        amount: "4 to 6 runs",
        rest: "Walk back, 60 to 90 s",
        speed: "Fast, but not your fastest",
      }}
      why="If the foot lands in front of you, it brakes you on each step. At speed you cannot think about your feet. The hurdles do it for you: they show each foot where to land."
      when="After the warm-up and the easy drills, while your legs are fresh. This is fast work. Do it on 1 or 2 days a week, with an easy day after it."
      know="Run at about 80 to 90% of your best speed. The gaps are for your steps, not the other way around. If you jump or reach to hit the gaps, the gaps are wrong."
      setup={{
        list: [
          "Put 6 to 8 hurdles in a straight line. Use low ones, 15 cm high or less.",
          "Keep 5 to 10 m free in front of them, to get speed.",
          "Keep 15 m free behind them, to slow down.",
          "No hurdles? Put flat cones in a line and run next to them.",
        ],
        caption: "Gap to start with",
        table: [
          ["Children, up to 150 cm tall", "110 to 130 cm"],
          ["Most athletes", "140 to 160 cm"],
          ["Tall or fast athletes", "160 to 180 cm"],
        ],
        note: "Start with a gap a little shorter than your normal step at this speed. The app shows your stride length for each sprint. When you run faster, make the gaps longer: 5 cm at a time.",
        picture: (
          <FromAbove
            title="From above: hurdles in a line, 5 to 6 foot lengths apart, with one foot in each gap, left then right"
            width={370}
            hurdles={[35, 35 + GAP, 35 + 2 * GAP]}
            feet={[35 + GAP / 2, 35 + 1.5 * GAP]}
            gap={[35, 35 + GAP, "5 to 6 foot lengths"]}
            go="Run this way"
          />
        ),
      }}
      steps={[
        {
          name: "Run in",
          text: "Start 5 to 10 m before the first hurdle. Get faster with each step. Come up to a tall body before you get to the hurdle. Look ahead, not down.",
          picture: (
            <Scene title="The athlete runs to the first hurdle" view={[-95, 220]} hurdles={[90]}>
              <Athlete pose={START} />
              <Mark arrow d="M42,-150 L92,-150" />
              <Words x={42} y={-158}>
                Get faster
              </Words>
            </Scene>
          ),
        },
        {
          name: "Foot down under your hip",
          text: "Put the foot down in the middle of the gap, right below your hip. Land on the front part of the foot with a stiff ankle. This is the most important step.",
          picture: (
            <Scene title="The foot lands below the hip, between two hurdles" view={[-110, 220]} hurdles={[-70, 80]}>
              <Athlete pose={LAND} />
              <Mark d={`M0,${land.hip.y + 4} L0,4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={26} y={-38}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
        {
          name: "Push the ground back",
          text: "Push the foot down and back, then take it off the ground fast. Think that the ground is hot. The hips stay high and the other knee drives forward.",
          picture: (
            <Scene title="The athlete pushes the ground back and drives the knee" view={[-110, 220]} hurdles={[48]}>
              <Athlete pose={OFF} />
              <Mark arrow d={`M${off.near.ankle.x - 12},-18 l-34,12`} />
              <Words x={off.near.ankle.x - 20} y={-30} anchor="end">
                Push
              </Words>
            </Scene>
          ),
        },
        {
          name: "Knee up, over the hurdle",
          text: "Take the knee up and the foot over the hurdle, with the toes up. Do not jump. The hurdle is low, so a normal running step is high enough.",
          picture: (
            <Scene title="The athlete goes over the hurdle with the knee and toes up" view={[-90, 220]} hurdles={[18]}>
              <Athlete pose={AIR} />
              <circle
                cx={air.near.ankle.x + 6}
                cy={air.near.ankle.y + 2}
                r={17}
                fill="none"
                stroke={MARK}
                strokeWidth={2}
              />
              <Words x={air.near.ankle.x + 28} y={air.near.ankle.y + 6}>
                Toes up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Same rhythm, then run out",
          text: "Keep the same quick rhythm to the last hurdle: one step in each gap. Then run on for 10 m with the same steps. Slow down little by little.",
          picture: (
            <Scene title="The athlete runs on after the last hurdle" view={[-110, 220]} hurdles={[-80]}>
              <Athlete pose={swap(AIR)} />
              <Mark arrow d="M42,-150 L92,-150" />
              <Words x={42} y={-158}>
                Run on
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Run tall. Strike down. Hot ground."
      compare={[
        {
          wrong: {
            text: "The foot reaches for the next gap and lands in front.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" view={[-75, 170]} hurdles={[-40]}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 4} L0,6`} />
                <Mark color={BAD} arrow d={`M2,12 L${reach.near.ankle.x - 8},12`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot lands below the hip, on its front part.",
            picture: (
              <Scene title="Right: the foot lands below the hip" view={[-75, 170]} hurdles={[-64]}>
                <Athlete pose={LAND} />
                <Mark d={`M0,${land.hip.y + 4} L0,6`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The hips are low, as if you sit on a chair.",
            picture: (
              <Scene title="Wrong: the hips are low and the knee is bent" view={[-75, 170]} hurdles={[-60]}>
                <Mark color={BAD} d={`M-72,${sit.hip.y} H92`} />
                <Athlete pose={SIT} />
              </Scene>
            ),
          },
          right: {
            text: "The hips are high and the body is tall.",
            picture: (
              <Scene title="Right: the hips are high" view={[-75, 170]} hurdles={[-64]}>
                <Mark d={`M-72,${land.hip.y} H92`} />
                <Athlete pose={LAND} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You jump from gap to gap", "The gaps are too long. Make each gap 10 cm shorter."],
        ["You hit the hurdles", "Run slower, or use flat cones. Then look at the gaps again."],
        ["You look down at the hurdles", "Pick a point 20 m ahead. Trust the gaps."],
        ["You slow down in the hurdles", "Run in at a speed that you can keep to the end."],
        ["The steps feel squeezed", "Make each gap 5 cm longer."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does each foot land below the hip?",
              "Do the hips stay at the same height?",
              "Is the time on the ground short?",
            ],
          ],
          [
            "From the front",
            [
              "Does the athlete run in a straight line?",
              "Do the arms stay beside the body?",
              "Do the knees and feet point straight ahead?",
            ],
          ],
        ],
        note: "First look at the gaps, then at the athlete. Wrong gaps make a good runner look bad. Change the gaps before you give a tip.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "drives the knee forward."],
          ["Front of the shin", "pulls the toes up."],
          ["Bottom and back of the thigh", "strike the foot down and push you."],
          ["Calf", "keeps the ankle stiff, like a spring."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles pose={swap(OFF)} hurdles={[48]} />,
      }}
      levels={{
        list: [
          ["Mini-hurdle walk-through", "Walk over the hurdles."],
          ["Wicket jog-through", "Easy jog, the same foot landing."],
          ["Wicket runs", "This page."],
          ["More speed", "Longer run-in, gaps 5 to 10 cm longer."],
          ["Gaps that grow", "Each gap is 5 cm longer than the last."],
          ["Run out", "After the hurdles, sprint 20 m more."],
        ],
        here: 2,
        note: "Go up one level when you can do 4 runs, do not touch a hurdle, and do not reach.",
      }}
      stop="Stop if you feel pain. If you feel a pull or a sting at the back of the thigh, stop at once and do not run again that day. Use hurdles that fall over easily, on ground that is not wet. Stop when you get tired and start to hit the hurdles."
    />
  );
}
