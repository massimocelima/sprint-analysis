"use client";

import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, Muscles, pose, Scene, swap, Words } from "../Picture";
import {
  BentBody,
  bodyLine,
  DRIVE,
  OTHER,
  SideView,
  StraightBody,
  VIEW,
  wall,
} from "../wall-lean-knee-drive/WallKneeDrive";

// Away from the wall: ready, the push of each step, and the same push with a body that stands up too soon.
const SET = pose(40, [10, -65, 40], [38, -18, 88], 34, -56);
const OUT = pose(41, [-38, -42, 40], [68, -38, 80], 62, -36);
const UPRIGHT = pose(-2, [-20, -38, 44], [56, -20, 94], 40, -48);

const drive = joints(DRIVE);
const other = joints(OTHER);
const out = joints(OUT);
const upright = joints(UPRIGHT);
const back = ({ hip, head }) => `M${hip.x - 17},${hip.y - 4} L${head.x - 17},${head.y - 4}`;

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]} walls={[[-150, 60]]}>
    <Athlete pose={OUT} />
  </Scene>
);

export default function WallAcceleration() {
  return (
    <Drill
      name="Wall-lean acceleration"
      intro="Do 5 hard pushes at a wall. Then turn away from it and take 3 strong steps. You take the lean and the push from the wall straight into your first steps."
      hero={
        <Scene
          title="An athlete pushes against a wall, then turns away from it and takes strong steps with the same lean"
          view={[-95, 640]}
          walls={[[wall(DRIVE), 24]]}
        >
          <Athlete pose={DRIVE} />
          <Athlete pose={SET} x={182} opacity={0.5} />
          <Athlete pose={OUT} x={315} opacity={0.75} />
          <Athlete pose={swap(OUT)} x={448} />
        </Scene>
      }
      facts={{
        need: "A strong wall, 5 m of space",
        amount: "3 times: 5 pushes, 3 steps",
        rest: "Walk back, 45 s",
        speed: "Hard pushes",
      }}
      why="At the wall you feel the right lean and a strong push. But the wall holds you. The 3 steps teach you to keep the same shape when nothing holds you."
      when="After the warm-up and before your sprints or starts. It is short, so you can do it on 2 or 3 days a week."
      know="Learn the wall-lean knee drive first. If your body line is not straight at the wall, it will not be straight in the steps."
      setup={{
        list: [
          "Use a wall or a fence that does not move.",
          "Put your toes about 5 of your own foot lengths from the wall.",
          "Lean about 45°, with straight arms and flat hands.",
          "Keep 5 m free beside or behind you, for the steps. Never run at the wall.",
        ],
        caption: "Toes to wall, to start with",
        table: [
          ["Children, up to 150 cm tall", "100 to 115 cm"],
          ["Most athletes", "120 to 135 cm"],
          ["Tall athletes, over 185 cm", "135 to 145 cm"],
        ],
        note: "Go closer to the wall if your back bends or your feet slip.",
        picture: <SideView angle="About 45°" />,
      }}
      steps={[
        {
          name: "Lean on the wall",
          text: "Put your hands on the wall at shoulder height. Lean about 45°, with one straight line from head to heel. Lift one knee, with the toes up. This is the start.",
          picture: (
            <Scene title="The athlete leans on the wall with one knee up" view={VIEW} walls={[[wall(DRIVE), 60]]}>
              <Athlete pose={DRIVE} />
              <Mark d={bodyLine(drive)} />
              <Words x={-48} y={-104} anchor="end">
                One line
              </Words>
            </Scene>
          ),
        },
        {
          name: "Push the wall away",
          text: "Push the ground back with the leg that stands, as if you want to move the wall. Keep your arms straight. The push goes from your foot through your hips to your hands.",
          picture: (
            <Scene title="The leg that stands pushes the ground back" view={VIEW} walls={[[wall(DRIVE), 60]]}>
              <Athlete pose={DRIVE} />
              <Mark arrow d={`M${drive.far.ankle.x - 14},-14 l-30,12`} />
              <Words x={drive.far.ankle.x - 22} y={-28} anchor="end">
                Push
              </Words>
              <Mark arrow d={`M${drive.near.hand.x - 36},${drive.near.hand.y + 18} h32`} />
            </Scene>
          ),
        },
        {
          name: "Change legs, 5 times",
          text: "Change legs in one fast move: one foot goes down and back, the other knee goes up. Stop for one second and check your line. Each change is one push. Do 5.",
          picture: (
            <Scene title="The other knee is up now" view={VIEW} walls={[[wall(OTHER), 60]]}>
              <Athlete pose={OTHER} />
              <Mark arrow d={`M${other.far.knee.x + 12},${other.far.knee.y + 38} q12,-16 6,-36`} />
              <Words x={other.far.knee.x - 8} y={other.far.knee.y - 14}>
                Change
              </Words>
            </Scene>
          ),
        },
        {
          name: "Turn away and lean again",
          text: "Step away from the wall and turn to the free side. Put one foot in front. Lean until you almost fall. Keep the chest low and the same straight line.",
          picture: (
            <Scene
              title="The wall is behind the athlete, who leans forward again"
              view={[-110, 220]}
              walls={[[-150, 70]]}
            >
              <Athlete pose={SET} />
              <Mark arrow d="M54,-146 q24,6 34,26" />
              <Words x={72} y={-146}>
                Lean
              </Words>
            </Scene>
          ),
        },
        {
          name: "Three strong steps",
          text: "Push as hard as you did at the wall: one, two, three. Drive each knee forward and keep the chest low. After step three, slow down and walk back.",
          picture: (
            <Scene title="The athlete takes strong steps with a low chest" view={[-110, 220]} walls={[[-150, 70]]}>
              <Athlete pose={OUT} />
              <Mark arrow d={`M${out.near.knee.x + 62},-18 h44`} />
              <Words x={out.near.knee.x + 62} y={-26}>
                1, 2, 3
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Push the wall away. Chest low. Knee forward."
      compare={[
        {
          wrong: {
            text: "You stand up on the first step, so the push goes up.",
            picture: (
              <Scene title="Wrong: the body stands up on the first step" view={[-85, 182]} walls={[[-150, 70]]}>
                <Athlete pose={UPRIGHT} />
                <Mark color={BAD} d={back(upright)} />
              </Scene>
            ),
          },
          right: {
            text: "The chest stays low, so the push goes forward.",
            picture: (
              <Scene title="Right: the chest stays low" view={[-85, 182]} walls={[[-150, 70]]}>
                <Athlete pose={OUT} />
                <Mark d={back(out)} />
              </Scene>
            ),
          },
        },
        {
          wrong: { text: "The hips stay back, so the push is weak.", picture: <BentBody /> },
          right: { text: "Head, hips and heel make one straight line.", picture: <StraightBody /> },
        },
      ]}
      fixes={[
        ["The hands slide or the arms bend", "Spread your fingers and lock your elbows. Push through the whole hand."],
        ["The hips jump when you change legs", "Make the change smaller. Keep your hips still."],
        ["The knee stays low", "Drive the knee to the wall, then to the space in front of you."],
        ["The first step is very long", "Put the foot down under your hip. A short step pushes better."],
        ["You wait too long after the wall", "Turn, lean and go in 2 or 3 seconds, while you still feel the push."],
      ]}
      coach={{
        views: [
          [
            "At the wall",
            [
              "Do the ear, shoulder, hip and heel make one line?",
              "Is the leg that stands long, with the heel up?",
              "Does the line stay the same when the legs change?",
            ],
          ],
          [
            "In the 3 steps",
            [
              "Is the lean the same as at the wall?",
              "Does the knee drive forward, not up?",
              "Does each foot land under or behind the hip?",
            ],
          ],
        ],
        note: "Stand at the side. Compare the lean at the wall with the lean in step one. If they are not the same, go back to the wall.",
      }}
      muscles={{
        list: [
          ["Bottom and back of the thigh", "push you forward."],
          ["Front of the hip", "drives the knee."],
          ["Front of the shin", "pulls the toes up."],
          ["Calf", "gives the last push."],
          ["Belly and back", "keep the body in one line."],
        ],
        picture: <Muscles pose={swap(OUT)} />,
      }}
      levels={{
        list: [
          ["Wall hold", "Lean on both feet for 20 s."],
          ["Wall-lean knee drive", "One knee up, hold for 2 s."],
          ["Fast switches", "Change legs 5 times at the wall."],
          ["Wall, then 3 steps", "This page."],
          ["Wall, then 10 m", "5 pushes, then sprint 10 m."],
          ["Falling start", "No wall: lean, fall and sprint."],
        ],
        here: 3,
        note: "Go up one level when your lean stays the same from the wall to step three, in all 3 sets.",
      }}
      stop="Stop if you feel pain. Do not run at the wall, and keep people out of your way. If your wrists hurt, put your forearms on the wall. If the calf or the tendon above the heel hurts (the strong cord at the back of the ankle), stop for the day."
    />
  );
}
