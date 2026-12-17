"use client";

import Drill from "../Drill";
import { Athlete, BAD, FromAbove, joints, Mark, MARK, Muscles, pose, Scene, Words } from "../Picture";

// The line is at x = 28, right in front of the toes of an athlete at x = 0.
const LINE = 28;
const FRONT = 46; // where the athlete is with both feet over the line
const READY = pose(6, [7, -12, 88], [2, -16, 84], -20, 14);
const OVER = pose(6, [50, -10, 94], [-2, -8, 86], -34, 26); // the first foot goes over the line
const FOLLOW = pose(6, [13, -8, 88], [0, -46, 48], -14, 12); // the first foot is down, the other one leaves
const BACK = pose(6, [-2, -56, 44], [4, -10, 88], 16, -18); // the first foot goes back
const HIGH = pose(-4, [86, 0, 100], [2, -6, 88], -44, 36);
const BENT = pose(34, [44, -14, 92], [-6, -12, 84], -14, 8);

const over = joints(OVER);
const follow = joints(FOLLOW, FRONT - 8);
const back = joints(BACK, FRONT);
const high = joints(HIGH);
const bent = joints(BENT);
const trunk = ({ hip, head }) => `M${hip.x - 17},${hip.y - 4} L${head.x - 18},${head.y}`;

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]} lines={[LINE]}>
    <Athlete pose={OVER} />
  </Scene>
);

export default function QuickSteps() {
  return (
    <Drill
      name="Quick-step line drill"
      intro="Step over one line and back again, as fast as you can. You stay in the same place. It teaches your feet to leave the ground fast and to take more steps each second."
      hero={
        <Scene
          title="Four moments at one line: ready behind it, first foot over, second foot over, first foot back"
          view={[-70, 640]}
          lines={[0, 150, 300, 450].map((x) => x + LINE)}
        >
          <Athlete pose={READY} opacity={0.4} />
          <Athlete pose={OVER} x={150} opacity={0.6} />
          <Athlete pose={FOLLOW} x={300 + FRONT - 8} opacity={0.8} />
          <Athlete pose={BACK} x={450 + FRONT} />
        </Scene>
      }
      facts={{
        need: "One line: chalk, tape or paint",
        amount: "4 to 6 times 10 s",
        rest: "Stand or walk, 45 to 60 s",
        speed: "As fast as you can",
      }}
      why="Speed is step length times steps each second. This drill works on the second part. You do not go forward, so you can think only about quick feet."
      when="After the warm-up and before the sprints, while you are fresh. Tired feet are slow feet. 2 or 3 days a week is fine."
      know="Quick feet alone do not make you fast. In a sprint you must also push hard. So do 2 or 3 short sprints after it, and keep the quick feet."
      setup={{
        list: [
          "Use one line on flat ground: chalk, tape or a line on the track.",
          "Tape must lie flat, so that your foot cannot catch it.",
          "Stand behind the line, with your feet as wide as your hips.",
          "Use a watch, or ask a partner to count 10 seconds.",
        ],
        caption: "How long each time",
        table: [
          ["You learn the drill", "5 s"],
          ["Most athletes", "10 s"],
          ["You do it well", "10 to 15 s"],
        ],
        note: "Stop when your feet get slow. More time with slow feet does not help.",
        picture: (
          <FromAbove
            title="From above: left foot over the line, right foot over, left foot back, right foot back"
            width={300}
            lines={[150]}
            feet={[
              [180, "1 Left"],
              [181, "2 Right"],
              [119, "3 Left"],
              [120, "4 Right"],
            ]}
            gap={[120, 180, "2 foot lengths"]}
            go="You look this way"
          />
        ),
      }}
      steps={[
        {
          name: "Get ready",
          text: "Stand close behind the line. Stand on the front part of your feet, with soft knees. Bend your arms 90°. Keep your body tall and look ahead, not at the line.",
          picture: (
            <Scene title="The athlete stands close behind one line" view={[-95, 220]} lines={[LINE]}>
              <Athlete pose={READY} />
              <Words x={44} y={-16}>
                One line
              </Words>
            </Scene>
          ),
        },
        {
          name: "First foot over",
          text: "Step over the line with the left foot. Lift the foot only a little, with the toes up. A low, short step is a quick step.",
          picture: (
            <Scene title="The first foot goes low over the line" view={[-95, 220]} lines={[LINE]}>
              <Athlete pose={OVER} />
              <Mark arrow d={`M${over.near.sole[1].x + 8},${over.near.sole[1].y - 14} q14,6 12,26`} />
              <Words x={over.near.sole[1].x + 26} y={over.near.sole[1].y}>
                1
              </Words>
            </Scene>
          ),
        },
        {
          name: "Second foot over",
          text: "Put the left foot down under your hip and take the right foot over at once. Now both feet are in front of the line. Land on the front part of each foot.",
          picture: (
            <Scene
              title="The first foot is down and the second foot follows over the line"
              view={[-70, 220]}
              lines={[LINE]}
            >
              <Athlete pose={FOLLOW} x={FRONT - 8} />
              <Mark arrow d={`M${follow.far.ankle.x - 16},-20 q18,-22 44,-12`} />
              <Words x={follow.far.ankle.x - 22} y={-18} anchor="end">
                2
              </Words>
            </Scene>
          ),
        },
        {
          name: "Back, back",
          text: "Step back over the line with the left foot, then with the right foot. Do not turn and do not look down. Keep your weight on the front part of your feet.",
          picture: (
            <Scene title="The first foot goes back over the line" view={[-70, 220]} lines={[LINE]}>
              <Athlete pose={BACK} x={FRONT} />
              <Mark arrow d={`M${back.near.ankle.x - 10},-30 q-18,4 -20,24`} />
              <Words x={back.near.ankle.x - 36} y={-18} anchor="end">
                3, 4
              </Words>
            </Scene>
          ),
        },
        {
          name: "Faster, for 10 seconds",
          text: "Find the rhythm slowly: over, over, back, back. Then go as fast as you can with clean steps. The arms move as fast as the feet. Next time, start with the right foot.",
          picture: (
            <Scene title="The athlete repeats the steps quickly at the same line" view={[-95, 220]} lines={[LINE]}>
              <Athlete pose={OVER} />
              <Mark arrow d="M42,-156 h44" />
              <Mark arrow d="M86,-142 h-44" />
              <Words x={42} y={-166}>
                Over and back
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Over, over. Back, back. Quick!"
      compare={[
        {
          wrong: {
            text: "The knee goes high, so each step takes too long.",
            picture: (
              <Scene title="Wrong: the knee and the foot go too high" view={[-75, 170]} lines={[LINE]}>
                <Athlete pose={HIGH} />
                <Mark color={BAD} d={`M${high.near.ankle.x + 6},${high.near.ankle.y + 14} V4`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot goes just over the line and down again.",
            picture: (
              <Scene title="Right: the foot stays low" view={[-75, 170]} lines={[LINE]}>
                <Athlete pose={OVER} />
                <circle
                  cx={over.near.ankle.x + 6}
                  cy={over.near.ankle.y + 3}
                  r={17}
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
            text: "You look at the line, so the body bends over.",
            picture: (
              <Scene title="Wrong: the body bends forward at the hips" view={[-75, 170]} lines={[LINE]}>
                <Athlete pose={BENT} />
                <Mark color={BAD} d={trunk(bent)} />
              </Scene>
            ),
          },
          right: {
            text: "You look ahead and the body stays tall.",
            picture: (
              <Scene title="Right: the body is tall" view={[-75, 170]} lines={[LINE]}>
                <Athlete pose={OVER} />
                <Mark d={trunk(over)} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You mix up the steps", "Go slowly and say it out loud: over, over, back, back."],
        ["The feet make a loud slap", "Make the ankle stiff before you land. Try for a short, light tap."],
        ["You step on the line", "Go a little slower. First clean steps, then speed."],
        ["You move away from the line", "Make the steps shorter. Each foot lands close to the line."],
        ["The body gets stiff", "Keep loose hands and a loose jaw. Breathe."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Do the feet stay low and close to the line?",
              "Is the time on the ground short?",
              "Does the body stay tall and in the same place?",
            ],
          ],
          [
            "From the front",
            [
              "Do the feet point straight ahead?",
              "Do the left and right steps look the same?",
              "Do the shoulders stay still and loose?",
            ],
          ],
        ],
        note: "Count how many times the left foot lands in front of the line in 10 seconds. Write it down. Do it again after 3 or 4 weeks. The number must go up.",
      }}
      muscles={{
        list: [
          ["Calf", "works like a spring and takes the foot off the ground."],
          ["Front of the shin", "pulls the toes up."],
          ["Front of the hip", "lifts the foot fast."],
          ["Bottom and back of the thigh", "put the foot down and take it back."],
          ["Belly and back", "keep the body still and tall."],
        ],
        picture: <Muscles pose={OVER} lines={[LINE]} />,
      }}
      levels={{
        list: [
          ["Walk it", "Over, over, back, back, with no hurry."],
          ["Easy rhythm", "The same steps at half speed, 10 s."],
          ["Quick steps", "This page."],
          ["Side to side", "Stand beside the line and step over it sideways."],
          ["Two-foot hops", "Small, quick hops over the line and back."],
          ["Line to sprint", "5 s of quick steps, then sprint 10 m."],
        ],
        here: 2,
        note: "Go up one level when you can do 10 s, 4 times, do not touch the line, and your feet stay quick to the end.",
      }}
      stop="Stop if you feel pain. Quick steps put a load on the calf, the shin and the tendon above the heel (the strong cord at the back of the ankle). If one of them hurts, stop for the day. Use ground that is not wet."
    />
  );
}
