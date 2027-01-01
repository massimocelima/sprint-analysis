"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, Words } from "../Picture";

// Seen from the front, the athlete shuffles to the right of the picture. Then the body turns, and it sprints the same way.
const front = (lean, near, far, up) => ({
  lean,
  up,
  facing: 1,
  near: { leg: near, arm: [30, -128] },
  far: { leg: far, arm: [-30, 128] },
});
const READY = front(0, [34, -8, 90], [-34, 8, 90]);
const WIDE = front(2, [46, 6, 90], [-42, -12, 84]);
const NARROW = front(2, [24, -18, 90], [-24, 18, 90], 2);
const CROSSED = front(0, [-16, -24, 90], [14, 20, 90]); // wrong: the feet cross
const HIGH = front(0, [8, 2, 90], [-8, -2, 90]); // wrong: tall
const TURN = pose(34, [72, 2, 98], [-34, -52, 38], -46, 42);
const GO = pose(24, [66, -8, 98], [-30, -58, 36], -50, 40);

const ready = joints(READY);
const crossed = joints(CROSSED);
const turn = joints(TURN);
const VIEW = { view: [-110, 220] };
const PAIR = { view: [-85, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]}>
    <Athlete pose={WIDE} />
  </Scene>
);

export default function SideShuffle() {
  return (
    <Drill
      name="Side shuffle and go"
      intro="Shuffle 5 m to the side, low and quick. Then turn your hips and sprint 10 m the same way. It trains the first steps after you change direction."
      hero={
        <Scene
          title="An athlete shuffles to the side, turns the hips and sprints away"
          view={[-90, 640]}
          top={210}
          lines={[245]}
        >
          <Athlete pose={READY} opacity={0.4} />
          <Athlete pose={WIDE} x={145} opacity={0.55} />
          <Athlete pose={TURN} x={310} opacity={0.75} />
          <Athlete pose={GO} x={465} />
        </Scene>
      }
      facts={{
        need: "3 cones in a line",
        amount: "3 to 4 each way",
        rest: "60 to 90 s",
        speed: "Quick feet, then all out",
      }}
      why="In a game you often move to the side first, and then you must sprint. The change from one to the other costs time. Here you learn to stay low and to push off at once."
      when="After the warm-up, while your legs are fresh. 1 or 2 days a week, before the Stop and turn drill."
      know="Go the same number of times to the left and to the right. Most athletes have a slower side. Start each set with that side."
      setup={{
        list: [
          "Put cone A at the start, cone B 5 m on, and cone C 10 m after cone B.",
          "Stand at cone A with your side to cone B.",
          "Shuffle to cone B. Turn and sprint past cone C.",
        ],
        caption: "How fast",
        table: [
          ["You learn it", "Half speed, 2 each way"],
          ["Most athletes", "Fast, 3 each way"],
          ["Strong athletes", "On a signal, 4 each way"],
        ],
        note: "To make it harder, a partner calls \"go\" at any moment of the shuffle.",
        picture: (
          <Scene
            title="Shuffle from cone A to cone B, then sprint to cone C"
            view={[-80, 520]}
            top={210}
            lines={[-50, 150, 410]}
          >
            <Athlete pose={WIDE} x={50} opacity={0.6} />
            <Athlete pose={GO} x={280} />
            <Words x={50} y={-192} anchor="middle">
              5 m: shuffle
            </Words>
            <Words x={290} y={-192} anchor="middle">
              10 m: sprint
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Stand low",
          text: "Put the feet wider than the hips. Bend the knees, over the toes. The chest is up and the weight is on the front of the feet.",
          picture: (
            <Scene title="From the front: the athlete stands low, with wide feet" {...VIEW}>
              <Athlete pose={READY} />
              <circle cx={ready.near.knee.x} cy={ready.near.knee.y} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={104} y={-172} anchor="end">
                Low and wide
              </Words>
            </Scene>
          ),
        },
        {
          name: "Push to the side",
          text: "Push with the back leg, the one that is far from cone B. The other foot takes a step to the side.",
          picture: (
            <Scene title="The athlete pushes to the side with the back leg" {...VIEW}>
              <Athlete pose={WIDE} />
              <Mark arrow d="M40,-172 H96" />
              <Words x={68} y={-181} anchor="middle">
                Push
              </Words>
            </Scene>
          ),
        },
        {
          name: "Feet near, not crossed",
          text: "The back foot follows, but the feet do not touch or cross. Stay low: the head stays at one height.",
          picture: (
            <Scene title="The feet come near each other and do not cross" {...VIEW}>
              <Athlete pose={NARROW} />
              <Words x={104} y={-176} anchor="end">
                Stay low
              </Words>
            </Scene>
          ),
        },
        {
          name: "Turn the hips",
          text: "At cone B, turn the hips and the chest to cone C. Lean forward and push hard with the back leg. Do not stop first.",
          picture: (
            <Scene title="The athlete turns and pushes off with a big lean" {...VIEW}>
              <Athlete pose={TURN} />
              <Mark
                d={`M${turn.far.ankle.x},${turn.far.ankle.y} L${turn.hip.x},${turn.hip.y} L${turn.shoulder.x},${turn.shoulder.y}`}
              />
              <Words x={-98} y={-150}>
                Lean and push
              </Words>
            </Scene>
          ),
        },
        {
          name: "Sprint away",
          text: "Take quick, strong steps. Stay low for the first 3 steps, then come up little by little. Run past cone C.",
          picture: (
            <Scene title="The athlete sprints away" {...VIEW}>
              <Athlete pose={GO} />
              <Mark arrow d="M40,-182 H92" />
            </Scene>
          ),
        },
      ]}
      say="Low. Push. Turn and go."
      compare={[
        {
          wrong: {
            text: "The feet cross. Then you cannot push, and you can trip.",
            picture: (
              <Scene title="Wrong: the feet cross" {...PAIR}>
                <Athlete pose={CROSSED} />
                <circle
                  cx={(crossed.near.ankle.x + crossed.far.ankle.x) / 2}
                  cy={-10}
                  r={32}
                  fill="none"
                  stroke={BAD}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
          right: {
            text: "The feet come near, but there is always a gap between them.",
            picture: (
              <Scene title="Right: a gap between the feet" {...PAIR}>
                <Athlete pose={NARROW} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "You stand tall with straight legs. You must go down before you can push.",
            picture: (
              <Scene title="Wrong: the athlete is tall" {...PAIR}>
                <Athlete pose={HIGH} />
              </Scene>
            ),
          },
          right: {
            text: "You stay low, so you can push off at once.",
            picture: (
              <Scene title="Right: the athlete is low" {...PAIR}>
                <Athlete pose={READY} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The head goes up and down", "Do not hop. Keep the feet near the ground."],
        ["You stop before the sprint", "Shuffle slower, and turn the hips during the last push."],
        ["The first step is tall", "Look at the ground 3 m ahead and lean forward."],
        ["The knees fall in", "Push the knees out over the toes. Go slower until they stay there."],
      ]}
      coach={{
        views: [
          [
            "From the front",
            ["Does the head stay at one height?", "Is there a gap between the feet?", "Are the knees over the toes?"],
          ],
          [
            "From the side",
            ["Does the body lean forward in the first sprint steps?", "Are the first 3 steps quick, with no stop?"],
          ],
        ],
        note: "Watch the moment of the turn. A good one has no extra step between the shuffle and the sprint.",
      }}
      muscles={{
        list: [
          ["Bottom", "pushes you to the side and keeps the knee over the toes."],
          ["Inner thigh", "pulls the back leg in."],
          ["Front of the thigh", "keeps you low."],
          ["Calf", "gives the quick push."],
        ],
        picture: <Muscles names={["Bottom", "Inner thigh", "Front of the thigh", "Calf"]} />,
      }}
      levels={{
        list: [
          ["Quick-step line drill", "Quick feet over one line."],
          ["Side shuffle and go", "This page."],
          ["Stop and turn", "Sprint, stop at the line, turn and sprint back."],
          ["505 test", "Film it, and see the first steps out in numbers."],
        ],
        here: 1,
        note: "Go up one level when you stay low and sprint off with no stop, to both sides.",
      }}
      stop="Stop if your groin, knee, ankle or the back of your thigh hurts. Do not do it on a wet or slippery floor."
    />
  );
}
