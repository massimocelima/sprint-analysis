"use client";

import Drill from "../Drill";
import { Athlete, BAD, FromAbove, joints, Mark, MARK, Muscles, pose, Scene, swap, Words } from "../Picture";

const STAND = pose(4, [1, -1, 90], [4, -8, 88], -20, 10);
const UP = pose(6, [84, -4, 104], [-9, -16, 70], -46, 38); // knee high, the other foot pushes
const AIR = pose(6, [84, -6, 104], [-12, -34, 48], -48, 40, 5);
const DOWN = pose(6, [13, -6, 87], [24, -76, 24], -2, 0);
const LEAN_BACK = pose(-14, [84, -2, 96], [10, -10, 90], -44, 30);
const HEELS = pose(12, [4, -108, -14], [8, -12, 86], -30, 26);

const up = joints(UP);
const down = joints(DOWN);
const leanBack = joints(LEAN_BACK);
const heels = joints(HEELS);
const VIEW = { view: [-85, 220] };
const PAIR = { view: [-75, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]}>
    <Athlete pose={AIR} />
  </Scene>
);

export default function ARun() {
  return (
    <Drill
      name="A-run"
      intro="Run forward slowly with high knees and very quick feet. It is the A-skip without the hop, so it is nearer to a real sprint."
      hero={
        <Scene title="An athlete runs with high knees: one knee up, foot down, the other knee up" view={[-45, 640]}>
          <Athlete pose={STAND} opacity={0.35} />
          <Athlete pose={AIR} x={130} opacity={0.5} />
          <Athlete pose={DOWN} x={260} opacity={0.65} />
          <Athlete pose={swap(AIR)} x={385} opacity={0.8} />
          <Athlete pose={AIR} x={515} />
        </Scene>
      }
      facts={{
        need: "15 to 20 m of flat ground",
        amount: "3 times 15 m",
        rest: "Walk back, 60 to 90 s",
        speed: "Quick feet, slow travel",
      }}
      why="In a sprint each foot must hit the ground fast and leave it fast. In the A-run you train this with high knees and a short time on the ground, but with less force."
      when="At the end of the warm-up, after the A-skip and before the sprints. You can do it on each sprint day."
      know="The feet are fast, but you go forward slowly. Each step is only about one foot length. If you want to go faster, do not make the steps longer. Make them quicker."
      setup={{
        list: [
          "Find 15 to 20 m of flat ground that is not wet.",
          "Learn the A-march and the A-skip first.",
          "Leave 10 m of free space at the end, so you can slow down.",
          "You do not need hurdles or cones.",
        ],
        caption: "How far each time",
        table: [
          ["You learn it", "5 to 10 m"],
          ["Most athletes", "15 m"],
          ["You run well", "20 m"],
        ],
        note: "Stop when the knees drop or the feet get slow. Short and quick is better than long and tired.",
        picture: (
          <FromAbove
            title="From above: short steps, left and right, about one foot length apart"
            feet={[40, 90, 140, 190, 240, 290]}
            gap={[90, 140, "About one foot length"]}
            go="Run this way"
          />
        ),
      }}
      steps={[
        {
          name: "Stand tall",
          text: "Keep your hips high and lean forward a very little. Stand on the front part of your feet. Bend your elbows 90°.",
          picture: (
            <Scene title="The athlete stands tall on the front of the feet" view={[-100, 220]}>
              <Mark d={`M-24,${joints(STAND).head.y - 8} V-4`} />
              <Words x={-31} y={joints(STAND).hip.y - 14} anchor="end">
                Tall
              </Words>
              <Athlete pose={STAND} />
            </Scene>
          ),
        },
        {
          name: "Knee up, toes up",
          text: "Lift one knee nearly to the height of your hip. Pull the toes up to your shin. The foot stays below the knee.",
          picture: (
            <Scene title="One knee is nearly as high as the hip and the toes point up" {...VIEW}>
              <Mark d={`M-22,${up.hip.y} H92`} />
              <Words x={60} y={up.hip.y - 7}>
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
          name: "Hit the ground under you",
          text: "Push the foot down fast, to the ground below your hip. Land on the front part of the foot with a stiff ankle. This is the most important step.",
          picture: (
            <Scene title="The foot lands below the hip" {...VIEW}>
              <Athlete pose={DOWN} />
              <Mark d={`M0,${down.hip.y + 4} V4`} />
              <circle cx={down.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Mark arrow d={`M50,${down.hip.y + 12} q9,26 -10,50`} />
              <Words x={58} y={-50}>
                Fast down
              </Words>
            </Scene>
          ),
        },
        {
          name: "Change legs at once",
          text: "When one foot lands, the other knee comes up. There is no hop between them. For a very short moment both feet are in the air.",
          picture: (
            <Scene title="The other knee comes up and both feet are in the air for a moment" {...VIEW}>
              <Athlete pose={swap(AIR)} />
              <Mark arrow d="M62,-150 H112" />
              <Words x={62} y={-158}>
                Next leg
              </Words>
            </Scene>
          ),
        },
        {
          name: "Let the arms set the speed",
          text: "Swing the arms quickly from hip to chin. The legs follow the arms. Keep the same quick rhythm for 15 m, then slow down.",
          picture: (
            <Scene title="The arms swing quickly from hip to chin" {...VIEW}>
              <Athlete pose={AIR} />
              <Mark arrow d={`M-38,${up.shoulder.y - 6} q-20,16 -20,38`} />
              <Words x={-52} y={up.shoulder.y + 48} anchor="middle">
                Quick arms
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Tall. Knees up. Quick, quick, quick."
      compare={[
        {
          wrong: {
            text: "The body leans back when the knee goes up.",
            picture: (
              <Scene title="Wrong: the body leans back" {...PAIR}>
                <Athlete pose={LEAN_BACK} />
                <Mark color={BAD} d={`M-17,${leanBack.hip.y} L${leanBack.head.x - 17},${leanBack.head.y}`} />
              </Scene>
            ),
          },
          right: {
            text: "The body is tall and leans forward a very little.",
            picture: (
              <Scene title="Right: the body is tall" {...PAIR}>
                <Athlete pose={UP} />
                <Mark d={`M-17,${up.hip.y} L${up.head.x - 17},${up.head.y}`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The knees stay low and the heels kick up behind.",
            picture: (
              <Scene title="Wrong: the knee is low and the heel kicks up behind" {...PAIR}>
                <Athlete pose={HEELS} />
                <circle
                  cx={heels.near.ankle.x}
                  cy={heels.near.ankle.y}
                  r={19}
                  fill="none"
                  stroke={BAD}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
          right: {
            text: "The knee goes up in front, with the foot below it.",
            picture: (
              <Scene title="Right: the knee is high and the foot is below it" {...PAIR}>
                <Athlete pose={swap(AIR)} />
                <Mark d={`M${up.near.knee.x + 14},${up.near.knee.y - 12} V-30`} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The knees drop after a few metres", "Do only 10 m. Quality first, then distance."],
        ["You go forward too fast", "Make each step one foot length. Count more steps, not more metres."],
        ["The feet are loud and flat", "Land on the front part of the foot and keep the ankle stiff."],
        ["The hips sink", "Think that a string pulls your head up."],
        ["The arms are slow or cross the body", "Move the elbows straight back. Quick arms make quick legs."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does each foot land below the hip?",
              "Does the knee come up nearly to the hip?",
              "Does the body stay tall and not lean back?",
            ],
          ],
          [
            "From the front",
            [
              "Do the knees go straight up, not out to the side?",
              "Do the arms stay on their own side?",
              "Is the rhythm the same on the left and the right?",
            ],
          ],
        ],
        note: "Listen to the feet. The taps must be short, quick and even. When the taps get slow, the set is finished.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "lifts the knee fast."],
          ["Front of the shin", "pulls the toes up."],
          ["Bottom and back of the thigh", "push the foot down."],
          ["Calf", "keeps the ankle stiff."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles pose={UP} />,
      }}
      levels={{
        list: [
          ["A-march", "The same movement, but you walk."],
          ["A-skip", "Add a small hop to each step."],
          ["A-run in one place", "Quick high knees for 5 s."],
          ["A-run", "This page."],
          ["A-run to sprint", "A-run 10 m, then sprint 20 m."],
          ["Wicket runs", "High knees and quick feet at speed."],
        ],
        here: 3,
        note: "Go up one level when you can do 3 times 15 m with high knees, quick feet and a tall body.",
      }}
      stop="Stop if you feel pain. The quick steps put a load on the calf, the shin and the front of the hip. If one of them hurts, do the A-march, with no jump. If the pain stays, stop and see a physio."
    />
  );
}
