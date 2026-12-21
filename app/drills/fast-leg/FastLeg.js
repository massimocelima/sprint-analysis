"use client";

import { Muscles } from "../../strength/Figure";
import Drill from "../Drill";
import { Athlete, BAD, joints, Mark, MARK, pose, Scene, Words } from "../Picture";

// The near leg is the fast leg: it folds, comes over the other knee, and strikes down under the hip.
const JOG = pose(4, [18, -34, 82], [-16, -30, 70], -22, 20); // an easy jog
const FOLD = pose(4, [46, -108, 40], [-4, -8, 86], -36, 30); // the heel comes up under the hip
const KNEE = pose(4, [86, 4, 104], [-4, -8, 86], -44, 36); // the knee is up, the foot over the other knee
const STRIKE = pose(4, [10, -4, 88], [-30, -64, 50], 22, -26); // the foot strikes down under the hip
const REACH = pose(-6, [40, 32, 120], [-14, -24, 66], -36, 30); // wrong: the foot kicks out in front
const BACK = pose(6, [-36, -64, 40], [10, -6, 88], 28, -30); // wrong: the heel swings low and long behind

const fold = joints(FOLD);
const knee = joints(KNEE);
const strike = joints(STRIKE);
const reach = joints(REACH);
const back = joints(BACK);
const VIEW = { view: [-100, 220] };
const PAIR = { view: [-80, 170] };

// The picture in the list of drills.
export const Cover = () => (
  <Scene view={[-140, 280]}>
    <Athlete pose={KNEE} />
  </Scene>
);

export default function FastLeg() {
  return (
    <Drill
      name="Fast leg"
      intro="Jog, and every third step one leg does a fast sprint cycle: heel up, knee up, then strike down under the hip. It teaches quick leg turnover."
      hero={
        <Scene title="An athlete jogs, then one leg folds, comes up and strikes down fast" view={[-60, 640]} top={210}>
          <Athlete pose={JOG} opacity={0.4} />
          <Athlete pose={FOLD} x={150} opacity={0.6} />
          <Athlete pose={KNEE} x={300} opacity={0.8} />
          <Athlete pose={STRIKE} x={460} />
        </Scene>
      }
      facts={{
        need: "20 to 30 m of flat ground",
        amount: "4 times 20 m, each leg",
        rest: "Walk back",
        speed: "Jog, with one fast leg",
      }}
      why="At top speed the legs must turn over fast. Here the jog is easy, so you can put all your attention on one quick cycle at a time: the heel comes up under the hip, the knee comes up, and the foot strikes down under you."
      when="After the warm-up and the A-skips, before the sprints. 2 days a week."
      know="First learn the A-skip. Keep the jog easy: the fast leg is the drill, not the jog. Do it with the left leg, then with the right leg."
      setup={{
        list: [
          "Use grass or a running track.",
          "Put a cone at the start and one 20 m on.",
          "Count in your head: jog, jog, fast. Jog, jog, fast.",
        ],
        caption: "How to build it",
        table: [
          ["You learn it", "Walk, and every third step one fast leg"],
          ["Most athletes", "Jog, every third step"],
          ["Strong athletes", "Jog, every second step, then both legs"],
        ],
        note: "Speed comes from the fast leg, not from the jog.",
        picture: (
          <Scene title="Jog from one cone to the other, 20 m apart" view={[-60, 460]} top={210} lines={[-35, 345]}>
            <Athlete pose={JOG} x={60} opacity={0.6} />
            <Athlete pose={KNEE} x={210} />
            <Words x={-48} y={-190}>
              Start
            </Words>
            <Words x={390} y={-190} anchor="end">
              20 m
            </Words>
          </Scene>
        ),
      }}
      steps={[
        {
          name: "Jog easy",
          text: "Jog with short, relaxed steps. Stand tall and look ahead. Count: jog, jog.",
          picture: (
            <Scene title="The athlete jogs" {...VIEW}>
              <Athlete pose={JOG} />
            </Scene>
          ),
        },
        {
          name: "Heel up under the hip",
          text: "On the third step, pull the heel of one leg up fast, under the hip. Do not let it swing out behind you.",
          picture: (
            <Scene title="The heel comes up under the hip" {...VIEW}>
              <Athlete pose={FOLD} />
              <circle cx={fold.near.ankle.x} cy={fold.near.ankle.y} r={14} fill="none" stroke={MARK} strokeWidth={2} />
              <Words x={-94} y={-122}>
                Heel up
              </Words>
            </Scene>
          ),
        },
        {
          name: "Step over the knee",
          text: "Bring the knee up in front, with the foot over the other knee. Pull the toes up.",
          picture: (
            <Scene title="The knee comes up and the foot steps over the other knee" {...VIEW}>
              <Athlete pose={KNEE} />
              <Mark arrow d={`M${knee.near.ankle.x - 24},${knee.near.ankle.y + 30} q10,-20 22,-26`} />
            </Scene>
          ),
        },
        {
          name: "Strike down",
          text: "Drive the foot down and back, fast. It lands on the ball of the foot, under the hip.",
          picture: (
            <Scene title="The foot strikes down under the hip" {...VIEW}>
              <Athlete pose={STRIKE} />
              <Mark d={`M0,${strike.hip.y + 8} V4`} />
              <circle cx={strike.near.ankle.x + 6} cy={1} r={16} fill="none" stroke={MARK} strokeWidth={2} />
            </Scene>
          ),
        },
        {
          name: "Jog on",
          text: "Jog 2 easy steps, then do the fast leg again. When you can, use the other leg too.",
          picture: (
            <Scene title="The athlete jogs on" {...VIEW}>
              <Athlete pose={JOG} />
            </Scene>
          ),
        },
      ]}
      say="Heel up. Knee up. Strike down."
      compare={[
        {
          wrong: {
            text: "The foot kicks out in front, so it lands far ahead and brakes.",
            picture: (
              <Scene title="Wrong: the foot kicks out in front" {...PAIR}>
                <Athlete pose={REACH} />
                <Mark color={BAD} arrow d={`M0,${reach.near.ankle.y - 14} H${reach.near.ankle.x - 8}`} />
              </Scene>
            ),
          },
          right: {
            text: "The foot comes over the other knee, then strikes down.",
            picture: (
              <Scene title="Right: the foot comes over the other knee" {...PAIR}>
                <Athlete pose={KNEE} />
              </Scene>
            ),
          },
        },
        {
          wrong: {
            text: "The heel swings low and long behind the body. That is slow.",
            picture: (
              <Scene title="Wrong: the heel swings low behind the body" {...PAIR}>
                <Athlete pose={BACK} />
                <circle cx={back.near.ankle.x} cy={back.near.ankle.y} r={14} fill="none" stroke={BAD} strokeWidth={2} />
              </Scene>
            ),
          },
          right: {
            text: "The heel comes up short, under the hip.",
            picture: (
              <Scene title="Right: the heel comes up under the hip" {...PAIR}>
                <Athlete pose={FOLD} />
                <circle
                  cx={fold.near.ankle.x}
                  cy={fold.near.ankle.y}
                  r={14}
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
        ["The fast leg is slow", "Make the jog slower. Think only about the one fast leg."],
        ["The foot kicks out in front", "Strike down sooner. Think: down and back, under the hip."],
        ["You lose the rhythm", "Count out loud: jog, jog, fast."],
        ["You lean back", "Stand tall, hips forward. Look ahead."],
        ["You land on the heel", "Pull the toes up in the air, and land on the ball of the foot."],
      ]}
      coach={{
        views: [
          [
            "From the side",
            [
              "Does the heel come up under the hip, not behind it?",
              "Does the foot come over the other knee?",
              "Does the foot land under the hip?",
            ],
          ],
          [
            "From the front",
            [
              "Does the knee come up straight forward, not across?",
              "Is the fast leg the same on the left and the right?",
              "Do the arms swing forward and back?",
            ],
          ],
        ],
        note: "Look at the heel first. If it swings out behind, slow down until it comes up under the hip.",
      }}
      muscles={{
        list: [
          ["Front of the hip", "pulls the knee up fast."],
          ["Back of the thigh", "folds the leg and pulls the foot down and back."],
          ["Bottom", "drives the leg down."],
          ["Calf", "keeps the ankle stiff as the foot lands."],
        ],
        picture: <Muscles names={["Front of the hip", "Back of the thigh", "Bottom", "Calf"]} />,
      }}
      levels={{
        list: [
          ["A-march", "The same knee lift, but you walk."],
          ["A-skip", "Lift the knee and snap the foot down, with a hop."],
          ["Fast leg", "This page."],
          ["Wicket runs", "Run fast over low hurdles, with one foot in each gap."],
        ],
        here: 2,
        note: "Go up one level when the fast leg is quick and the foot lands under the hip, on both legs.",
      }}
      stop="Stop at once if the back of your thigh (the hamstring) hurts or feels tight. The fast pull down puts a load on it. Do not do it with a sore hamstring."
    />
  );
}
