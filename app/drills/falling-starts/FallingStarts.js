"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, swap, Words } from "../Picture";

const STAND = pose(2, [0, -2, 90], [3, -5, 90], -8, 4);
const LEAN = pose(17, [-17, -17, 78], [-15, -19, 78], -20, -10);
const FALL = pose(31, [-31, -31, 58], [-28, -34, 56], -30, -14);
const PUSH = pose(40, [-38, -40, 42], [70, -38, 80], 62, -36);
const LAND = pose(36, [19, -30, 76], [26, -80, 14], 0, 40);
const BENT = pose(58, [-4, -10, 88], [0, -12, 88], 20, 30);
const REACH = pose(16, [44, 10, 106], [-18, -58, 24], -30, 44);

const lean = joints(LEAN);
const fall = joints(FALL);
const push = joints(PUSH);
const land = joints(LAND);
const bent = joints(BENT);
const reach = joints(REACH);
const back = ({ hip, head }) => `M${hip.x - 17},${hip.y - 6} L${head.x - 17},${head.y - 4}`;
// From the ankle to the head, behind the body.
const long = ({ near, head }) => `M${near.ankle.x - 20},${near.ankle.y} L${head.x - 20},${head.y}`;
const VIEW = { view: [-110, 220] };
const PAIR = { view: [-80, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-150, 280]}>
    <Athlete pose={FALL} />
  </Scene>
);

export default function FallingStarts() {
  return (
    <Drill
      name="Falling starts"
      intro="Stand tall and let your whole body fall forward. When you must step, sprint away. The fall gives you the right lean for free."
      hero={
        <Scene title="An athlete stands, falls forward with a straight body and sprints away" view={[-45, 640]}>
          <Athlete pose={STAND} opacity={0.35} />
          <Athlete pose={LEAN} x={115} opacity={0.5} />
          <Athlete pose={FALL} x={240} opacity={0.65} />
          <Athlete pose={swap(PUSH)} x={375} opacity={0.8} />
          <Athlete pose={PUSH} x={510} />
        </Scene>
      }
      facts={{
        need: "15 to 20 m of flat ground",
        amount: "4 times 10 m",
        rest: "Walk back, 90 s",
        speed: "Full speed after the fall",
      }}
      why="Many athletes stand up too soon in a start. In a fall your body already leans, so you can push back. You learn how a good first step feels."
      when="After the warm-up and the light drills, before your longer sprints. Do it on a fast day, when your legs are fresh."
      know="The fall must come from the ankles. If you bend at the hips, you only bow. A partner can hold your shoulders first, so you learn to trust the lean."
      steps={[
        {
          name: "Stand tall",
          text: "Put your feet under your hips. Make your body tight, from head to heel. Let your arms hang or bend them a little.",
          picture: (
            <Scene title="The athlete stands straight" {...VIEW}>
              <Athlete pose={STAND} />
              <Mark d={long(joints(STAND))} />
              <Words x={-30} y={-110} anchor="end">
                One line
              </Words>
            </Scene>
          ),
        },
        {
          name: "Lean from the ankles",
          text: "Let your whole body go forward like a tree. Your heels come up. Do not bend at the hips.",
          picture: (
            <Scene title="The straight body leans forward from the ankles" {...VIEW}>
              <Athlete pose={LEAN} />
              <Mark d={long(lean)} />
              <Mark arrow d={`M${lean.head.x - 4},${lean.head.y - 24} q22,2 34,18`} />
            </Scene>
          ),
        },
        {
          name: "Wait for the fall",
          text: "Wait until you feel that you must step. Do not step too soon. Keep your belly tight and look at the ground 2 to 3 m ahead.",
          picture: (
            <Scene title="The body falls forward in one straight line" {...VIEW}>
              <Athlete pose={FALL} />
              <Mark d={long(fall)} />
              <Words x={-44} y={-110} anchor="end">
                Wait
              </Words>
            </Scene>
          ),
        },
        {
          name: "Drive out",
          text: "Now push hard with one leg and drive the other knee forward. Swing the arms with force. Push the ground back, not down.",
          picture: (
            <Scene title="One leg pushes back and the other knee drives forward" {...VIEW}>
              <Athlete pose={PUSH} />
              <Mark arrow d={`M${push.near.ankle.x - 12},-14 l-30,11`} />
              <Words x={push.near.ankle.x - 14} y={-28} anchor="end">
                Push
              </Words>
            </Scene>
          ),
        },
        {
          name: "Land under you and go",
          text: "The first foot lands under your hip or a little behind it. Sprint 10 m. Come up slowly, a little with each step.",
          picture: (
            <Scene title="The foot lands below the hip while the body leans" {...VIEW}>
              <Athlete pose={LAND} />
              <Mark d={`M0,${land.hip.y + 8} V4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={26} y={-38}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Fall. Wait. Push back."
      compare={[
        {
          wrong: {
            text: "The body bends at the hips.",
            picture: (
              <Scene title="Wrong: the body bends at the hips" {...PAIR}>
                <Athlete pose={BENT} />
                <Mark
                  color={BAD}
                  d={`M${bent.near.ankle.x - 18},${bent.near.ankle.y} L${bent.hip.x - 20},${bent.hip.y - 6} L${bent.shoulder.x - 14},${bent.shoulder.y - 20}`}
                />
              </Scene>
            ),
          },
          right: {
            text: "One straight line, from head to heel.",
            picture: (
              <Scene title="Right: the body is one straight line" {...PAIR}>
                <Athlete pose={FALL} />
                <Mark d={long(fall)} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The first step is long, so it stops you.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" {...PAIR}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 8} V6`} />
                <Mark color={BAD} arrow d={`M2,12 H${reach.near.ankle.x - 8}`} />
              </Scene>
            ),
          },
          right: {
            text: "The body still leans and the leg pushes back.",
            picture: (
              <Scene title="Right: the body leans and the leg pushes back" {...PAIR}>
                <Athlete pose={PUSH} />
                <Mark d={back(push)} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You step too soon", "Let a partner hold your shoulders. The partner lets go when you lean enough."],
        ["You stand up after 2 steps", "Keep your eyes on the ground 2 to 3 m ahead."],
        ["You jump up at the start", "Think: push back, not up."],
        ["The first steps are very quick but weak", "Push longer. Let the leg get straight behind you."],
        ["You are afraid to fall", "Start with a small lean, and lean more each time."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Is the body one line when it falls?",
              "Does the first foot land under or behind the hip?",
              "Does the body come up slowly, not in one move?",
            ],
          ],
          [
            "From the front",
            [
              "Does the athlete go straight ahead?",
              "Do the knees go forward, not out?",
              "Do the arms stay on their own side?",
            ],
          ],
        ],
        note: "Change the leg that steps first. Then you see if one side pushes better than the other.",
      }}
      muscles={{
        list: [
          ["Bottom", "pushes you forward."],
          ["Front of the thigh", "makes the knee straight in the push."],
          ["Calf", "gives the last push."],
          ["Front of the hip", "drives the knee forward."],
          ["Belly and back", "keep the body in one line."],
        ],
        picture: <Muscles names={["Bottom", "Front of the thigh", "Calf", "Front of the hip", "Belly and back"]} />,
      }}
      levels={{
        list: [
          ["Wall-lean knee drive", "Learn the lean at a wall."],
          ["Held fall", "A partner holds your shoulders, then lets go."],
          ["Falling starts", "This page."],
          ["Fall, then 20 m", "The same start with a longer sprint."],
          ["Two-point start", "Start low, with one foot in front."],
          ["Resisted start with band", "A light band pulls you back."],
        ],
        here: 2,
        note: "Go up one level when you can do 4 starts with a straight body, and no first step lands in front of your hip.",
      }}
      stop="Stop if you feel pain, or a pull at the back of your thigh. This drill is fast. If your hamstring (the muscle at the back of the thigh) is sore, do the wall-lean knee drive instead. Use ground that is dry and not slippery."
    />
  );
}
