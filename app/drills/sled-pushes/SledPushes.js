"use client";

import { Muscles, toPose } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, Scene, swap, Words } from "../Picture";

const METAL = "#c3d0d2";

// The points of the body: [forward, up] in cm. The poles of the sled are at x = 38. See toPose.
const SET = {
  hip: [-56, 66],
  lean: 50,
  feet: [
    [-112, 14, 62],
    [-62, 8],
  ],
  hands: [[35, 95]],
};
const PUSH = {
  hip: [-53, 72],
  lean: 49,
  feet: [
    [-119, 19, 42],
    [-30, 30, 92],
  ],
  hands: [[35, 97]],
};
const LAND = {
  hip: [-54, 70],
  lean: 48,
  feet: [
    [-52, 8, 86],
    [-104, 42, 14],
  ],
  hands: [[35, 97]],
};
const UPRIGHT = {
  hip: [-12, 92],
  lean: 8,
  feet: [
    [-46, 14, 62],
    [8, 10, 90],
  ],
  hands: [[35, 104]],
};
const LOW = {
  hip: [-58, 46],
  lean: 66,
  feet: [
    [-98, 14, 60],
    [-46, 8, 88],
  ],
  hands: [[35, 84]],
};

const push = joints(toPose(PUSH), PUSH.hip[0]);
const VIEW = { view: [-142, 280], top: 170 };
const PAIR = { view: [-140, 280], top: 188 };

const Sled = () => (
  <g stroke={METAL} strokeLinecap="round" strokeLinejoin="round">
    <path d="M30,-2 H124 L134,-12" fill="none" strokeWidth={5} />
    <path d="M38,-4 V-116 M38,-40 L84,-4" fill="none" strokeWidth={5} />
    <rect x={76} y={-26} width={38} height={20} rx={3} fill="#f47230" stroke="#9a4a22" strokeWidth={2} />
  </g>
);

// An athlete who pushes a sled. other: with the other leg in front.
const Pusher = ({ at, x = 0, opacity, other }) => {
  const p = toPose(at);
  return (
    <g transform={`translate(${x} 0)`} opacity={opacity}>
      <Sled />
      <Athlete pose={other ? swap(p) : p} x={at.hip[0]} />
    </g>
  );
};

// The line from the back foot to the shoulder.
const Line = () => (
  <Mark d={`M${push.near.ankle.x - 12},${push.near.ankle.y - 16} L${push.shoulder.x - 12},${push.shoulder.y - 16}`} />
);

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-142, 280]}>
    <Pusher at={PUSH} />
  </Scene>
);

export default function SledPushes() {
  return (
    <Drill
      name="Sled pushes"
      intro="Lean on a sled with straight arms and push it forward. It is slow and heavy, so you feel the full push of each leg."
      hero={
        <Scene title="An athlete leans on a sled and pushes it forward" view={[-150, 600]} top={180}>
          <Pusher at={SET} opacity={0.5} />
          <Pusher at={PUSH} x={300} />
        </Scene>
      }
      facts={{
        need: "A sled with 2 poles",
        amount: "4 times 10 m",
        rest: "2 min",
        speed: "Strong and steady",
      }}
      why="In the first steps you must lean and push the ground back for a long time. On a sled you can do this slowly. The poles hold you, so you can lean far."
      when="After your fast sprints, not before them. Heavy legs make you slow. 1 day a week is enough at the start."
      know="This is strength work for sprinters. Your arms do not swing here, so also do free sprints in the same week."
      setup={{
        list: [
          "Use flat ground where the sled slides well, such as artificial grass.",
          "Hold the poles at the height of your chest or a little lower.",
          "Make your arms straight and keep them straight.",
          "Start light. Add weight only when your body stays in one line.",
          "No sled? A partner stands in front of you and holds your shoulders. Push slowly.",
        ],
        caption: "How heavy",
        table: [
          ["You learn it", "No weight"],
          ["Most athletes", "You still walk fast"],
          ["Too heavy", "It stops between steps"],
        ],
        note: "The same weight feels very different on other ground. So look at your speed, not at the number.",
        picture: (
          <Scene title="The hands are at chest height and the arms are straight" view={[-150, 310]} top={180}>
            <Pusher at={SET} />
            <Mark arrow d="M60,-128 L44,-106" />
            <Words x={62} y={-132}>
              Chest height
            </Words>
            <Words x={95} y={-34} anchor="middle">
              Weight
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Get set",
          text: "Hold the poles with straight arms. Walk your feet back until your body leans at about 45°. Bend your knees a little.",
          picture: (
            <Scene title="The athlete leans on the sled with straight arms" {...VIEW}>
              <Pusher at={SET} />
            </Scene>
          ),
        },
        {
          name: "Push one leg long",
          text: "Push the ground back until the leg is straight. The hip, the knee and the ankle all open. This is the most important step.",
          picture: (
            <Scene title="The back leg is straight and in line with the body" {...VIEW}>
              <Pusher at={PUSH} />
              <Line />
              <Words x={-84} y={-84} anchor="end">
                One line
              </Words>
            </Scene>
          ),
        },
        {
          name: "Drive the other knee",
          text: "At the same time bring the other knee forward, with the toes up. The hips stay at one height.",
          picture: (
            <Scene title="The other knee drives forward" {...VIEW}>
              <Pusher at={PUSH} other />
              <Mark arrow d={`M${push.far.knee.x + 8},${push.far.knee.y + 14} h26`} />
            </Scene>
          ),
        },
        {
          name: "Foot down under your hip",
          text: "Put the front part of the foot down under your hip. Do not step under your chest. Then push again at once.",
          picture: (
            <Scene title="The foot lands below the hip" {...VIEW}>
              <Pusher at={LAND} />
              <Mark d="M-54,-62 V4" />
            </Scene>
          ),
        },
        {
          name: "Keep it moving",
          text: "Go on for 10 m. The sled never stops. Breathe, and keep the same lean to the end. Then stand up and rest.",
          picture: (
            <Scene title="The athlete pushes the sled forward" {...VIEW}>
              <Pusher at={PUSH} />
              <Mark arrow d="M56,-134 H122" />
              <Words x={56} y={-142}>
                10 m
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Long arms. Long legs. Push."
      compare={[
        {
          wrong: {
            text: "The body is upright, so you push down, not back.",
            picture: (
              <Scene title="Wrong: the body is upright" {...PAIR}>
                <Pusher at={UPRIGHT} />
                <Mark color={BAD} d="M-30,-92 L-22,-150" />
              </Scene>
            ),
          },
          right: {
            text: "The body leans, in one line with the back leg.",
            picture: (
              <Scene title="Right: the body leans in one line" {...PAIR}>
                <Pusher at={PUSH} />
                <Line />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The hips are low and the legs never get long.",
            picture: (
              <Scene title="Wrong: the hips are too low" {...PAIR}>
                <Pusher at={LOW} />
                <Mark color={BAD} arrow d="M-70,-96 V-66" />
              </Scene>
            ),
          },
          right: {
            text: "The hips are high and the leg gets long.",
            picture: (
              <Scene title="Right: the hips are high" {...PAIR}>
                <Pusher at={PUSH} other />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The elbows bend", "Use less weight. Lock your arms and push with your legs."],
        ["The back gets round", "Make your belly tight and look at the ground under the sled."],
        ["The steps are tiny", "Use less weight. Push until the knee is straight."],
        ["The sled stops after each step", "It is too heavy. Take weight off."],
        ["The hips go left and right", "Put your feet as wide as your hips, not on one line."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Are the head, hips and back foot in one line?",
              "Does the back knee get straight?",
              "Does the sled move all the time?",
            ],
          ],
          [
            "From behind",
            [
              "Do the hips stay level?",
              "Do the knees stay in line with the toes?",
              "Do both legs push with the same force?",
            ],
          ],
        ],
        note: "Stop the set when the lean or the long push is gone. More metres with bad form do not help.",
      }}
      muscles={{
        list: [
          ["Front of the thigh", "makes the knee straight."],
          ["Bottom", "pushes the hip forward."],
          ["Calf", "gives the last push."],
          ["Belly and back", "hold the body in one line."],
          ["Shoulders and arms", "hold the sled."],
        ],
        picture: <Muscles names={["Front of the thigh", "Bottom", "Calf", "Belly and back", "Shoulders and arms"]} />,
      }}
      levels={{
        list: [
          ["Wall-lean knee drive", "The same lean at a wall."],
          ["Sled march", "Walk slowly, no weight on the sled."],
          ["Sled pushes", "This page."],
          ["Heavier sled", "More weight, only 8 m."],
          ["Push, then sprint", "Push 8 m, rest, then sprint 10 m free."],
          ["Resisted start with band", "The same push, but with your arms free."],
        ],
        here: 2,
        note: "Go up one level when you can do 4 times 10 m, the sled never stops and your arms stay straight.",
      }}
      stop="Stop if your back, your knee or the tendon above your heel (the strong cord at the back of the ankle) hurts. Use less weight next time. If the pain stays, see a physio. Keep other people away from the front of the sled."
    />
  );
}
