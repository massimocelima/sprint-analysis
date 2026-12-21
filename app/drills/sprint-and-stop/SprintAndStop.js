"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, Words } from "../Picture";

// The athlete sprints to the right, brakes in 3 short steps, and stops low on the line.
const RUN = pose(14, [40, -30, 96], [-24, -62, 58], -32, 34);
const BRAKE = pose(-12, [44, 28, 112], [-10, -42, 70], 26, -18); // lean back, the foot lands ahead of the hips
const STOP = pose(22, [64, -38, 90], [-38, -86, 50], 32, -14); // low and wide, the hips back, the chest over the knees
const TALL = pose(-4, [22, 14, 98], [-6, -14, 84], 10, -6); // wrong: a stop with straight legs
const ONE = pose(-22, [50, 46, 122], [-24, -36, 70], 34, -14); // wrong: one big step that reaches out

const stop = joints(STOP);
const brake = joints(BRAKE);
const tall = joints(TALL);
const one = joints(ONE);
const VIEW = { view: [-100, 220] };
const PAIR = { view: [-80, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]}>
    <Athlete pose={STOP} />
  </Scene>
);

export default function SprintAndStop() {
  return (
    <Drill
      name="Sprint and stop"
      intro="Sprint, then stop on a line in 3 quick steps, low and wide. There is no turn. It trains only the braking, which is where most of the time in a 505 goes."
      hero={
        <Scene
          title="An athlete sprints, leans back to brake, and stops low on the line"
          view={[-60, 640]}
          top={210}
          lines={[505]}
        >
          <Athlete pose={RUN} opacity={0.4} />
          <Athlete pose={RUN} x={150} opacity={0.55} />
          <Athlete pose={BRAKE} x={310} opacity={0.75} />
          <Athlete pose={STOP} x={470} />
        </Scene>
      }
      facts={{
        need: "2 cones 10 to 15 m apart, and a line",
        amount: "2 times 4 stops",
        rest: "1 min between stops",
        speed: "Fast in, a hard stop",
      }}
      why="A fast change of direction starts with a fast stop. Here there is no turn, so you can put all your attention on the brake: lean back, short quick steps, and a low, wide stop with no extra steps."
      when="After the warm-up and some sprints, when your legs are fresh. 1 or 2 days a week, before the Stop and turn drill."
      know="First learn the Snap-down. Start at half speed, and go faster only when you stop on the line every time. This drill is not for a sore knee or hamstring."
      setup={{
        list: [
          "Put a cone at the start, and a line or a cone 10 to 15 m on.",
          "Sprint to the line and stop on it.",
          "Hold the stop for 2 seconds, then walk back.",
        ],
        caption: "How fast",
        table: [
          ["You learn it", "Half speed, 10 m, 2 × 3"],
          ["Most athletes", "Fast, 15 m, 2 × 4"],
          ["Strong athletes", "All out, 15 m, 3 × 4"],
        ],
        note: "Stop on the line, not after it. If you go past it, run in slower.",
        picture: (
          <Scene title="The cone at the start and the line 15 m on" view={[-60, 460]} top={200} lines={[-20, 360]}>
            <Athlete pose={RUN} x={60} opacity={0.6} />
            <Athlete pose={STOP} x={330} />
            <Words x={-30} y={-180}>
              Cone
            </Words>
            <Words x={380} y={-180} anchor="end">
              Line, 15 m
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Sprint in",
          text: "Run fast at the line. Do not slow down early.",
          picture: (
            <Scene title="The athlete sprints towards the line" {...VIEW}>
              <Athlete pose={RUN} />
            </Scene>
          ),
        },
        {
          name: "Lean back",
          text: "About 3 steps before the line, lean back a little. The foot lands ahead of the hips, and each step brakes.",
          picture: (
            <Scene title="The athlete leans back and the foot lands ahead to brake" {...VIEW}>
              <Athlete pose={BRAKE} />
              <Mark arrow d="M-10,-150 q-24,-6 -40,8" />
              <Words x={-94} y={-122}>
                Lean back
              </Words>
              <circle
                cx={brake.near.ankle.x + 6}
                cy={brake.near.ankle.y + 2}
                r={16}
                fill="none"
                stroke={MARK}
                strokeWidth={2}
              />
            </Scene>
          ),
        },
        {
          name: "Short, quick steps",
          text: "Make the last steps short and quick, with the feet flat. Push the ground forward to stop.",
          picture: (
            <Scene title="Short, quick braking steps" {...VIEW}>
              <Athlete pose={BRAKE} />
              <Words x={-94} y={-122}>
                Quick feet
              </Words>
            </Scene>
          ),
        },
        {
          name: "Stop low and wide",
          text: "Stop on the line with one foot ahead of the other. Hips back and low, chest over the knees, knees over the toes.",
          picture: (
            <Scene title="The athlete stops low, with the feet wide" {...VIEW}>
              <Athlete pose={STOP} />
              <circle cx={stop.near.knee.x} cy={stop.near.knee.y} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={stop.near.knee.x + 20} y={stop.near.knee.y - 18}>
                Low
              </Words>
            </Scene>
          ),
        },
        {
          name: "Hold it",
          text: "Freeze for 2 seconds. No extra steps, no wobble. Then walk back to the start.",
          picture: (
            <Scene title="The athlete holds the stop still" {...VIEW}>
              <Athlete pose={STOP} />
              <Words x={114} y={-185} anchor="end">
                Hold 2 s
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Lean back. Quick feet. Low and still."
      compare={[
        {
          wrong: {
            text: "You stop with straight legs. The body is high, and the stop is slow and hard on the knees.",
            picture: (
              <Scene title="Wrong: a stop with straight legs" {...PAIR}>
                <Athlete pose={TALL} />
                <circle cx={tall.near.knee.x} cy={tall.near.knee.y} r={16} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "You stop low, with the knees bent over the toes.",
            picture: (
              <Scene title="Right: a low stop with the knees bent" {...PAIR}>
                <Athlete pose={STOP} />
                <circle cx={stop.near.knee.x} cy={stop.near.knee.y} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "One big step does all the braking. The foot reaches far out, and you lean back a lot.",
            picture: (
              <Scene title="Wrong: one big step reaches out to brake" {...PAIR}>
                <Athlete pose={ONE} />
                <Mark color={BAD} arrow d={`M0,${one.near.ankle.y - 14} H${one.near.ankle.x - 8}`} />
              </Scene>
            ),
          },
          right: {
            text: "Short steps share the braking, so you stop fast and stay in control.",
            picture: (
              <Scene title="Right: short braking steps" {...PAIR}>
                <Athlete pose={BRAKE} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You go past the line", "Start to brake sooner, or run in slower."],
        ["You take extra steps after the line", "Get lower and wider. Push the ground forward."],
        ["You stop tall", "Drop the hips back and bend the knees."],
        ["The knees fall in", "Push the knees out over the toes."],
        ["You fall forward", "Lean back more in the last steps. Keep the chest over the knees, not in front."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the athlete lean back in the last 3 steps?",
              "Are the last steps short and quick?",
              "Are the hips low and back at the stop?",
            ],
          ],
          [
            "From the front",
            [
              "Are the knees over the toes at the stop?",
              "Are the feet about hip-wide or wider?",
              "Does the athlete stop still, with no extra steps?",
            ],
          ],
        ],
        note: "Watch the last 3 steps first. A late brake makes the stop long and the knees take the load.",
      }}
      muscles={{
        list: [
          ["Front of the thigh", "stops you as each foot lands."],
          ["Back of the thigh", "helps to brake and holds the hips back."],
          ["Bottom", "keeps the hips low and the knees over the toes."],
          ["Belly and back", "keep the body still."],
        ],
        picture: <Muscles names={["Front of the thigh", "Back of the thigh", "Bottom", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Snap-down", "Drop fast into a half squat and stop."],
          ["Sprint and stop", "This page."],
          ["Stop and turn", "Stop at the line, turn and sprint back."],
          ["505 test", "Film it, and see the braking in numbers."],
        ],
        here: 1,
        note: "Go up one level when you stop on the line, low and still, at full speed.",
      }}
      stop="Stop at once if your knee or the back of your thigh hurts. Hard braking puts a big load on both. Do not do it on a wet or slippery floor."
    />
  );
}
