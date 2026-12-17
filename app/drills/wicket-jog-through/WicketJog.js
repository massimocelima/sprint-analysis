"use client";

import Drill from "../Drill";
import { Athlete, BAD, FromAbove, joints, Mark, MARK, Muscles, pose, Scene, swap, Words } from "../Picture";

const GAP = 110; // cm between hurdles: about 4 foot lengths

const JOG = pose(4, [38, -24, 84], [-12, -40, 46], -36, 26);
const LIFT = pose(3, [64, -12, 100], [-8, -20, 66], -42, 32);
const OVER = pose(3, [54, -10, 100], [-18, -48, 34], -38, 28, 6);
const LAND = pose(3, [13, -7, 88], [-6, -74, 18], -18, 12);
const REACH = pose(-6, [36, 20, 114], [-18, -46, 42], -34, 26);
const SHUFFLE = pose(8, [26, -26, 68], [-12, -28, 62], -20, 12);

const lift = joints(LIFT);
const over = joints(OVER);
const land = joints(LAND);
const reach = joints(REACH);
const shuffle = joints(SHUFFLE);

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]} hurdles={[-90, 20]}>
    <Athlete pose={OVER} />
  </Scene>
);

export default function WicketJog() {
  return (
    <Drill
      name="Wicket jog-through"
      intro="Jog slowly over a row of low hurdles, with one foot in each gap. A wicket is a low hurdle. It is the step between the walk-through and the fast wicket runs."
      hero={
        <Scene
          title="An athlete jogs over a row of low hurdles, with one foot in each gap"
          view={[0, 640]}
          hurdles={[0, 1, 2, 3, 4, 5].map((i) => 40 + i * GAP)}
        >
          <Athlete pose={LAND} x={90} opacity={0.35} />
          <Athlete pose={LIFT} x={212} opacity={0.5} />
          <Athlete pose={OVER} x={362} opacity={0.7} />
          <Athlete pose={swap(LAND)} x={530} />
        </Scene>
      }
      facts={{
        need: "6 to 8 low hurdles or cones",
        amount: "4 times through",
        rest: "Walk back, 45 to 60 s",
        speed: "Easy jog: you can talk",
      }}
      why="When you walk, you have time to think about each foot. When you run fast, you have none. The jog is in the middle. You learn to put the foot under your hip with some speed."
      when="On easy days, or after the warm-up and before faster runs. It is light work, so 2 or 3 days a week is fine."
      know="Slow is correct here. If you go faster, the gaps become too short and you start to dance. When you want speed, do wicket runs with longer gaps."
      setup={{
        list: [
          "Put 6 to 8 hurdles in a straight line on flat ground.",
          "Use low hurdles, 15 cm high or less.",
          "Keep 3 to 5 m free in front of them, to start your jog.",
          "No hurdles? Put flat cones in a line and jog next to them.",
        ],
        caption: "Gap to start with",
        table: [
          ["Children, up to 150 cm tall", "80 to 90 cm"],
          ["Most athletes", "100 to 120 cm"],
          ["Tall athletes, over 185 cm", "120 to 130 cm"],
        ],
        note: "Make the gap smaller if you must reach. Make it bigger if your steps feel squeezed.",
        picture: (
          <FromAbove
            title="From above: hurdles in a line, 4 foot lengths apart, with one foot in each gap, left then right"
            width={380}
            hurdles={[0, 1, 2, 3].map((i) => 25 + i * GAP)}
            feet={[0, 1, 2].map((i) => 25 + (i + 0.5) * GAP)}
            gap={[25, 25 + GAP, "4 foot lengths"]}
            go="Jog this way"
          />
        ),
      }}
      steps={[
        {
          name: "Start to jog",
          text: "Start 3 to 5 m before the first hurdle. Jog with easy, short steps. Keep your hips high and your shoulders loose. Look about 10 m ahead.",
          picture: (
            <Scene title="The athlete jogs to the first hurdle" view={[-95, 220]} hurdles={[88]}>
              <Athlete pose={JOG} />
              <Mark arrow d="M38,-150 L88,-150" />
              <Words x={38} y={-158}>
                Easy
              </Words>
            </Scene>
          ),
        },
        {
          name: "Lift the knee",
          text: "Lift the knee in front of you, a little lower than your hip. Pull the toes up. The foot must go over the hurdle, not around it.",
          picture: (
            <Scene title="The knee comes up in front and the toes point up" view={[-90, 220]} hurdles={[-52, 58]}>
              <Athlete pose={LIFT} />
              <Mark arrow d={`M${lift.near.knee.x + 16},${lift.near.knee.y + 26} q10,-14 4,-34`} />
              <Words x={lift.near.knee.x + 30} y={lift.near.knee.y + 6}>
                Knee up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Float over",
          text: "Both feet leave the ground for a very short time. Stay low: this is a jog, not a jump. Keep the arms bent and let them swing from hip to chest.",
          picture: (
            <Scene
              title="The athlete goes over the hurdle with both feet off the ground"
              view={[-90, 220]}
              hurdles={[20]}
            >
              <Athlete pose={OVER} />
              <Mark d={`M-48,${over.head.y - 18} H122`} />
              <Words x={34} y={over.head.y - 1}>
                Head stays level
              </Words>
            </Scene>
          ),
        },
        {
          name: "Foot down under your hip",
          text: "Put the foot down in the middle of the gap, right below your hip. Land softly on the front part of the foot. This is the most important step.",
          picture: (
            <Scene title="The foot lands below the hip, between two hurdles" view={[-110, 220]} hurdles={[-50, 60]}>
              <Athlete pose={LAND} />
              <Mark d={`M0,${land.hip.y + 4} L0,4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={24} y={-40}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
        {
          name: "Keep the rhythm",
          text: "Take one step in each gap: left, right, left, right. Each step takes the same time. After the last hurdle, jog 5 m more with the same steps.",
          picture: (
            <Scene title="The next foot lands in the next gap" view={[-110, 220]} hurdles={[-50, 60]}>
              <Athlete pose={swap(LAND)} />
              <Mark arrow d="M32,-150 L82,-150" />
              <Words x={32} y={-158}>
                Next gap
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Short steps. Under me. Nice and easy."
      compare={[
        {
          wrong: {
            text: "The foot reaches out and the heel lands first.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" view={[-75, 170]} hurdles={[-30]}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 4} L0,6`} />
                <Mark color={BAD} arrow d={`M2,12 L${reach.near.ankle.x - 8},12`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot lands below the hip, on its front part.",
            picture: (
              <Scene title="Right: the foot lands below the hip" view={[-75, 170]} hurdles={[-50, 60]}>
                <Athlete pose={LAND} />
                <Mark d={`M0,${land.hip.y + 4} L0,6`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The feet stay low, so the toes hit the hurdle.",
            picture: (
              <Scene title="Wrong: the foot is too low and hits the hurdle" view={[-75, 170]} hurdles={[26]}>
                <Athlete pose={SHUFFLE} />
                <circle
                  cx={shuffle.near.ankle.x + 12}
                  cy={shuffle.near.ankle.y + 6}
                  r={18}
                  fill="none"
                  stroke={BAD}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
          right: {
            text: "The knee lifts the foot over, with the toes up.",
            picture: (
              <Scene title="Right: the foot goes well over the hurdle" view={[-75, 170]} hurdles={[24]}>
                <Athlete pose={OVER} />
                <circle
                  cx={over.near.ankle.x + 6}
                  cy={over.near.ankle.y + 3}
                  r={18}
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
        ["You go faster and faster", "Breathe out and slow down. You must be able to talk."],
        ["You jump up and down", "Stay low. Keep your head at the same height."],
        ["You take two steps in one gap", "The gap is too long, or you jog too slowly. Make it 10 cm shorter."],
        ["You land hard and loud", "Put the foot down, do not stamp. Try to make no noise."],
        ["The shoulders go up to the ears", "Shake your arms, then start again with loose hands."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does each foot land below the hip?",
              "Does the head stay at the same height?",
              "Does the foot go over the hurdle with the toes up?",
            ],
          ],
          [
            "From the front",
            [
              "Do the hips stay level?",
              "Do the knees and feet point straight ahead?",
              "Do the left and right steps look the same?",
            ],
          ],
        ],
        note: "Close your eyes and listen. Good steps sound even and soft. If one step is louder, look at that leg first.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "lifts the knee."],
          ["Front of the shin", "pulls the toes up."],
          ["Bottom and back of the thigh", "put the foot down under you."],
          ["Calf", "takes the landing and pushes you on."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles pose={LIFT} hurdles={[-52, 58]} />,
      }}
      levels={{
        list: [
          ["Sticks on the ground", "Jog over flat sticks or lines."],
          ["Mini-hurdle walk-through", "Walk over the hurdles."],
          ["Jog-through", "This page."],
          ["A-skip over hurdles", "Do an A-skip over the hurdles."],
          ["Faster jog", "Gaps 10 cm longer, a little more speed."],
          ["Wicket runs", "Run fast, with longer gaps."],
        ],
        here: 2,
        note: "Go up one level when you can jog through 4 times, do not touch a hurdle, and each foot lands below the hip.",
      }}
      stop="Stop if you feel pain. If you hit two hurdles in a row, rest first. Then start again with flat cones. Use hurdles that fall over easily, on ground that is not wet."
    />
  );
}
