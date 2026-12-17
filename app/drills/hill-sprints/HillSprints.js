"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, swap, Words } from "../Picture";

const SLOPE = 0.1; // 10 cm up for each metre, about 6°

const SET = pose(36, [12, -58, 46], [34, -20, 92], 34, -50);
const PUSH = pose(31, [-31, -36, 50], [78, -18, 96], 56, -46);
const LAND = pose(26, [17, -24, 84], [30, -78, 18], 0, 40);
const BENT = pose(62, [-14, -22, 72], [56, -34, 90], 40, -30);
const REACH = pose(6, [46, 14, 112], [-20, -56, 26], -32, 44);

const push = joints(PUSH);
const land = joints(LAND);
const bent = joints(BENT);
const reach = joints(REACH);
const line = ({ near, head }) => `M${near.ankle.x - 20},${near.ankle.y} L${head.x - 20},${head.y}`;
const VIEW = { view: [-110, 220], top: 216 };
const PAIR = { view: [-76, 176], top: 206 };

// A picture on a hill. at: [[pose, x, opacity]]. Children: marks for an athlete at x = 0.
function Hill({ view, top, title, at, children }) {
  const [left, width] = view;
  const rise = (x) => -SLOPE * (x - left);
  return (
    <Scene title={title} view={view} top={top}>
      <path d={`M${left},-9 L${left + width},${-9 + rise(left + width)} V20 H${left}Z`} fill="#173239" />
      <path d={`M${left},-9 L${left + width},${-9 + rise(left + width)}`} stroke="#6d9199" strokeWidth={2} />
      {at.map(([p, x = 0, opacity]) => (
        <g key={x} transform={`translate(0 ${rise(x)})`}>
          <Athlete pose={p} x={x} opacity={opacity} />
        </g>
      ))}
      <g transform={`translate(0 ${rise(0)})`}>{children}</g>
    </Scene>
  );
}

// The picture in the list of drills.
export const Cover = () => <Hill view={[-140, 280]} at={[[PUSH]]} />;

export default function HillSprints() {
  return (
    <Drill
      name="Hill sprints"
      intro="Sprint up a gentle hill for 10 to 20 m. The hill makes you lean and push for longer, as in the first steps of a race."
      hero={
        <Hill
          title="An athlete sprints up a gentle hill"
          view={[-70, 640]}
          top={262}
          at={[
            [SET, 10, 0.4],
            [PUSH, 160, 0.6],
            [LAND, 310, 0.8],
            [swap(PUSH), 460],
          ]}
        />
      }
      facts={{
        need: "A gentle hill, 20 m long",
        amount: "4 to 6 times 10 to 15 m",
        rest: "Walk down, 2 min",
        speed: "Hard, 85 to 95%",
      }}
      why="On a hill the ground comes up to meet your foot. So it is hard to reach too far forward. You must push back, and your hip, knee and ankle get long."
      when="After the warm-up and the drills, in place of your flat sprints. 1 or 2 days a week is enough. Rest the day after."
      know="You are slower on a hill, and that is correct. Do not look at your time. Do 1 or 2 flat sprints at the end, to take the push with you."
      setup={{
        list: [
          "Find a hill with grass or a smooth road. It must be dry and have no holes.",
          "The hill must be gentle. If you must bend at the hips to go up, it is too steep.",
          "Mark the start and the end, 10 to 20 m apart.",
          "You need a safe, flat place at the top to slow down.",
        ],
        caption: "How far up for each metre ahead",
        table: [
          ["You learn it", "3 to 5 cm"],
          ["Most athletes", "5 to 10 cm"],
          ["Too steep", "More than 15 cm"],
        ],
        note: "No hill? Use the sled pushes or the start with a band instead. They train the same long push.",
        picture: (
          <Hill title="The hill goes up 10 centimetres for each metre ahead" view={[-110, 330]} top={216} at={[[PUSH]]}>
            <Mark d="M70,14 H170" />
            <Mark arrow d="M170,14 V-22" />
            <Words x={120} y={26} anchor="middle">
              1 m
            </Words>
            <Words x={178} y={2}>
              10 cm
            </Words>
          </Hill>
        ),
      }}
      steps={[
        {
          name: "Get set",
          text: "Stand at the bottom with one foot in front. Bend both knees and lean into the hill. Put your weight on the front foot.",
          picture: <Hill title="The athlete leans into the hill with one foot in front" {...VIEW} at={[[SET]]} />,
        },
        {
          name: "Push back and down",
          text: "Push hard, until the leg behind you is long. The hip, the knee and the ankle all get straight. This is the most important step.",
          picture: (
            <Hill title="The back leg is long" {...VIEW} at={[[PUSH]]}>
              <Mark d={line(push)} />
              <Words x={-46} y={-104} anchor="end">
                Long
              </Words>
            </Hill>
          ),
        },
        {
          name: "Drive the knee up",
          text: "Bring the other knee forward and up, with the toes up. The hill is higher in front of you, so you need a high knee.",
          picture: (
            <Hill title="The front knee drives up" {...VIEW} at={[[swap(PUSH)]]}>
              <Mark arrow d={`M${push.far.knee.x + 20},${push.far.knee.y + 22} v-40`} />
              <Words x={push.far.knee.x + 14} y={push.far.knee.y - 26}>
                Knee up
              </Words>
            </Hill>
          ),
        },
        {
          name: "Land under your hip",
          text: "Put the front part of the foot down below your hip. The heel stays off the ground or touches only lightly.",
          picture: (
            <Hill title="The foot lands below the hip" {...VIEW} at={[[LAND]]}>
              <Mark d={`M0,${land.hip.y + 8} V4`} />
              <circle cx={land.near.ankle.x + 6} cy={1} r={16} fill="none" stroke={MARK} strokeWidth={2} />
            </Hill>
          ),
        },
        {
          name: "Strong arms to the top",
          text: "Swing your arms from the hip to the chin. Keep the lean until the end mark. Then slow down, turn and walk down.",
          picture: (
            <Hill title="The athlete keeps the lean to the top" {...VIEW} at={[[PUSH]]}>
              <Mark arrow d="M-72,-136 l50,-5" />
              <Words x={-72} y={-148}>
                To the top
              </Words>
            </Hill>
          ),
        },
      ]}
      say="Lean in. Push the hill away."
      compare={[
        {
          wrong: {
            text: "The body bends at the hips and looks down.",
            picture: (
              <Hill title="Wrong: the body bends at the hips" {...PAIR} at={[[BENT]]}>
                <Mark
                  color={BAD}
                  d={`M${bent.near.ankle.x - 20},${bent.near.ankle.y} L${bent.hip.x - 20},${bent.hip.y - 8} L${bent.shoulder.x - 14},${bent.shoulder.y - 20}`}
                />
              </Hill>
            ),
          },
          right: {
            text: "One line, from the head to the back foot.",
            picture: (
              <Hill title="Right: one straight line" {...PAIR} at={[[PUSH]]}>
                <Mark d={line(push)} />
              </Hill>
            ),
          },
        },
        {
          wrong: {
            text: "The step is too long and the heel lands first.",
            picture: (
              <Hill title="Wrong: the foot lands far in front" {...PAIR} at={[[REACH]]}>
                <Mark color={BAD} d={`M0,${reach.hip.y + 8} V6`} />
              </Hill>
            ),
          },
          right: {
            text: "The foot lands under the hip.",
            picture: (
              <Hill title="Right: the foot lands below the hip" {...PAIR} at={[[LAND]]}>
                <Mark d={`M0,${land.hip.y + 8} V6`} />
              </Hill>
            ),
          },
        },
      ]}
      fixes={[
        ["You bend at the hips", "Use a less steep hill. Push your hips forward."],
        ["The steps are short and fast", "Push each step longer. Count fewer steps to the top."],
        ["You look at your feet", "Look at the ground 3 to 4 m ahead."],
        ["You get slow in the last metres", "Make the hill shorter or rest longer."],
        ["The heels hit the ground", "Stay on the front part of the foot."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the back leg get long?",
              "Is the body in one line with that leg?",
              "Does the foot land below the hip?",
            ],
          ],
          [
            "From behind",
            ["Do the hips stay level?", "Do the knees go straight ahead?", "Do the feet push straight back, not out?"],
          ],
        ],
        note: "Do not use a hill video for the analysis in this app. Its angles need flat ground. Film the next flat sprint.",
      }}
      muscles={{
        list: [
          ["Bottom", "pushes you up the hill."],
          ["Front of the thigh", "makes the knee straight."],
          ["Calf", "gives the last push."],
          ["Front of the hip", "lifts the knee."],
          ["Shoulders and arms", "drive the rhythm."],
        ],
        picture: <Muscles names={["Bottom", "Front of the thigh", "Calf", "Front of the hip", "Shoulders and arms"]} />,
      }}
      levels={{
        list: [
          ["A-march", "Do it up the hill, slowly."],
          ["Easy hill runs", "10 m at 70%, 4 times."],
          ["Hill sprints", "This page."],
          ["Longer hill", "20 to 30 m, with 3 min rest."],
          ["Hill, then flat", "1 hill sprint, then 1 flat sprint of 10 m."],
          ["Sled pushes", "An even longer, heavier push."],
        ],
        here: 2,
        note: "Go up one level when you can do 6 sprints, and the last one looks as good as the first one.",
      }}
      stop="Stop if you feel pain. A hill is hard for the calf and for the tendon above the heel (the strong cord at the back of the ankle). If that part is sore, do not run hills. If the back of your thigh is sore, ask a physio first. Walk down slowly; do not run down."
    />
  );
}
