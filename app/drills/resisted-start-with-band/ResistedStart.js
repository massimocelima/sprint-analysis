"use client";

import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, Muscles, pose, Scene, swap, Words } from "../Picture";

const SET = pose(42, [10, -65, 40], [38, -18, 88], 34, -56); // one foot in front, ready to go
const PUSH = pose(43, [-40, -42, 40], [68, -40, 78], 62, -34);
const LAND = pose(36, [19, -30, 76], [26, -80, 14], 0, 40);
const UPRIGHT = pose(-3, [-18, -36, 46], [54, -20, 94], 40, -48);
const REACH = pose(16, [44, 10, 106], [-18, -58, 24], -30, 44);
// The partner leans back a little and holds the band with both hands.
const HOLD = { lean: -10, near: { leg: [26, 6, 92], arm: [42, 76] }, far: { leg: [8, -18, 84], arm: [48, 80] } };

const push = joints(PUSH);
const land = joints(LAND);
const reach = joints(REACH);
const upright = joints(UPRIGHT);
const back = ({ hip, head }) => `M${hip.x - 17},${hip.y - 12} L${head.x - 17},${head.y - 4}`;

// An athlete with a band around the waist. partner: where the partner stands; with none, the band goes out of the picture.
function Banded({ pose: p, x = 0, partner, opacity }) {
  const { hip } = joints(p, x);
  const lean = (p.lean * Math.PI) / 180;
  const [sin, cos] = [Math.sin(lean), Math.cos(lean)];
  const on = (side) => `${hip.x + 7 * sin + side * 11 * cos},${hip.y - 7 * cos + side * 11 * sin}`;
  const hand = partner == null ? { x: x - 220, y: hip.y + 4 } : joints(HOLD, partner).near.hand;
  return (
    <g opacity={opacity}>
      {partner != null && <Athlete pose={HOLD} x={partner} opacity={0.6} />}
      <Athlete pose={p} x={x} />
      <path
        d={`M${hand.x},${hand.y} L${on(-1)} L${on(1)}`}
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
  <Scene view={[-190, 280]}>
    <Banded pose={PUSH} partner={-140} />
  </Scene>
);

export default function ResistedStart() {
  return (
    <Drill
      name="Resisted start with band"
      intro="Start and run 8 m while a light band pulls you back a little. The band holds you in a good lean and makes you push the ground back with each step."
      hero={
        <Scene
          title="A partner holds a band around the athlete's waist. The athlete leans, then pushes forward"
          view={[-40, 640]}
        >
          <Banded pose={SET} x={160} partner={15} opacity={0.5} />
          <Banded pose={PUSH} x={490} partner={325} />
        </Scene>
      }
      facts={{
        need: "A light band, a partner",
        amount: "4 times 8 m",
        rest: "Walk back, 60 s",
        speed: "Full effort, short steps",
      }}
      why="In the first steps you must push the ground back, not down. With a band, a bad push does not move you. So your body learns to lean and to push in the right direction."
      when="After the warm-up and before your free sprints, while your legs are fresh. It is hard work, so do it on 1 or 2 days a week."
      know="After the last run, take the band off and do 2 free starts of 10 m. They often feel light and fast. That is where you use what you learned."
      setup={{
        list: [
          "Put the band around your waist, on the hip bones. Not on the belly.",
          "Your partner stands 1 to 2 m behind you and holds the band with both hands.",
          "No partner? Fix the band low on a strong post. Test it with a hard pull first.",
          "A fixed band pulls harder with each metre. Use a long one, or do only 3 to 4 steps.",
          "Look at the band before you start. Do not use it if it has a cut or a crack.",
        ],
        caption: "How strong the band is",
        table: [
          ["You learn the drill", "Very light"],
          ["Most athletes", "Light"],
          ["Strong athletes, good form", "Light to middle"],
        ],
        note: "The band is too strong if your steps stop, if you stand up, or if your hips go back.",
        picture: (
          <Scene
            title="From the side: the partner stands 1 to 2 metres behind the athlete and holds the band"
            view={[-60, 330]}
          >
            <Banded pose={SET} x={160} partner={0} />
            <Mark arrow d="M80,12 H120" />
            <Mark arrow d="M80,12 H42" />
            <Words x={80} y={4} anchor="middle">
              1 to 2 m
            </Words>
            <Mark arrow d="M200,12 H262" />
            <Words x={206} y={4}>
              Run 8 m
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Get set",
          text: "Put one foot in front and bend both knees. Your partner pulls the band tight. Lean forward into the band, with your weight on the front foot.",
          picture: (
            <Scene title="The athlete leans into the tight band with one foot in front" view={[-110, 220]}>
              <Banded pose={SET} />
              <Words x={-46} y={-102} anchor="end">
                Tight band
              </Words>
            </Scene>
          ),
        },
        {
          name: "Push the ground back",
          text: "Push hard with the front foot and drive the other knee forward. Your body makes one line, from your head to the foot that pushes. Swing the arms with force.",
          picture: (
            <Scene title="The back leg is long and pushes the ground back" view={[-115, 220]}>
              <Banded pose={PUSH} />
              <Mark arrow d={`M${push.near.ankle.x - 12},-14 l-30,11`} />
              <Words x={push.near.ankle.x - 20} y={-26} anchor="end">
                Push
              </Words>
            </Scene>
          ),
        },
        {
          name: "Short first steps",
          text: "Put the foot down under your hip or a little behind it. Do not reach forward. Land on the front part of the foot. This is the most important step.",
          picture: (
            <Scene title="The foot lands below the hip" view={[-100, 220]}>
              <Banded pose={LAND} />
              <Mark d={`M0,${land.hip.y + 8} L0,4`} />
              <circle cx={land.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={34} y={-38}>
                Under your hip
              </Words>
            </Scene>
          ),
        },
        {
          name: "Keep the lean",
          text: "Let the band hold you, and keep the chest low. Lean from the ankles, not from the hips. Keep the same lean for the first 4 or 5 steps, then come up slowly.",
          picture: (
            <Scene title="The body keeps the same lean on the next step" view={[-115, 220]}>
              <Banded pose={swap(PUSH)} />
              <Mark d={back(push)} />
              <Words x={-18} y={-122} anchor="end">
                Same lean
              </Words>
            </Scene>
          ),
        },
        {
          name: "The partner follows",
          text: "The partner walks or jogs behind and keeps the pull light and even. No sudden pull, and never let go. After 8 m, both slow down together. Then walk back.",
          picture: (
            <Scene title="The partner follows the athlete and keeps the band tight" view={[-185, 250]}>
              <Banded pose={PUSH} partner={-112} />
              <Mark arrow d="M-30,13 h46" />
              <Words x={-36} y={17} anchor="end">
                Follow
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Lean in. Push back. Short steps."
      compare={[
        {
          wrong: {
            text: "The body stands up, so the band pulls you back.",
            picture: (
              <Scene title="Wrong: the body is upright" view={[-80, 170]}>
                <Banded pose={UPRIGHT} />
                <Mark color={BAD} d={back(upright)} />
              </Scene>
            ),
          },
          right: {
            text: "The body leans into the band in one line.",
            picture: (
              <Scene title="Right: the body leans into the band" view={[-80, 170]}>
                <Banded pose={PUSH} />
                <Mark d={back(push)} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The first step is long and the foot lands in front.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" view={[-72, 170]}>
                <Banded pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 8} L0,6`} />
                <Mark color={BAD} arrow d={`M2,12 L${reach.near.ankle.x - 8},12`} />
              </Scene>
            ),
          },
          right: {
            text: "The first step is short and lands under the hip.",
            picture: (
              <Scene title="Right: the foot lands below the hip" view={[-72, 170]}>
                <Banded pose={LAND} />
                <Mark d={`M0,${land.hip.y + 8} L0,6`} />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["The band pulls the hips back and you bend in the middle", "Use a lighter band. Push your hips forward."],
        ["The band slides up", "Put it on the hip bones, over a shirt that is tucked in."],
        ["The steps are slow and heavy", "Use a lighter band. You must still move like in a sprint."],
        ["The pull comes and goes", "The partner keeps the arms still and follows at the same speed."],
        ["The head looks up", "Look at the ground 2 to 3 m ahead."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Do the head, hips and back foot make one line?",
              "Does the leg that pushes get long?",
              "Does each foot land under or behind the hip?",
            ],
          ],
          [
            "From behind",
            [
              "Does the athlete run straight, with no pull to one side?",
              "Do the hips stay level?",
              "Do the knees go forward, not out to the side?",
            ],
          ],
        ],
        note: "Look at the form, not at the band. If the form gets worse, the band is too strong. Compare the last run with the first free start.",
      }}
      muscles={{
        list: [
          ["Bottom and back of the thigh", "push you forward against the band."],
          ["Front of the hip", "drives the knee forward."],
          ["Front of the shin", "pulls the toes up."],
          ["Calf", "gives the last push."],
          ["Belly and back", "hold the lean against the pull."],
        ],
        picture: <Muscles pose={swap(PUSH)} />,
      }}
      levels={{
        list: [
          ["Wall-lean knee drive", "Learn the lean at a wall."],
          ["March with band", "Walk 8 m with high knees and a light pull."],
          ["Falling start", "No band: lean, fall and run."],
          ["Start with band", "This page."],
          ["Band, then free", "1 run with the band, 1 without it."],
          ["Sled sprints", "Pull a light sled for 10 to 15 m."],
        ],
        here: 3,
        note: "Go up one level when you can do 4 runs with the same lean, and no step lands in front of your hip.",
      }}
      stop="Stop if you feel pain. If your lower back hurts, or if you feel a pull at the back of the thigh, stop for the day. A band that breaks or comes loose can hit people hard. So check it each time, do not stretch it too far, and never let go of a tight band."
    />
  );
}
