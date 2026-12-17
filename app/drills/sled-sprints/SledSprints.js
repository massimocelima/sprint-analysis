"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, swap, Words } from "../Picture";

const METAL = "#c3d0d2";

const SET = pose(42, [10, -65, 40], [38, -18, 88], 34, -56); // one foot in front, ready to go
const PUSH = pose(41, [-39, -41, 42], [70, -38, 80], 60, -36);
const LAND = pose(36, [19, -30, 76], [26, -80, 14], 0, 40);
const RISE = pose(30, [-32, -37, 48], [74, -26, 90], 54, -44);
const UPRIGHT = pose(-3, [-18, -36, 46], [54, -20, 94], 40, -48);
const BENT = pose(66, [-16, -24, 70], [56, -34, 90], 40, -30);

const push = joints(PUSH);
const land = joints(LAND);
const rise = joints(RISE);
const upright = joints(UPRIGHT);
const bent = joints(BENT);
const back = ({ hip, head }) => `M${hip.x - 17},${hip.y - 12} L${head.x - 17},${head.y - 4}`;
const VIEW = { view: [-115, 220] };
const PAIR = { view: [-80, 170] };

// An athlete who pulls a sled with a belt. rope: how far behind the hips the sled is; 330 is out of the small pictures.
function Pulling({ pose: p, x = 0, rope = 330, opacity }) {
  const { hip } = joints(p, x);
  const lean = (p.lean * Math.PI) / 180;
  const [sin, cos] = [Math.sin(lean), Math.cos(lean)];
  const on = (side) => `${hip.x + 7 * sin + side * 11 * cos},${hip.y - 7 * cos + side * 11 * sin}`;
  return (
    <g opacity={opacity}>
      <g transform={`translate(${x - rope} 0)`} stroke={METAL} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-78,2 H-10 Q0,2 4,-10" fill="none" strokeWidth={5} />
        <path d="M-44,0 V-48" fill="none" strokeWidth={5} />
        <rect x={-64} y={-22} width={40} height={18} rx={3} fill="#f47230" stroke="#9a4a22" strokeWidth={2} />
      </g>
      <Athlete pose={p} x={x} />
      <path
        d={`M${x - rope + 4},-10 L${on(-1)} L${on(1)}`}
        fill="none"
        stroke="#c3b1ff"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-196, 280]}>
    <Pulling pose={PUSH} rope={110} />
  </Scene>
);

export default function SledSprints() {
  return (
    <Drill
      name="Sled sprints"
      intro="Sprint 10 to 20 m and pull a light sled behind you. The sled makes you lean and push for longer, but you still run and swing your arms."
      hero={
        <Scene title="An athlete sprints and pulls a light sled with a belt" view={[-60, 640]}>
          <Pulling pose={SET} x={185} rope={140} opacity={0.5} />
          <Pulling pose={PUSH} x={500} rope={170} />
        </Scene>
      }
      facts={{
        need: "A sled, a belt and a rope",
        amount: "4 times 15 m",
        rest: "2 to 3 min",
        speed: "As fast as you can",
      }}
      why="In the first steps you must push the ground back for a long time. The sled slows you down a little, so you stay in this part of the sprint for more steps."
      when="After the warm-up, while your legs are fresh. Do it on 1 or 2 days a week, on a day with fast sprints. Not on the day before a race."
      know="This is not the same as a sled push. A push is slow and heavy. A sled sprint must still look like a sprint. After the last run, do 2 free sprints of 15 m."
      setup={{
        list: [
          "Use flat ground where the sled slides well, such as artificial grass.",
          "Put the belt on your hip bones, not on your belly.",
          "Use a rope of 3 to 5 m, so the sled does not touch your feet.",
          "Walk forward until the rope is tight. Then start.",
          "Leave free space at the end. The sled goes on for a moment when you stop.",
        ],
        caption: "How heavy",
        table: [
          ["You learn it", "Empty sled"],
          ["Most athletes", "10 m takes about 0.2 s longer"],
          ["Too heavy", "You bend, or your steps get tiny"],
        ],
        note: "The same weight feels different on other ground. So look at your time and your form, not at the number on the weight.",
        picture: (
          <Scene title="The belt is on the hips and a tight rope goes to the sled" view={[-250, 340]}>
            <Pulling pose={SET} rope={150} />
            <Words x={-92} y={-62} anchor="middle">
              Tight rope
            </Words>
            <Words x={-194} y={-58} anchor="middle">
              Light weight
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Get set",
          text: "Put one foot in front and bend both knees. Make the rope tight. Lean forward, with your weight on the front foot.",
          picture: (
            <Scene title="The athlete leans with one foot in front and the rope is tight" {...VIEW}>
              <Pulling pose={SET} />
              <Words x={-46} y={-100} anchor="end">
                Tight rope
              </Words>
            </Scene>
          ),
        },
        {
          name: "Push long",
          text: "Push the ground back until the leg is straight. Your body makes one line, from your head to the back foot. This is the most important step.",
          picture: (
            <Scene title="The back leg is long and in line with the body" {...VIEW}>
              <Pulling pose={PUSH} />
              <Mark arrow d={`M${push.near.ankle.x - 12},-14 l-26,10`} />
              <Words x={push.near.ankle.x - 12} y={-26} anchor="end">
                Push
              </Words>
            </Scene>
          ),
        },
        {
          name: "Swing the arms",
          text: "Swing your arms far and with force, from hip to chin. They help each push. Do not hold the rope or the belt.",
          picture: (
            <Scene title="The arms swing far, one in front and one behind" {...VIEW}>
              <Pulling pose={swap(PUSH)} />
              <Mark arrow d={`M${push.shoulder.x - 22},${push.shoulder.y - 20} q-26,4 -36,22`} />
            </Scene>
          ),
        },
        {
          name: "Land under your hip",
          text: "Put the front part of the foot down under your hip or a little behind it. Do not reach forward to pull the sled.",
          picture: (
            <Scene title="The foot lands below the hip" {...VIEW}>
              <Pulling pose={LAND} />
              <Mark d={`M0,${land.hip.y + 8} V4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={18} y={-38}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
        {
          name: "Come up slowly",
          text: "Let your body rise a little with each step. Run to the end of the 15 m. Then slow down in a few steps, and let the rope go loose.",
          picture: (
            <Scene title="The body is a little higher, but it still leans" {...VIEW}>
              <Pulling pose={RISE} />
              <Mark d={back(rise)} />
              <Words x={-26} y={-134} anchor="end">
                A little higher
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Lean. Push long. Big arms."
      compare={[
        {
          wrong: {
            text: "The body is upright, so the sled pulls you back.",
            picture: (
              <Scene title="Wrong: the body is upright" {...PAIR}>
                <Pulling pose={UPRIGHT} />
                <Mark color={BAD} d={back(upright)} />
              </Scene>
            ),
          },
          right: {
            text: "The body leans against the pull.",
            picture: (
              <Scene title="Right: the body leans" {...PAIR}>
                <Pulling pose={PUSH} />
                <Mark d={back(push)} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The sled is too heavy, so you bend at the hips.",
            picture: (
              <Scene title="Wrong: the body bends at the hips" {...PAIR}>
                <Pulling pose={BENT} />
                <Mark
                  color={BAD}
                  d={`M${bent.near.ankle.x - 16},${bent.near.ankle.y} L${bent.hip.x - 18},${bent.hip.y - 12} L${bent.shoulder.x - 12},${bent.shoulder.y - 20}`}
                />
              </Scene>
            ),
          },
          right: {
            text: "The sled is light and the body stays in one line.",
            picture: (
              <Scene title="Right: the body is in one line" {...PAIR}>
                <Pulling pose={swap(PUSH)} />
                <Mark d={back(push)} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The first step pulls hard and stops you", "The rope was loose. Make it tight before you start."],
        ["The steps are tiny", "Take weight off. Push until the leg is straight."],
        ["The feet reach out in front", "Think: push back. Do not pull with the front leg."],
        ["The arms swing only a little", "Say it with each step: hip to chin."],
        ["The sled jumps or turns", "Put the weight in the middle. Use flat ground."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Do the head, hips and back foot make one line?",
              "Does each foot land under or behind the hip?",
              "Does it still look like a sprint?",
            ],
          ],
          [
            "From behind",
            [
              "Does the athlete run straight?",
              "Do the hips stay level?",
              "Are the steps the same on the left and the right?",
            ],
          ],
        ],
        note: "Take the time of 10 m with the sled and with no sled. If the difference is much more than 0.2 s, take weight off.",
      }}
      muscles={{
        list: [
          ["Bottom", "pushes the hip forward."],
          ["Front of the thigh", "makes the knee straight."],
          ["Back of the thigh", "helps to push the leg back."],
          ["Calf", "gives the last push."],
          ["Belly and back", "hold the lean against the pull."],
        ],
        picture: <Muscles names={["Bottom", "Front of the thigh", "Back of the thigh", "Calf", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Falling starts", "Learn the lean with no sled."],
          ["Sled walk", "Walk with long pushes, 15 m."],
          ["Sled sprints", "This page."],
          ["Sled, then free", "1 sprint with the sled, 1 without it."],
          ["Longer sled sprint", "20 to 30 m, with the same light sled."],
          ["Sled pushes", "Slow and heavy, for strength."],
        ],
        here: 2,
        note: "Go up one level when you can do 4 times 15 m and the last run looks like the first.",
      }}
      stop="Stop if you feel pain, or a pull at the back of your thigh. This drill is fast and hard. If your hamstring (the muscle at the back of the thigh) is sore, do not do it. If your lower back hurts, take weight off. If the pain stays, see a physio."
    />
  );
}
