"use client";

import Drill from "../Drill";
import { Athlete, BAD, FromAbove, joints, Mark, MARK, Muscles, pose, Scene, swap, Words } from "../Picture";

const STAND = pose(1, [1, -1, 90], [4, -4, 90], -14, 4);
const UP = pose(3, [88, 0, 104], [1, -4, 88], -44, 36); // knee high, the other foot on the ground
const HOP = { ...pose(3, [90, 0, 104], [10, -14, 58], -46, 38), up: 4 };
const DOWN = pose(4, [12, -5, 87], [12, -62, 34], 4, -6);
const REACH = pose(-5, [38, 22, 116], [-16, -34, 58], -34, 26);
const FLOPPY = pose(-13, [56, -14, 44], [4, -6, 90], -20, 14);

const up = joints(UP);
const hop = joints(HOP);
const down = joints(DOWN);
const reach = joints(REACH);
const floppy = joints(FLOPPY);

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-130, 280]}>
    <Athlete pose={HOP} />
  </Scene>
);

export default function ASkip() {
  return (
    <Drill
      name="A-skip"
      intro="Skip forward and lift one knee on each skip. It teaches your legs to lift the knee and then snap the foot down under your hip, with a quick rhythm."
      hero={
        <Scene title="An athlete skips forward: knee up, foot down, then the other knee up" view={[-45, 640]}>
          <Athlete pose={STAND} opacity={0.35} />
          <Athlete pose={HOP} x={130} opacity={0.5} />
          <Athlete pose={DOWN} x={260} opacity={0.65} />
          <Athlete pose={swap(HOP)} x={385} opacity={0.8} />
          <Athlete pose={HOP} x={515} />
        </Scene>
      }
      facts={{
        need: "15 to 20 m of flat ground",
        amount: "3 times 20 m",
        rest: "Walk back, 45 to 60 s",
        speed: "Easy, with a quick rhythm",
      }}
      why="When you sprint, the knee goes up and then the foot hits the ground under you. The A-skip has the same movement, but slower. So you have time to do it well."
      when="At the end of the warm-up and before the sprints. It is light work, so you can do it on each training day."
      know="You go forward slowly, and that is correct. Do not try to skip far or high. A good A-skip sounds even: tap-tap, tap-tap."
      setup={{
        list: [
          "Find 15 to 20 m of flat ground that is not wet.",
          "Grass or a running track is better than a hard road.",
          "You do not need hurdles or cones.",
          "Learn the step first: step and hop on the left foot, then step and hop on the right foot.",
        ],
        caption: "How far each time",
        table: [
          ["You learn the skip", "10 m"],
          ["Most athletes", "15 to 20 m"],
          ["You skip well", "20 to 30 m"],
        ],
        note: "Stop when the rhythm breaks. A short, good skip is better than a long, bad one.",
        picture: (
          <FromAbove
            title="From above: the left foot lands two times, then the right foot lands two times"
            feet={[
              [40, "Left"],
              [80, "Left"],
              [150, "Right"],
              [190, "Right"],
              [260, "Left"],
              [300, "Left"],
            ]}
            gap={[40, 80, "Small hop, same foot"]}
            go="Skip this way"
          />
        ),
      }}
      steps={[
        {
          name: "Stand tall",
          text: "Keep your hips high and your back straight. Bend your elbows 90°. Look straight ahead. Stand on the front part of your feet.",
          picture: (
            <Scene title="The athlete stands straight" view={[-100, 220]}>
              <Mark d={`M-24,${joints(STAND).head.y - 8} L-24,-4`} />
              <Words x={-31} y={joints(STAND).hip.y - 14} anchor="end">
                Tall
              </Words>
              <Athlete pose={STAND} />
            </Scene>
          ),
        },
        {
          name: "Knee up, toes up",
          text: "Lift one knee to the height of your hip. Pull the toes up to your shin. Keep the foot below the knee. The arm on the other side swings forward.",
          picture: (
            <Scene title="One knee is as high as the hip and the toes point up" view={[-85, 220]}>
              <Mark d={`M-22,${up.hip.y} L92,${up.hip.y}`} />
              <Words x={60} y={up.hip.y - 7}>
                Hip height
              </Words>
              <Athlete pose={UP} />
              <Mark arrow d={`M${up.near.sole[1].x + 11},${up.near.sole[1].y + 9} q7,-9 2,-20`} />
              <Words x={up.near.sole[1].x + 23} y={up.near.sole[1].y + 2}>
                Toes up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Small hop",
          text: "At the same time, do a small hop on the leg that stands. Push from the ankle and keep that leg almost straight. The hop is low: only a few centimetres.",
          picture: (
            <Scene title="The athlete hops a few centimetres on one leg with the other knee up" view={[-85, 220]}>
              <Athlete pose={HOP} />
              <Mark arrow d={`M-34,4 V${hop.far.ankle.y - 12}`} />
              <Words x={-41} y={-16} anchor="end">
                Low
              </Words>
              <Words x={-41} y={-3} anchor="end">
                hop
              </Words>
            </Scene>
          ),
        },
        {
          name: "Snap the foot down",
          text: "Push the lifted foot down fast, to the ground right below your hip. Land on the front part of the foot with a stiff ankle. This is the most important step.",
          picture: (
            <Scene title="The foot lands below the hip" view={[-90, 220]}>
              <Athlete pose={DOWN} />
              <Mark d={`M${down.hip.x},${down.hip.y + 4} L${down.hip.x},4`} />
              <circle cx={down.near.ankle.x + 6} cy={2} r={16} fill="none" stroke={MARK} strokeWidth={2} />
              <Mark arrow d={`M46,${down.hip.y + 12} q9,26 -10,50`} />
              <Words x={54} y={-50}>
                Fast down
              </Words>
            </Scene>
          ),
        },
        {
          name: "Change legs",
          text: "Now hop on the foot that landed, and lift the other knee. Go on: step-hop, step-hop. Keep each skip the same. Swing the arms from hip to chin.",
          picture: (
            <Scene title="The other knee comes up with the next hop" view={[-85, 220]}>
              <Athlete pose={swap(HOP)} />
              <Mark arrow d="M62,-150 L112,-150" />
              <Words x={62} y={-158}>
                Next leg
              </Words>
            </Scene>
          ),
        },
      ]}
      say="Knee up. Snap down. Tap-tap, tap-tap."
      compare={[
        {
          wrong: {
            text: "The foot reaches out and lands in front of you.",
            picture: (
              <Scene title="Wrong: the foot lands far in front of the hip" view={[-75, 170]}>
                <Athlete pose={REACH} />
                <Mark color={BAD} d={`M0,${reach.hip.y + 4} L0,6`} />
                <Mark color={BAD} arrow d={`M2,12 L${reach.near.ankle.x - 8},12`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot comes down below the hip.",
            picture: (
              <Scene title="Right: the foot lands below the hip" view={[-75, 170]}>
                <Athlete pose={DOWN} />
                <Mark d={`M0,${down.hip.y + 4} L0,6`} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The body leans back and the toes hang down.",
            picture: (
              <Scene title="Wrong: the body leans back and the toes hang down" view={[-75, 170]}>
                <Athlete pose={FLOPPY} />
                <Mark color={BAD} d={`M-16,${floppy.hip.y} L${floppy.head.x - 17},${floppy.head.y}`} />
                <circle
                  cx={floppy.near.ankle.x + 6}
                  cy={floppy.near.ankle.y + 8}
                  r={17}
                  fill="none"
                  stroke={BAD}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
          right: {
            text: "The body is tall and the toes are up.",
            picture: (
              <Scene title="Right: the body is tall and the toes are up" view={[-75, 170]}>
                <Athlete pose={UP} />
                <Mark d={`M-17,${up.hip.y} L${up.head.x - 17},${up.head.y}`} />
                <circle
                  cx={up.near.ankle.x + 6}
                  cy={up.near.ankle.y + 2}
                  r={17}
                  fill="none"
                  stroke={MARK}
                  strokeWidth={2}
                />
              </Scene>
            ),
          },
        },
      ]}
      fixes={[
        ["You lose the rhythm", "Go back to the A-march: the same movement, but you walk. Then add the hop."],
        ["You hop too high or too far", "Think: quick feet. Go only a small way forward with each skip."],
        ["The foot falls down slowly", "Push it down. Try to hear a short, sharp tap."],
        ["The knee stays low", "Lift it as if you step over the opposite knee."],
        ["The arms stop", "Say the rhythm with your arms: hip to chin, hip to chin."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the foot land below the hip?",
              "Does the knee come up to the hip, with the toes up?",
              "Is the leg that hops almost straight?",
            ],
          ],
          [
            "From the front",
            [
              "Do the knees go straight up, not out to the side?",
              "Do the hips stay level?",
              "Is the skip the same on the left and the right?",
            ],
          ],
        ],
        note: "Listen too. The sound must be even and short. When the sound is good, look at the knee and the toes.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "lifts the knee."],
          ["Front of the shin", "pulls the toes up."],
          ["Bottom and back of the thigh", "snap the foot down."],
          ["Calf", "does the small hop and keeps the ankle stiff."],
          ["Belly and back", "keep the body tall."],
        ],
        picture: <Muscles pose={UP} />,
      }}
      levels={{
        list: [
          ["A-march", "The same movement, but you walk."],
          ["March and hop", "Walk 2 steps, then do 1 skip."],
          ["A-skip", "This page."],
          ["Quick A-skip", "The same skip with a faster rhythm."],
          ["A-run", "Run with high knees and quick feet."],
          ["A-skip to sprint", "Skip 10 m, then run 20 m."],
        ],
        here: 2,
        note: "Go up one level when you can skip 20 m, 3 times, with the same rhythm and with each foot below the hip.",
      }}
      stop="Stop if you feel pain. The hops put a load on the calf and on the tendon above the heel (the strong cord at the back of the ankle). If that part hurts, do the A-march, with no hop. If the pain stays, stop and see a physio."
    />
  );
}
