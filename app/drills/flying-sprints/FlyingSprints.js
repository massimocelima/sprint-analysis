"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, Words } from "../Picture";

// The athlete speeds up to the right, comes up tall, and runs at full speed between two cones.
const LEAN = pose(24, [66, -8, 98], [-30, -58, 36], -50, 40);
const RISE = pose(13, [68, -14, 100], [-26, -50, 38], -52, 42);
const FAST = pose(4, [70, -14, 102], [-24, -62, 18], -56, 40, 10); // in the air
const LAND = pose(4, [15, -7, 86], [4, -94, 6], -22, 14);
const EASY = pose(0, [36, -12, 98], [-16, -66, 40], -28, 24);
const BENT = pose(24, [66, -14, 102], [-26, -64, 18], -56, 40, 8); // wrong: still leaning at full speed
const REACH = pose(-4, [40, 20, 112], [-22, -62, 22], -40, 30); // wrong: the foot lands far in front

const land = joints(LAND);
const bent = joints(BENT);
const reach = joints(REACH);
const VIEW = { view: [-110, 220] };
const PAIR = { view: [-85, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]}>
    <Athlete pose={FAST} />
  </Scene>
);

export default function FlyingSprints() {
  return (
    <Drill
      name="Flying sprints"
      intro="Speed up for 20 m, then run as fast as you can between two cones. You are already fast at the first cone, so you train only your top speed."
      hero={
        <Scene
          title="An athlete speeds up, comes up tall, and runs at full speed past a line"
          view={[-70, 640]}
          top={210}
          lines={[325]}
        >
          <Athlete pose={LEAN} opacity={0.4} />
          <Athlete pose={RISE} x={170} opacity={0.65} />
          <Athlete pose={FAST} x={440} />
        </Scene>
      }
      facts={{
        need: "2 cones and 60 m of track or flat grass",
        amount: "3 to 5 runs",
        rest: "3 to 5 min",
        speed: "As fast as you can, and relaxed",
      }}
      why="To get faster, you must run at your top speed. A run from a stand uses most of its metres to speed up. Here the slow part is over before the fast part starts."
      when="After a long warm-up, while you are fresh. 1 day a week, or 2 with at least 2 days between them. Do it before all other hard work."
      know="This is the hardest sprint work there is. The long rest is a part of the drill. Stop the session when you get slower: more tired runs do not make you faster."
      setup={{
        list: [
          "Put cone A 20 m after the start, and cone B 10 m after cone A.",
          "Keep 20 to 30 m free after cone B, to slow down.",
          "Speed up to cone A. Run at full speed to cone B.",
        ],
        caption: "How far",
        table: [
          ["You learn it", "20 m in, 10 m at 90%"],
          ["Most athletes", "20 m in, 10 m fast"],
          ["Strong athletes", "30 m in, 20 m fast"],
        ],
        note: "These are the same cones as in the Top speed test. So you can film one run and see your time.",
        picture: (
          <Scene
            title="Speed up to cone A, then run at full speed to cone B"
            view={[-70, 520]}
            top={210}
            lines={[130, 390]}
          >
            <Athlete pose={LEAN} opacity={0.6} />
            <Athlete pose={FAST} x={255} />
            <Words x={-60} y={-192}>
              20 m: speed up
            </Words>
            <Words x={255} y={-192} anchor="middle">
              10 m: full speed
            </Words>
            <Words x={130} y={-30} anchor="middle">
              Cone A
            </Words>
            <Words x={390} y={-30} anchor="middle">
              Cone B
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Speed up smoothly",
          text: "Start from a stand. Get faster with each step. Do not use all your power in the first steps.",
          picture: (
            <Scene title="The athlete leans forward and speeds up" {...VIEW}>
              <Athlete pose={LEAN} />
              <Mark arrow d="M40,-182 H92" />
              <Words x={66} y={-190} anchor="middle">
                Get faster
              </Words>
            </Scene>
          ),
        },
        {
          name: "Come up tall",
          text: "Let your body rise little by little. At cone A you run tall, with the hips high.",
          picture: (
            <Scene title="The body rises as the athlete gets to the first cone" {...VIEW} lines={[85]}>
              <Athlete pose={RISE} />
              <Words x={85} y={-30} anchor="middle">
                Cone A
              </Words>
            </Scene>
          ),
        },
        {
          name: "Foot down under your hip",
          text: "Run as fast as you can. Put each foot down under your hip, with a stiff ankle, and take it off the ground fast.",
          picture: (
            <Scene title="The foot lands below the hip" {...VIEW}>
              <Athlete pose={LAND} />
              <Mark d={`M0,${land.hip.y + 4} L0,4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={30} y={-34}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
        {
          name: "Fast, but loose",
          text: "Keep the face, the neck and the hands loose. Do not try harder with the shoulders. Run past cone B, not to it.",
          picture: (
            <Scene title="The athlete runs tall at full speed" {...VIEW}>
              <Athlete pose={FAST} />
              <Words x={104} y={-186} anchor="end">
                Stay loose
              </Words>
            </Scene>
          ),
        },
        {
          name: "Slow down little by little",
          text: "After cone B, use 20 to 30 m to slow down. Do not stop hard. Then walk back and rest.",
          picture: (
            <Scene title="The athlete slows down after the second cone" {...VIEW} lines={[-85]}>
              <Athlete pose={EASY} />
              <Words x={-85} y={-30} anchor="middle">
                Cone B
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Tall. Loose. Fly."
      compare={[
        {
          wrong: {
            text: "You still lean forward at full speed. Then the knees cannot come up.",
            picture: (
              <Scene title="Wrong: the body still leans at full speed" {...PAIR}>
                <Athlete pose={BENT} />
                <Mark color={BAD} d={`M${bent.hip.x},${bent.hip.y} L${bent.shoulder.x},${bent.shoulder.y}`} />
              </Scene>
            ),
          },
          right: {
            text: "You run tall, and the knee comes up in front.",
            picture: (
              <Scene title="Right: a tall body at full speed" {...PAIR}>
                <Athlete pose={FAST} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "You reach for longer steps. The foot lands in front of you and brakes.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" {...PAIR}>
                <Athlete pose={REACH} />
                <circle cx={reach.near.ankle.x + 6} cy={-6} r={16} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "The foot lands under your hip. The push makes the step long.",
            picture: (
              <Scene title="Right: the foot lands below the hip" {...PAIR}>
                <Athlete pose={LAND} />
                <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You are tired at cone A", "Speed up more smoothly, or make the run-in 5 m shorter."],
        ["You still get faster after cone B", "Make the run-in longer: 25 or 30 m."],
        ["The shoulders go up", "Drop them, and open the hands."],
        ["Each run is slower", "Rest longer. If it does not help, stop for today."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Is the body tall at cone A?",
              "Does the foot land under the hip?",
              "Does the knee come up in front?",
              "Is the speed the same from cone A to cone B?",
            ],
          ],
          ["From the front", ["Are the shoulders low and the face loose?", "Do the arms stay out of the middle of the body?"]],
        ],
        note: "Time each run from cone A to cone B. Stop when a run is clearly slower than the best one of the day.",
      }}
      muscles={{
        list: [
          ["Back of the thigh", "pulls the foot down and back. It works very hard here."],
          ["Bottom", "pushes you forward."],
          ["Front of the hip", "brings the knee up fast."],
          ["Calf", "is the spring at each step."],
        ],
        picture: <Muscles names={["Back of the thigh", "Bottom", "Front of the hip", "Calf"]} />,
      }}
      levels={{
        list: [
          ["A-run", "High knees and quick feet, at low speed."],
          ["Wicket runs", "Fast runs, where low hurdles show your feet where to land."],
          ["Flying sprints", "This page."],
          ["Longer flying sprints", "30 m in, then 20 m at full speed."],
        ],
        here: 2,
        note: "Go up one level when you run tall and loose at full speed, in all runs.",
      }}
      stop="Stop at once if you feel a pull or a sting at the back of your thigh. Do not do this drill with a sore hamstring or when you are tired. If the pain stays, see a physio."
    />
  );
}
