"use client";

import {
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  Crosshair,
  Play,
  Square,
  TrafficCone,
  TriangleAlert,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { coachPayload } from "@/lib/coachPayload";
import { boxFor, loadRtmpose, toMediapipe } from "@/lib/rtmpose";
import { analyseOneLeg } from "@/lib/oneLeg";
import { analyseRepeat, REPEAT_METRES } from "@/lib/repeat";
import { analyseBridge } from "@/lib/bridge";
import { analyseLongJump, LONG_JUMP_METRES } from "@/lib/longJump";
import { analyseShot, findKicks, SHOT_METRES, TAP_SECS } from "@/lib/shot";
import { posesOf } from "@/lib/correctPose";
import { drawSkeleton, SIDE_COLOUR } from "@/lib/skeleton";
import {
  dropMoments,
  flyingMoments,
  hopMoments,
  jumpMoments,
  bridgeMoments,
  longJumpMoments,
  keyMoments,
  oneLegMoments,
  shotMoments,
  turnMoments,
} from "@/lib/moments";
import { analyse } from "@/lib/sprint";
import { rateSprint } from "@/lib/sprintTargets";
import { analyseDrop } from "@/lib/drop";
import { analyseFlying, FLYING_METRES } from "@/lib/flying";
import { analyseHops } from "@/lib/hop";
import { analyseJump } from "@/lib/jump";
import { withSessions } from "@/lib/planning";
import { analyseSplits, SPLIT_METRES } from "@/lib/splits";
import {
  addDrop,
  addFlying,
  addHop,
  addJump,
  addBridge,
  addRepeat,
  addLongJump,
  addOneLeg,
  addShot,
  addRecording,
  addSplits,
  addTurn,
  listDrops,
  listFlying,
  listHops,
  listJumps,
  listBridges,
  listRepeats,
  listLongJumps,
  listOneLegs,
  listRecordings,
  listShots,
  listTimes,
  listTurns,
  usePrevious,
} from "@/lib/store";
import { analyseTurn, TURN_METRES } from "@/lib/turn";
import { analysisSpeed } from "@/lib/analysisSpeed";
import { MIN_FPS, bodySize, gapsIn, videoProblems } from "@/lib/videoCheck";
import { card, DropZone, PageHeader } from "../../bits";
import { useProfiles } from "../../CurrentProfile";
import DropResult from "../../drops/DropResult";
import SetupDrop from "../../drops/SetupDrop";
import FlyingResult from "../../flying/FlyingResult";
import SetupFlying from "../../flying/SetupFlying";
import HopResult from "../../hops/HopResult";
import SetupHop from "../../hops/SetupHop";
import SetupShot from "../../shots/SetupShot";
import ShotResult from "../../shots/ShotResult";
import RepeatResult from "../../repeats/RepeatResult";
import SetupRepeat from "../../repeats/SetupRepeat";
import BridgeResult from "../../bridge/BridgeResult";
import SetupBridge from "../../bridge/SetupBridge";
import LongJumpResult from "../../long-jump/LongJumpResult";
import SetupLongJump from "../../long-jump/SetupLongJump";
import OneLegResult from "../../one-leg/OneLegResult";
import SetupOneLeg from "../../one-leg/SetupOneLeg";
import JumpResult from "../../jumps/JumpResult";
import SetupJump from "../../jumps/SetupJump";
import Runner from "../../Runner";
import SetupTimes from "../../times/SetupTimes";
import SplitsResult from "../../times/SplitsResult";
import Setup505 from "../../turns/Setup505";
import TurnResult from "../../turns/TurnResult";
import Results from "../Results";
import SetupSprint from "../SetupSprint";
import Cones from "./Cones";
import { takePictures } from "./pictures";

// Keep the version in step with @mediapipe/tasks-vision in package.json.
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
// MediaPipe pose models. Full is the default; heavy is more accurate but 3x bigger.
// The default model also finds the athlete for RTMPose.
const MP_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/";
const DEFAULT_MODEL = "mediapipe-full";
const MEDIAPIPE = {
  "mediapipe-heavy": { mb: 31, url: `${MP_URL}pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task` },
  "mediapipe-full": { mb: 9, url: `${MP_URL}pose_landmarker_full/float16/1/pose_landmarker_full.task` },
};

const FILM_TIPS = [
  [
    "Keep the phone still and side-on.",
    "Put it on a tripod or rest it on something, square to the lane at about the 5 m mark. Do not turn the phone to follow the athlete.",
  ],
  [
    "Film on a straight.",
    "On a bend the athlete runs towards or away from the camera, so the angles and step lengths come out wrong.",
  ],
  [
    "Get the whole body in the picture, head to toes, from the start to 10 m.",
    "If the feet go out of the picture, the app cannot see them touch the ground.",
  ],
  [
    "Hold the phone level.",
    "A tilted phone makes the athlete look more or less upright than they are. It can add a few degrees to the torso angle.",
  ],
  [
    "Put one cone at 0 m and one at 10 m.",
    "Measure with a tape. Put both as near to the running line as you can, and start with the front foot at the first cone. Mark them on the video here: then the distances are exact and you get a 10 m time.",
  ],
  [
    "Stand close enough.",
    "Hold the phone sideways and stand only as far back as you need to fit the first 10 m and both cones: about 10 m from the running line. A small figure in a wide picture gives less exact joint positions.",
  ],
  [
    "Film one athlete at a time.",
    "Keep other people out of the picture, most of all near the athlete. Training in pairs is fine, but film a rep where the athlete runs alone.",
  ],
  [
    "Use the normal video mode.",
    "Normal video plays in real time, so every step is timed correctly. Choose 60 fps if your phone has it. If you use slow motion, set the slow-motion factor and keep the whole sprint in the slow part.",
  ],
];

const TURN_TIPS = [
  [
    "Set it up as in the drawing.",
    "Measure 5 m between cone A and cone B with a tape. The line at cone B is the turn line. The player starts 10 m before cone A.",
  ],
  [
    "Keep the phone still and side-on.",
    "Put it on a tripod, level with the middle of the 5 m, square to the lane. Do not turn the phone to follow the player.",
  ],
  [
    "Get both cones and the whole body in the picture.",
    "The hips must pass cone A on the way in and on the way out. Stand only as far back as you need for that.",
  ],
  [
    "Film one turn at a time.",
    "Do a turn on the left foot and a turn on the right foot. Save each one with the foot it turns on.",
  ],
  [
    "Use slow motion if you can.",
    "120 or 240 fps gives more exact times. Set the video speed, and keep the whole run in the slow part.",
  ],
];

const FLYING_TIPS = [
  [
    "Set it up as in the drawing.",
    "Measure 10 m between cone A and cone B with a tape. The player starts 20 to 30 m before cone A.",
  ],
  [
    "Sprint through, do not stop.",
    "The player is at full speed at cone A and keeps sprinting past cone B. Slow down only after it.",
  ],
  [
    "Keep the phone still and side-on.",
    "Put it on a tripod, level with the middle of the 10 m, square to the lane. Do not turn the phone to follow the player.",
  ],
  [
    "Get both cones and the whole body in the picture.",
    "The hips must pass cone A and cone B in the video. Stand only as far back as you need for that.",
  ],
  ["Use slow motion if you can.", "At top speed, 10 m takes about 1 s. 120 or 240 fps gives a more exact time."],
];

const JUMP_TIPS = [
  [
    "Set it up as in the drawing.",
    "Put the phone on a tripod 3 to 4 m in front of the player, at hip height. The player faces the phone.",
  ],
  [
    "Keep the feet in the picture all the time.",
    "The app times the feet off the ground and checks the knees. Leave space above the head for the jump.",
  ],
  [
    "Hands on hips, then jump.",
    "Stand still for 1 s before each jump. Dip fast and jump straight up as high as you can. Keep the hands on the hips.",
  ],
  [
    "Land with straight legs, on the same spot.",
    "Bent legs at the landing make the time in the air longer, so the jump looks higher than it was.",
  ],
  ["Do 3 jumps in one video.", "Rest a few seconds between them. The app finds each jump and keeps the best one."],
  ["Use slow motion if you can.", "120 or 240 fps gives a more exact height. Set the video speed."],
];

const LONG_JUMP_TIPS = [
  [
    "First: warm up, and use a floor that does not slip.",
    "Do it only when the athlete lands well from a small jump, with no pain. Grass, sand or a mat is softer than a hard floor.",
  ],
  [
    "Set it up as in the drawing.",
    "Put 2 marks 3 m apart on the jump line. Measure with a tape. Use tape or chalk on a hard floor, and flat cones on grass.",
  ],
  [
    "Put the phone side-on.",
    "Use a tripod, 5 to 6 m from the line, square to it, at hip height. Hold the phone sideways and level. Get both marks and the whole body in the picture, also in the air.",
  ],
  [
    "Stand with the toes at the start mark, still for 1 s.",
    "Put the feet next to each other, as wide as the hips. Do not take a step before the jump.",
  ],
  [
    "Swing the arms and jump to the front, as far as you can.",
    "Push off with two feet and land on two feet. Bend the knees at the landing.",
  ],
  ["Hold the landing for 1 s.", "Do not fall back and do not step back: the heels must stay where they land."],
  ["Do 3 jumps in one video.", "Rest 1 minute between them. The app finds each jump and keeps the longest one."],
  [
    "Check the app with a tape the first time.",
    "Measure one jump from the start mark to the nearest heel. The two numbers must be near each other.",
  ],
];

const DROP_TIPS = [
  [
    "First: is this test safe for the athlete?",
    "Do it only when the athlete lands well from a normal jump, with no pain. Use a 15 or 20 cm box for young or new athletes. Stand the box on a floor that does not slip.",
  ],
  [
    "Set it up as in the drawing.",
    "Put the phone on a tripod 3 to 4 m in front of the landing, at hip height. Keep the box, the feet and the head in the picture all the time.",
  ],
  [
    "Stand still on the box for 1 s, hands on hips.",
    "Then step off with one foot. Do not jump up from the box, and do not step down: just drop.",
  ],
  [
    "Land on two feet and jump at once.",
    "Think of a hot floor: get off it fast, and jump as high as you can. Do not sink into a squat.",
  ],
  [
    "Land with straight legs, then stand still for 1 s.",
    "Bent legs at the last landing make the jump look higher than it was.",
  ],
  ["Do 3 drops in one video.", "Rest between them. The app finds each drop and keeps the one with the best RSI."],
  [
    "Use slow motion: 120 or 240 fps.",
    "The feet are on the floor for only about 0.2 s, so a normal video is too rough. Set the video speed.",
  ],
];

const ONE_LEG_TIPS = [
  [
    "First: is this test safe for the athlete?",
    "Do it only when the athlete lands well on two legs, with no pain. Warm up, and use a floor that does not slip.",
  ],
  [
    "Set it up as in the drawing.",
    "Put the phone on a tripod 3 to 4 m in front of the player, at hip height. Keep the phone level, and keep the feet and the head in the picture.",
  ],
  ["Stand on two feet for 2 s first.", "The app uses this to see if the phone is a little tilted."],
  [
    "Do 3 jumps on the left leg.",
    "Hands on hips. Lift the other foot clearly off the floor, behind you. Dip, and jump as high as you can, with no swing of the free leg.",
  ],
  ["Land on the same leg, and hold still for 2 s.", "Then rest for some seconds on two feet, and do the next jump."],
  ["Then do 3 jumps on the right leg, in the same video.", "Use the same shoes and the same floor each time."],
  [
    "Use slow motion if you can: 120 or 240 fps.",
    "The time in the air is short, so more pictures give a better height. Set the video speed.",
  ],
];

const REPEAT_TIPS = [
  [
    "First: warm up well, and run 2 or 3 fast sprints. Then rest 5 minutes.",
    "This test is very hard. Do it on a day with fresh legs, not on the day before a game, and stop if something hurts.",
  ],
  [
    "Set it up as in the drawing.",
    "Put 2 cones 30 m apart. Measure with a tape. Leave 10 m free after each cone to slow down.",
  ],
  [
    "Keep the phone still and side-on.",
    "Use a tripod, about 25 m back, level with the middle. Hold the phone sideways. Get both cones in the picture, and no other people between them.",
  ],
  [
    "Stand with the front foot at cone A, and sprint past cone B.",
    "Slow down only after the cone. Then walk back to cone B and get ready for the other way.",
  ],
  [
    "Start a new sprint each 30 s, 6 times.",
    "A friend with a watch counts down the last 3 s. Always use the same rest, or you cannot compare the tests.",
  ],
  [
    "Run each sprint as fast as you can, also the first one.",
    "If you save energy for the end, the speed drop is too small. The app checks this.",
  ],
  [
    "Film all 6 sprints in one normal video.",
    "The video is about 3 minutes long. Do not use slow motion. 4K is best, because the player is small in the picture.",
  ],
];

const BRIDGE_TIPS = [
  [
    "First: warm up, and do not do it with a sore back of the thigh.",
    "Stop if it hurts or if you get a cramp. Do it on a day with no hard sprints before it, and not on the day before a game.",
  ],
  [
    "Set it up as in the drawing.",
    "Use a strong box or bench of about 60 cm that cannot move. Use the same one each time, or you cannot compare the numbers.",
  ],
  [
    "Put the phone side-on.",
    "Use a tripod, 3 m away, as high as the box. Hold the phone sideways. Get the whole body and the box in the picture. The leg that works is nearest to the phone.",
  ],
  [
    "Lie on your back, with one heel on the box.",
    "Bend that knee a little, about 20°. Cross the arms on the chest. Hold the other leg in the air, and do not swing it.",
  ],
  [
    "Push the heel down and lift the hips until the body is one line.",
    "Go down until the bottom just touches the floor, then lift again at once. 1 second up, 1 second down.",
  ],
  ["Do as many as you can.", "Stop when the hips do not come all the way up 2 times. The app counts only the full lifts."],
  [
    "Do 1 leg in one video. Then make a new video for the other leg.",
    "Rest 3 minutes between the legs. Use normal video speed: the lifts are slow, and slow motion only takes longer to analyse.",
  ],
];

const SHOT_TIPS = [
  [
    "First: warm up, and stop if it hurts.",
    "Do easy passes, then harder shots. A hard shot loads the hip, the groin and the back of the thigh.",
  ],
  [
    "Set it up as in the drawing.",
    "Put 2 flat cones 3 m apart, on the line to the goal. Measure with a tape. The ball lies at the first one, and it can go over the second one.",
  ],
  [
    "Put the phone on the side of the kicking foot.",
    "Use a tripod, 7 to 8 m from the line, square to it, about 1 m high. For the other foot, put the phone on the other side.",
  ],
  [
    "Get the last 2 steps, the ball and both flat cones in the picture.",
    "Hold the phone sideways. Do not move it to follow the ball.",
  ],
  [
    "Use slow motion: 240 fps.",
    "The kick takes a tenth of a second, so normal video is too slow. Set the video speed. Use a lot of light, or the ball is a blur.",
  ],
  ["Shoot hard, and straight along the line.", "A shot to the side looks slower than it is."],
  [
    "Do 1 to 3 shots with one foot. Then make a new video for the other foot.",
    "Cut the video to the part with the shots: a long slow-motion video takes many minutes to analyse.",
  ],
  ["After the analysis, tap the ball 2 times for each shot.", "The app stops the video at the right moments."],
];

const HOP_TIPS = [
  [
    "First: is this test safe for the athlete?",
    "Do it only when pogo jumps are easy and the athlete lands well, with no pain. Use a floor that does not slip.",
  ],
  [
    "Set it up as in the drawing.",
    "Put the phone on a tripod 3 to 4 m in front of the player, at hip height. Keep the feet and the head in the picture all the time.",
  ],
  [
    "Stand still for 1 s, hands on hips.",
    "Then do one normal jump, as high as you can. This jump starts the test. It does not count as a hop.",
  ],
  [
    "Do 10 hops with no stop.",
    "Think of a hot floor: get off it fast, and jump as high as you can. Keep the legs nearly straight and stay on one spot.",
  ],
  ["After the last hop, stand still for 1 s.", "The app needs the last landing to measure the last hop."],
  [
    "One set is enough.",
    "If you do more, rest 90 s between them. The app keeps the longest set, and then the best one.",
  ],
  [
    "Use slow motion: 120 or 240 fps.",
    "The feet are on the floor for only about 0.2 s, so a normal video is too rough. Set the video speed.",
  ],
];

const TIMES_TIPS = [
  [
    "Set it up as in the drawing.",
    "Put cones on the running line at 0, 5, 10 and 30 m. Measure with a tape. Start with the front foot at the 0 m cone.",
  ],
  [
    "Keep the phone still and side-on.",
    "Put it on a tripod about 25 m back, level with 15 m, square to the lane. Do not turn the phone to follow the player.",
  ],
  [
    "Get all 4 cones and the whole run in the picture.",
    "Use the normal 1× lens, not the wide lens: the wide lens bends the edges of the picture, so the cones look closer together.",
  ],
  [
    "Film in 4K if you can.",
    "From 25 m away the player is small in the picture. 4K keeps the hips sharp, so the times are more exact.",
  ],
  [
    "Sprint through the 30 m cone.",
    "Slow down only after it. Then mark the 4 cones in order: 0 m, 5 m, 10 m and 30 m.",
  ],
];

// The tests with one side in each video: the words of the choice.
const SIDE_TEXT = {
  505: { label: "Turns on", part: "foot", hint: "The foot that plants at the turn line." },
  shot: { label: "Kicks with", part: "foot", hint: "The phone is on the side of this foot." },
  bridge: { label: "Works with", part: "leg", hint: "The leg with the heel on the box." },
};

// The tests that are not a sprint start: how each one is filmed, measured and saved. noCones: it needs no cones.
// coneNames: more than 2 cones, marked in this order. video: an example on YouTube, as in drills.js.
const TESTS = {
  505: {
    title: "New 505 test",
    text: "Film the 5 m between the cones from the side, with the phone still and the whole body in frame.",
    back: "/turns",
    backText: "Back to the tests",
    how: "How to set up and film the 505",
    Setup: Setup505,
    tips: TURN_TIPS,
    metres: TURN_METRES,
    analyse: analyseTurn,
    add: addTurn,
    list: listTurns,
    moments: turnMoments,
    Result: TurnResult,
    keepsVideo: true, // add() takes { video, onProgress }
    details: true, // a saved test has its own page, at back/{id}
    marked: "The cones are marked, 5 m apart.",
    unmarked: "Mark cone A and cone B first. The 505 time needs them.",
    notFound:
      "Could not find the turn. The hips must pass cone A on the way in and on the way out, with the phone still.",
  },
  flying: {
    title: "New flying 10 m",
    text: "Film the 10 m between the cones from the side, with the phone still and the whole body in frame.",
    back: "/flying",
    backText: "Back to top speed",
    how: "How to set up and film the flying 10 m",
    Setup: SetupFlying,
    tips: FLYING_TIPS,
    metres: FLYING_METRES,
    analyse: analyseFlying,
    add: addFlying,
    list: listFlying,
    moments: flyingMoments,
    Result: FlyingResult,
    keepsVideo: true,
    details: true,
    marked: "The cones are marked, 10 m apart.",
    unmarked: "Mark cone A and cone B first. The time needs them.",
    notFound: "Could not find the run. The hips must pass cone A and then cone B, with the phone still.",
  },
  times: {
    title: "New sprint times",
    text: "Film the full 30 m from the side, with the phone still and all 4 cones in frame.",
    back: "/times",
    backText: "Back to sprint times",
    how: "How to set up and film the sprint times",
    Setup: SetupTimes,
    tips: TIMES_TIPS,
    coneNames: SPLIT_METRES.map((m) => `${m} m`),
    analyse: analyseSplits,
    add: addSplits,
    list: listTimes,
    Result: SplitsResult,
    marked: "The 4 cones are marked.",
    unmarked: "Mark the 4 cones first, in order: 0, 5, 10 and 30 m. The times need them.",
    notFound: "Could not find the times. The hips must pass the 0 m cone and then the 5 m cone, with the phone still.",
  },
  jump: {
    title: "New jump test",
    text: "Film the jumps from the front, with the phone still and the whole body and the feet in frame.",
    back: "/jumps",
    backText: "Back to the jump tests",
    how: "How to set up and film the jump",
    Setup: SetupJump,
    tips: JUMP_TIPS,
    noCones: true,
    analyse: analyseJump,
    add: addJump,
    list: listJumps,
    moments: jumpMoments, // moments(result): add() also takes jpegs, the pictures of these
    Result: JumpResult,
    keepsVideo: true,
    details: true,
    notFound: "Could not find a jump. Keep the feet in the picture all the time, with the phone still.",
  },
  longJump: {
    title: "New standing long jump",
    text: "Film the jump from the side, with the phone still and both marks and the whole body in frame.",
    back: "/long-jump",
    backText: "Back to the tests",
    how: "How to set up and film the standing long jump",
    Setup: SetupLongJump,
    tips: LONG_JUMP_TIPS,
    video: {
      href: "https://www.youtube.com/watch?v=dVgtvAXeBQw",
      title: "The Fundamentals - Standing Long Jump",
      by: "Athletics Coach",
    },
    metres: LONG_JUMP_METRES,
    coneNames: ["start", "3 m"],
    analyse: analyseLongJump,
    add: addLongJump,
    list: listLongJumps,
    moments: longJumpMoments,
    Result: LongJumpResult,
    keepsVideo: true,
    details: true,
    marked: "The 2 marks are set, 3 m apart.",
    unmarked: "Mark the start first, then the 3 m mark. The distance needs them.",
    notFound:
      "Could not find a jump. Jump from two feet to two feet, from the start mark to the 3 m mark, and keep the phone still.",
  },
  repeat: {
    title: "New repeat sprints",
    text: "Film all 6 sprints from the side in one video, with the phone still and both cones in frame.",
    back: "/repeats",
    backText: "Back to the tests",
    how: "How to set up and film the repeat sprints",
    Setup: SetupRepeat,
    tips: REPEAT_TIPS,
    video: {
      href: "https://www.youtube.com/watch?v=ggF6T7150nA",
      title: "Repeated Sprint Ability Test 6x30m",
      by: "Photon Sports",
    },
    metres: REPEAT_METRES,
    long: true, // the video is about 3 minutes
    minFps: 12, // only the hips at the cones count
    analyse: analyseRepeat,
    add: addRepeat,
    list: listRepeats,
    Result: RepeatResult,
    keepsVideo: true,
    details: true,
    marked: "The cones are marked, 30 m apart.",
    unmarked: "Mark the 2 cones first. The times need them.",
    notFound:
      "Could not find 3 or more sprints. The hips must pass both cones in each sprint, with the phone still and no other people between the cones.",
  },
  bridge: {
    title: "New one-leg bridge",
    text: "Film the lifts from the side, with the phone still and the whole body and the box in frame.",
    back: "/bridge",
    backText: "Back to the tests",
    how: "How to set up and film the one-leg bridge",
    Setup: SetupBridge,
    tips: BRIDGE_TIPS,
    video: {
      href: "https://www.youtube.com/watch?v=3UK03cj_SDc",
      title: "Single leg hamstring bridge test",
      by: "POGO Physio",
    },
    noCones: true,
    minFps: 12, // the lifts are slow
    analyse: analyseBridge,
    add: addBridge,
    list: listBridges,
    moments: bridgeMoments,
    Result: BridgeResult,
    keepsVideo: true,
    details: true,
    notFound:
      "Could not find a full lift. Film from the side, lie on your back with one heel on the box, and lift the hips until the body is one line.",
  },
  oneLeg: {
    title: "New one-leg jump",
    text: "Film the jumps from the front, with the phone still and the whole body and the feet in frame.",
    back: "/one-leg",
    backText: "Back to the one-leg jumps",
    how: "How to set up and film the one-leg jump",
    Setup: SetupOneLeg,
    tips: ONE_LEG_TIPS,
    video: {
      href: "https://www.youtube.com/watch?v=zoeQTW97-hA",
      title: "Single-leg CMJ (Countermovement Jump)",
      by: "RYPT",
    },
    noCones: true,
    analyse: analyseOneLeg,
    add: addOneLeg,
    list: listOneLegs,
    moments: oneLegMoments,
    Result: OneLegResult,
    keepsVideo: true,
    details: true,
    notFound:
      "Could not find a jump on one leg. Lift the other foot clearly off the floor, and keep both feet in the picture all the time.",
  },
  shot: {
    title: "New shooting test",
    text: "Film the kick from the side, with the phone still and the ball, both flat cones and the whole body in frame.",
    back: "/shots",
    backText: "Back to the tests",
    how: "How to set up and film the shooting test",
    Setup: SetupShot,
    tips: SHOT_TIPS,
    video: {
      href: "https://www.youtube.com/watch?v=TYiv1DQ4zKM",
      title: "How to Kick a Soccer Ball with Laces (Power Shot Technique)",
      by: "Progressive Soccer",
    },
    metres: SHOT_METRES,
    coneNames: ["ball", "3 m"],
    minFps: 200,
    kicks: findKicks, // the user taps the ball after each one
    analyse: analyseShot,
    add: addShot,
    list: listShots,
    moments: shotMoments,
    Result: ShotResult,
    keepsVideo: true,
    details: true,
    marked: "The 2 flat cones are marked, 3 m apart.",
    unmarked: "Mark the flat cone at the ball first, then the other one. The ball speed needs them.",
    notFound:
      "Could not find a kick. Check the kicking foot, the video speed and the 2 cones: first the one at the ball, then the one 3 m on. The phone must be still.",
  },
  drop: {
    title: "New drop jump",
    text: "Film the drops from the front, with the phone still and the box, the whole body and the feet in frame.",
    back: "/drops",
    backText: "Back to the drop jumps",
    how: "How to set up and film the drop jump",
    Setup: SetupDrop,
    tips: DROP_TIPS,
    video: {
      href: "https://www.youtube.com/watch?v=8BvitcoVE_8",
      title: "Why use the Drop Jump Test with Athletes",
      by: "Precision Athletica",
    },
    noCones: true,
    minFps: 100, // warn when a video has fewer real pictures per second
    analyse: analyseDrop,
    add: addDrop,
    list: listDrops,
    moments: dropMoments,
    Result: DropResult,
    keepsVideo: true,
    details: true,
    notFound:
      "Could not find a drop jump. Stand still on the box for 1 s first, and keep the feet in the picture until after the last landing.",
  },
  hop: {
    title: "New 10-5 hop test",
    text: "Film the hops from the front, with the phone still and the whole body and the feet in frame.",
    back: "/hops",
    backText: "Back to the hop tests",
    how: "How to set up and film the 10-5 hop test",
    Setup: SetupHop,
    tips: HOP_TIPS,
    video: {
      href: "https://www.youtube.com/shorts/uc86dxLf8PM",
      title: "How To Test An Athlete's Reactive Jumping Ability!",
      by: "Enfort Strength Coach",
    },
    noCones: true,
    minFps: 100,
    analyse: analyseHops,
    add: addHop,
    list: listHops,
    moments: hopMoments,
    Result: HopResult,
    keepsVideo: true,
    details: true,
    notFound:
      "Could not find 5 or more hops. Do one jump and then 10 hops with no stop, and keep the feet in the picture all the time.",
  },
};

const BOXES = [15, 20, 30, 40, 50]; // cm

// What the page is doing, and the text for it.
const PHASES = {
  empty: "Pick a video.",
  ready: "Check the settings, then click Start analysis.",
  running: "Analysing… let the video play to the end.",
  done: "Done. Change the settings to update the numbers.",
};
const MAX_VIDEO_MB = 200; // keep in step with storage.rules
const MIN_SEEN = 0.8; // warn when the app saw a smaller share of the video's pictures than this

// The key gives a fresh form after each save: Next.js keeps this page's state when the user leaves it.
// test: "sprint" for a sprint start, or a key of TESTS.
export default function NewRecording({ test = "sprint" }) {
  const [count, setCount] = useState(0);
  const router = useRouter();
  return (
    <Analysis
      key={count}
      test={test}
      onSaved={(id) => {
        setCount(count + 1);
        router.push(
          !TESTS[test] ? `/acceleration/${id}` : TESTS[test].details ? `${TESTS[test].back}/${id}` : TESTS[test].back,
        );
      }}
    />
  );
}

function Analysis({ onSaved, test }) {
  const other = TESTS[test]; // undefined for a sprint start
  const coneCount = other?.coneNames?.length ?? 2;
  const [side, setSide] = useState(test === "shot" ? "right" : "left"); // 505: the foot it turns on. Shot: the kicking foot. Bridge: the leg that works
  const [boxCm, setBoxCm] = useState(30); // drop jump: the height of the box
  const setup = { 505: { side }, shot: { side }, bridge: { side }, drop: { boxCm } }[test]; // saved with the test, and the test before has the same
  const fileId = useId();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const frames = useRef(new Map()); // video time -> { t, p }
  const probe = useRef(null); // the athlete's sizes in px, while the app takes a quick look at a new video
  const [look, setLook] = useState(null); // what the quick look found: { width, height, seconds, fps, body }
  const [status, setStatus] = useState("Loading the pose model (9 MB, faster after the first time)…");
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState("empty"); // a key of PHASES
  const phaseRef = useRef("empty"); // the same, for code that runs after a wait
  const hasVideo = phase !== "empty";
  const [slowMo, setSlowMo] = useState(1);
  const slowMoRef = useRef(1); // the same, for a start after the user comes back to the page
  useEffect(() => {
    slowMoRef.current = slowMo;
  }, [slowMo]);
  const [custom, setCustom] = useState(false); // a slow-motion factor that is not in the list
  const { profiles, profile, select } = useProfiles();
  const previous = usePrevious(other?.list ?? listRecordings, {
    profileId: profile.id,
    ...setup,
  });
  const [typed, setTyped] = useState({}); // { profileId, heightCm }: a typed height counts only for that profile
  const heightCm = (typed.profileId === profile.id && typed.heightCm) || profile.heightCm || 175;
  const [cones, setCones] = useState([]); // the cones that the user marked, see Cones.js
  const [marking, setMarking] = useState(false);
  const [balls, setBalls] = useState({}); // shot: the ball that the user tapped, see analyseShot
  const [tap, setTap] = useState(null); // shot: { kick (its number), first (the first tap) } while the user taps the ball
  const shown = useRef(0); // the time of the picture that the video shows
  const [startAt, setStartAt] = useState(""); // "" = find the start automatically
  const [done, setDone] = useState(null);
  const [pictures, setPictures] = useState(null); // { seen, total, seconds }: pictures the app looked at, pictures in the video, its length
  const [saving, setSaving] = useState({}); // { busy, progress (0 to 1, of the video) } or { error }
  const [file, setFile] = useState(null); // the video file
  const [keepVideo, setKeepVideo] = useState(false);
  const mb = file ? Math.ceil(file.size / 1024 / 1024) : 0;
  const [model, setModel] = useState(DEFAULT_MODEL); // a key of MEDIAPIPE or RTMPOSE
  const modelRef = useRef(DEFAULT_MODEL); // the frame loop reads this
  const poses = useRef({}); // loaded MediaPipe models, by name
  const makePose = useRef(null); // loads a MediaPipe model by name, once the runtime is ready
  const rtm = useRef({}); // loaded RTMPose models, by name
  const queue = useRef(Promise.resolve()); // RTMPose runs one frame at a time, behind the video
  const rtmTimes = useRef([]); // ms per RTMPose frame
  const seen = useRef([]); // the video times of the pictures looked at in this run
  const [looked, setLooked] = useState([]); // the same when the run is done, with the start and the end of the video
  const decodedBefore = useRef(0); // the video's picture counter when this run began
  const runId = useRef(0); // bumps on every restart, so late RTMPose frames from an old run are dropped

  const analysed = useMemo(
    () =>
      done &&
      (other
        ? other.analyse(done, { slowMo, cones, heightCm, weightKg: profile.weightKg, side, balls })
        : analyse(done, {
            slowMo,
            heightCm,
            startAt: startAt === "" ? null : Number(startAt),
            cones: cones.length === 2 ? cones : null,
          })),
    [other, done, slowMo, heightCm, startAt, cones, profile.weightKg, side, balls],
  );
  const result = useMemo(
    () => (other || !analysed ? analysed : rateSprint({ result: analysed, heightCm }, profile).result),
    [other, analysed, heightCm, profile],
  );
  const kicks = useMemo(
    () => (done && other?.kicks ? other.kicks(done, { slowMo, cones, side }) : []),
    [other, done, slowMo, cones, side],
  );
  const payload = useMemo(
    () => !other && result && coachPayload(result, heightCm, pictures),
    [other, result, heightCm, pictures],
  );

  useEffect(() => {
    const video = videoRef.current;
    let handle;
    let cancelled = false;

    (async () => {
      const { FilesetResolver, PoseLandmarker, DrawingUtils } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(WASM);
      makePose.current = (name) =>
        PoseLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MEDIAPIPE[name].url, delegate: "GPU" },
          runningMode: "VIDEO",
        });
      // after a visit to another page, the chosen model must load again too
      for (const name of new Set([DEFAULT_MODEL, modelRef.current])) {
        if (!MEDIAPIPE[name]) continue;
        const pose = await makePose.current(name);
        if (cancelled) return pose.close();
        poses.current[name] = pose;
      }

      const ctx = canvasRef.current.getContext("2d");
      const draw = new DrawingUtils(ctx);
      const onFrame = (now, meta) => {
        seen.current.push(meta.mediaTime);
        shown.current = meta.mediaTime;
        const pose = poses.current[modelRef.current] ?? poses.current[DEFAULT_MODEL];
        const lm = pose.detectForVideo(video, now).landmarks[0];
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        if (lm) {
          drawSkeleton(draw, lm, PoseLandmarker.POSE_CONNECTIONS);
          const p = lm.map((q) => ({ x: q.x * video.videoWidth, y: q.y * video.videoHeight, v: q.visibility }));
          probe.current?.push(bodySize(p));
          const t = meta.mediaTime;
          const r = rtm.current[modelRef.current];
          if (r) {
            // MediaPipe finds the athlete; RTMPose places the joints. Crop now, while this frame is showing.
            const box = boxFor(p);
            const pixels = r.crop(video, box);
            const id = runId.current;
            queue.current = queue.current.then(async () => {
              if (id !== runId.current) return;
              const start = performance.now();
              const halpe = await r.run(pixels, box);
              rtmTimes.current.push(performance.now() - start);
              if (id === runId.current) frames.current.set(t, { t, p: toMediapipe(halpe, p) });
            });
          } else {
            frames.current.set(t, { t, p });
          }
        }
        handle = video.requestVideoFrameCallback(onFrame);
      };
      handle = video.requestVideoFrameCallback(onFrame);
      setReady(true);
      if (phaseRef.current === "running")
        start(); // the user left the page in the middle of a video
      else setStatus(PHASES[phaseRef.current]);
    })().catch((e) => setStatus(`Could not load the pose model: ${e.message}`));

    return () => {
      cancelled = true;
      video.pause();
      video.cancelVideoFrameCallback(handle);
      for (const pose of Object.values(poses.current)) pose.close();
      poses.current = {};
    };
    // start() only uses refs and state setters, so the first one stays good
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function goTo(next) {
    phaseRef.current = next;
    setPhase(next);
    setStatus(PHASES[next]);
  }

  function clear() {
    runId.current++;
    frames.current.clear();
    rtmTimes.current = [];
    seen.current = [];
    setBalls({});
    setTap(null);
    setDone(null);
  }

  function onFile(file) {
    const video = videoRef.current;
    setFile(file);
    setLook(null);
    if (video.src.startsWith("blob:")) URL.revokeObjectURL(video.src);
    video.src = URL.createObjectURL(file);
    clear();
    setCones([]);
    setMarking(false);
    goTo("ready");
  }

  function markCones() {
    const video = videoRef.current;
    video.pause();
    setTap(null);
    if (!video.currentTime) video.currentTime = 0.01; // some phones show no picture before the first play or jump
    setCones([]);
    setMarking(true);
  }

  function onCone(cone) {
    setCones([...cones, cone]);
    setMarking(cones.length + 1 < coneCount);
  }

  // Shot: shows the first picture that the app saw from this time on (+ a little, so it is not the one before).
  const show = (t) => {
    const f = done.find((x) => x.t >= t) ?? done.at(-1);
    videoRef.current.pause();
    videoRef.current.currentTime = f.t + 0.001;
  };
  function step(way) {
    const f = way > 0 ? done.find((x) => x.t > shown.current + 1e-4) : done.findLast((x) => x.t < shown.current - 1e-4);
    if (f) show(f.t);
  }
  function tapBall(kick) {
    if (!kicks[kick]) return setTap(null);
    setTap({ kick });
    show(kicks[kick].at + TAP_SECS[0] * slowMo);
    videoRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function onBall(place) {
    const { at } = kicks[tap.kick];
    const ball = { ...place, t: shown.current };
    if (!tap.first) {
      setTap({ ...tap, first: ball });
      return show(at + TAP_SECS[1] * slowMo);
    }
    if (ball.t === tap.first.t) return; // the same picture gives no speed
    setBalls({ ...balls, [at]: [tap.first, ball] });
    tapBall(tap.kick + 1);
  }

  function start() {
    const video = videoRef.current;
    setMarking(false);
    if (cones.length < coneCount) setCones([]);
    clear(); // also drops the pictures from a look at the video before the start
    decodedBefore.current = video.getVideoPlaybackQuality().totalVideoFrames;
    video.currentTime = 0;
    video.playbackRate = analysisSpeed(test, slowMoRef.current);
    video.play();
    video.scrollIntoView({ behavior: "smooth", block: "nearest" });
    goTo("running");
  }

  function stop() {
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
    clear();
    goTo("ready");
  }

  async function onModel(e) {
    const next = e.target.value;
    setModel(next);
    if (!poses.current[next] && !rtm.current[next]) {
      setReady(false);
      try {
        if (MEDIAPIPE[next]) {
          setStatus(`Loading ${next} (${MEDIAPIPE[next].mb} MB, faster after the first time)…`);
          poses.current[next] = await makePose.current(next);
        } else {
          rtm.current[next] = await loadRtmpose(next, setStatus);
        }
      } catch (err) {
        setModel(modelRef.current);
        setReady(true);
        return setStatus(`Could not load ${next}: ${err.message}`);
      }
      setReady(true);
    }
    modelRef.current = next;
    setStatus(phaseRef.current === "done" ? "Click Analyse again to use this model." : PHASES[phaseRef.current]);
  }

  function onLoaded() {
    const { videoWidth, videoHeight } = videoRef.current;
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;
    lookAt();
  }

  // Plays a moment from the middle of a new video, to find what can spoil the analysis. See lib/videoCheck.js.
  async function lookAt() {
    const video = videoRef.current;
    const { videoWidth: width, videoHeight: height, duration: seconds } = video;
    setLook({ width, height, seconds }); // without the pose model, only this
    if (!ready) return;
    const id = runId.current;
    setStatus("Taking a quick look at the video…");
    const from = Math.max(0, Math.min(seconds * 0.4, seconds - 1));
    try {
      video.currentTime = from;
      await new Promise((done) => video.addEventListener("seeked", done, { once: true }));
      const before = video.getVideoPlaybackQuality().totalVideoFrames;
      probe.current = [];
      video.playbackRate = 1;
      await video.play();
      await new Promise((done) => setTimeout(done, 700));
      if (id !== runId.current) return; // the analysis began, or another video came
      video.pause();
      const played = video.currentTime - from;
      const pictures = video.getVideoPlaybackQuality().totalVideoFrames - before;
      const sizes = probe.current.filter(Boolean).sort((a, b) => a - b);
      setLook({
        width,
        height,
        seconds,
        fps: played > 0.3 ? pictures / played : null,
        body: sizes.length ? sizes[Math.floor(sizes.length / 2)] : probe.current.length ? undefined : null,
      });
      clear();
      video.currentTime = 0;
      setStatus(PHASES[phaseRef.current]);
    } catch {
      // the browser did not play it: no look, and the analysis says what is wrong
    } finally {
      probe.current = null;
    }
  }
  const problems = look
    ? videoProblems({
        ...look,
        slowMo,
        speed: analysisSpeed(test, slowMo),
        jump: other?.noCones,
        long: other?.long,
        minFps: other?.minFps,
      })
    : [];

  const missed = done ? gapsIn(looked, slowMo) : [];
  // A slow-motion video has more pictures than the app needs.
  const few =
    pictures &&
    pictures.seen < MIN_SEEN * pictures.total &&
    (pictures.seen * slowMo) / pictures.seconds < (other?.minFps ?? MIN_FPS);
  const longest = missed.toSorted((a, b) => b.to - b.from - (a.to - a.from))[0];

  async function onEnded() {
    if (phaseRef.current !== "running") return; // the user only looked at the video
    const id = runId.current;
    if (rtm.current[modelRef.current]) setStatus("Finishing RTMPose…");
    await queue.current;
    if (id !== runId.current) return; // a new video or a new run came in
    const total = videoRef.current.getVideoPlaybackQuality().totalVideoFrames - decodedBefore.current;
    const seconds = videoRef.current.duration;
    setPictures(total > 0 ? { seen: Math.min(seen.current.length, total), total, seconds } : null);
    setLooked([0, ...seen.current, videoRef.current.duration].filter(Number.isFinite));
    goTo("done");
    setDone([...frames.current.values()].sort((a, b) => a.t - b.t));
    const ms = rtmTimes.current;
    const speed = ms.length ? ` RTMPose took ${Math.round(ms.reduce((a, b) => a + b) / ms.length)} ms per frame.` : "";
    setStatus(PHASES.done + speed);
  }

  function seek(t) {
    videoRef.current.pause();
    videoRef.current.currentTime = t;
    videoRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function save() {
    setSaving({ busy: true });
    const level = profile.level ?? null;
    // without pictures, the numbers are still worth saving
    const moments = other ? (other.moments?.(result) ?? []) : keyMoments(result);
    const jpegs = await takePictures(videoRef.current, done, moments).catch(() => ({}));
    if (other) {
      try {
        const video = other.keepsVideo && keepVideo && mb <= MAX_VIDEO_MB ? file : null;
        const onProgress = (progress) => setSaving({ busy: true, progress });
        const now = { profileId: profile.id, heightCm: profile.heightCm ?? null, level }; // see asOf in targets.js
        const poses = posesOf(done, result, moments);
        const id = await other.add({ ...now, ...setup, slowMo, poses, result }, { jpegs, video, onProgress });
        return onSaved(id);
      } catch (e) {
        return setSaving({ error: e.message });
      }
    }
    try {
      const id = await addRecording(
        {
          profileId: profile.id,
          heightCm,
          level,
          slowMo,
          pictures,
          poses: posesOf(done, result, moments),
          result,
        },
        {
          jpegs,
          video: keepVideo && mb <= MAX_VIDEO_MB ? file : null,
          onProgress: (progress) => setSaving({ busy: true, progress }),
        },
      );
      onSaved(id);
    } catch (e) {
      setSaving({ error: e.message });
    }
  }

  const input = "h-9 w-full rounded-md border border-input bg-card px-3 disabled:opacity-50";
  const label = "block space-y-1.5 text-sm";
  const hint = "block text-xs text-muted-foreground";
  const Setup = other ? other.Setup : SetupSprint;

  return (
    <>
      <PageHeader
        title={other ? other.title : "New recording"}
        text={
          other ? other.text : "Film the first 10 m from the side, with the phone still and the whole body in frame."
        }
      >
        <Button asChild variant="outline">
          <Link href={other ? other.back : "/acceleration"}>{other ? other.backText : "Back to history"}</Link>
        </Button>
      </PageHeader>

      <div className="space-y-5">
        <details open={!!other} className="rounded-xl border bg-card p-4 text-sm shadow-xs">
          <summary className="font-medium">{other ? other.how : "How to film a good video"}</summary>
          <Setup className="mt-3 max-w-2xl" />
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted-foreground">
            {(other ? other.tips : FILM_TIPS).map(([title, text]) => (
              <li key={title}>
                <span className="font-medium text-foreground">{title}</span> {text}
              </li>
            ))}
          </ol>
          {other?.video && (
            <Button asChild variant="outline" size="sm" className="mt-4 h-auto min-h-8 whitespace-normal">
              <a href={other.video.href} target="_blank" rel="noopener noreferrer">
                <CirclePlay /> Watch an example: {other.video.title} ({other.video.by}, on YouTube)
              </a>
            </Button>
          )}
        </details>
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
          <DropZone
            id={fileId}
            type="video"
            onFile={onFile}
            onWrongType={() => setStatus("This file is not a video. Pick a video file.")}
            className={`${card} space-y-4 transition-colors data-over:border-primary data-over:bg-accent`}
          >
            <div className={`relative ${hasVideo ? "" : "hidden"}`}>
              <video
                ref={videoRef}
                muted
                playsInline
                controls={!marking && !tap} // they cover the ground
                inert={phase === "running"} // no clicks or keys: a pause or a jump would spoil the analysis
                onLoadedMetadata={onLoaded}
                onEnded={onEnded}
                className="block w-full rounded-lg bg-black"
              />
              {/* the joints and the cones would hide the ball */}
              <canvas
                ref={canvasRef}
                className={`pointer-events-none absolute inset-0 h-full w-full ${tap ? "invisible" : ""}`}
              />
              <Cones
                videoRef={videoRef}
                cones={tap ? (tap.first ? [tap.first] : []) : cones}
                onTap={tap ? onBall : marking ? onCone : undefined}
                metres={other ? other.metres : 10}
                names={tap ? ["first tap"] : other?.coneNames}
                what={tap ? "the ball" : undefined}
              />
            </div>
            {!hasVideo && (
              <label
                htmlFor={fileId}
                className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-5 rounded-lg border-2 border-dashed border-sidebar-foreground/40 bg-sidebar p-6 text-center text-sidebar-foreground transition-colors group-data-over/drop:border-sidebar-primary hover:border-sidebar-primary"
              >
                <Runner className="w-4/5 max-w-md text-sidebar-primary" />
                <span className="max-w-sm space-y-1 text-sm">
                  <span className="block text-base font-medium text-white">
                    Drop a video here, or click to pick one
                  </span>
                  <span className="block">
                    {other && !other.keepsVideo
                      ? "It stays on your device. Only the numbers are saved."
                      : other && !other.moments
                        ? "It stays on your device. Only the numbers are saved, unless you choose to keep the video."
                        : "It stays on your device. Only the numbers and a few pictures are saved, unless you choose to keep the video."}
                  </span>
                </span>
              </label>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <Button
                asChild
                variant={hasVideo ? "outline" : "default"}
                className="cursor-pointer group-has-[input:focus-visible]/drop:ring-[3px] group-has-[input:focus-visible]/drop:ring-ring/50"
              >
                <label htmlFor={fileId}>
                  <Upload />
                  {hasVideo ? "Pick another video" : "Pick a video"}
                </label>
              </Button>
              <p role="status" className="min-w-0 flex-1 text-sm">
                {status}
              </p>
            </div>
            {problems.length > 0 && (phase === "ready" || (done && !result)) && (
              <div role="alert" className="space-y-2 rounded-lg border border-[var(--series-2)]/50 p-3 text-sm">
                <p className="font-medium">This video may give rough numbers, or none:</p>
                <ul className="space-y-1.5">
                  {problems.map((text) => (
                    <li key={text} className="flex gap-2">
                      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
                      {text}
                    </li>
                  ))}
                </ul>
                <p className="text-muted-foreground">You can still start the analysis.</p>
              </div>
            )}
            {hasVideo && phase !== "running" && !other?.noCones && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border p-3 text-sm">
                <p aria-live="polite" className="min-w-48 flex-1">
                  {marking ? (
                    <>
                      <span className="font-medium">
                        {other?.coneNames
                          ? `Tap the bottom of the ${other.coneNames[cones.length]} cone.`
                          : cones.length
                            ? "Now tap the bottom of the other cone."
                            : "Tap the bottom of one cone."}
                      </span>{" "}
                      With a finger: hold, move to the cone, let go.
                    </>
                  ) : cones.length === coneCount ? (
                    other ? (
                      other.marked
                    ) : (
                      "The cones are marked. The distances use the 10 m between them."
                    )
                  ) : other ? (
                    other.unmarked
                  ) : (
                    "Cones at 0 m and 10 m? Mark them for exact distances and a 10 m time."
                  )}
                </p>
                <div className="flex gap-2">
                  {(marking || cones.length === coneCount) && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setCones([]);
                        setMarking(false);
                      }}
                    >
                      {marking ? "Cancel" : "Remove"}
                    </Button>
                  )}
                  {!marking && (
                    <Button variant="outline" onClick={markCones}>
                      <TrafficCone /> {cones.length ? "Mark again" : "Mark the cones"}
                    </Button>
                  )}
                </div>
              </div>
            )}
            {kicks.length > 0 && !marking && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-primary/40 p-3 text-sm">
                <p aria-live="polite" className="min-w-48 flex-1">
                  {tap ? (
                    <>
                      <span className="font-medium">
                        Shot {tap.kick + 1} of {kicks.length}: tap the middle of the ball
                        {tap.first ? " again" : ""}.
                      </span>{" "}
                      {tap.first
                        ? "It is further on now. If it is out of the picture, go back some pictures."
                        : "If the foot still touches the ball, go one picture on."}
                    </>
                  ) : (
                    <>
                      The app found {kicks.length} {kicks.length === 1 ? "kick" : "kicks"}. The ball is tapped in{" "}
                      {kicks.filter((k) => balls[k.at]).length}.{" "}
                      {kicks.some((k) => balls[k.at]) || "Tap the ball to see the numbers: 2 times for each shot."}
                    </>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  {tap ? (
                    <>
                      <Button variant="outline" size="icon" aria-label="One picture back" onClick={() => step(-1)}>
                        <ChevronLeft />
                      </Button>
                      <Button variant="outline" size="icon" aria-label="One picture on" onClick={() => step(1)}>
                        <ChevronRight />
                      </Button>
                      <Button variant="ghost" onClick={() => tapBall(tap.kick + 1)}>
                        Skip this shot
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant={kicks.some((k) => balls[k.at]) ? "outline" : "default"}
                      onClick={() => {
                        setBalls({});
                        tapBall(0);
                      }}
                    >
                      <Crosshair /> {kicks.some((k) => balls[k.at]) ? "Tap again" : "Tap the ball"}
                    </Button>
                  )}
                </div>
              </div>
            )}
            {hasVideo && (
              <p className="flex gap-4 text-xs text-muted-foreground">
                {["left", "right"].map((side) => (
                  <span key={side} className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full" style={{ background: SIDE_COLOUR[side] }} />
                    Athlete’s {side}
                  </span>
                ))}
              </p>
            )}
          </DropZone>

          <section className={`${card} space-y-5`}>
            <h2 className="font-display text-2xl leading-tight font-semibold">Settings</h2>
            <label className={label}>
              <span className="font-medium">Profile</span>
              <select value={profile.id} onChange={(e) => select(e.target.value)} className={input}>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <span className={hint}>The recording goes to this profile.</span>
            </label>
            {SIDE_TEXT[test] && (
              <label className={label}>
                <span className="font-medium">{SIDE_TEXT[test].label}</span>
                <select value={side} onChange={(e) => setSide(e.target.value)} className={input}>
                  <option value="left">Left {SIDE_TEXT[test].part}</option>
                  <option value="right">Right {SIDE_TEXT[test].part}</option>
                </select>
                <span className={hint}>{SIDE_TEXT[test].hint}</span>
              </label>
            )}
            {test === "drop" && (
              <label className={label}>
                <span className="font-medium">Box height</span>
                <select value={boxCm} onChange={(e) => setBoxCm(Number(e.target.value))} className={input}>
                  {BOXES.map((h) => (
                    <option key={h} value={h}>
                      {h} cm
                    </option>
                  ))}
                </select>
                <span className={hint}>
                  Use the same box each time. The app compares only tests from the same height.
                </span>
              </label>
            )}
            <label className={label}>
              <span className="font-medium">Video speed</span>
              <select
                value={custom ? "custom" : slowMo}
                onChange={(e) => {
                  setCustom(e.target.value === "custom");
                  if (e.target.value !== "custom") setSlowMo(Number(e.target.value));
                }}
                className={input}
              >
                <option value={1}>Normal video</option>
                <option value={4}>iPhone slo-mo, 120 fps</option>
                <option value={8}>iPhone slo-mo, 240 fps</option>
                <option value="custom">Other slow motion</option>
              </select>
              <span className={hint}>
                Find yours in Settings → Camera → Record Slo-mo. Keep the whole {other ? "test" : "sprint"} in the slow
                part (Photos → Edit).
              </span>
            </label>
            {custom && (
              <label className={label}>
                <span className="font-medium">How many times slower</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={slowMo}
                  onChange={(e) => setSlowMo(Number(e.target.value) || 1)}
                  className={input}
                />
              </label>
            )}
            <label className={`${label} ${other ? "hidden" : ""}`}>
              <span className="font-medium">Athlete height (cm)</span>
              <input
                type="number"
                min="100"
                max="230"
                value={heightCm}
                onChange={(e) => setTyped({ profileId: profile.id, heightCm: Number(e.target.value) })}
                className={input}
              />
              <span className={hint}>
                Sets the scale for metres and cm when you mark no cones. Comes from the profile.
              </span>
            </label>
            <details className="group text-sm">
              <summary className="font-medium text-primary">More settings</summary>
              <div className="mt-4 space-y-5">
                <label className={`${label} ${other ? "hidden" : ""}`}>
                  <span className="font-medium">Start time (s)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Auto"
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className={input}
                  />
                  <span className={hint}>When the athlete starts moving. Empty = find it.</span>
                </label>
                <label className={label}>
                  <span className="font-medium">Pose model</span>
                  <select value={model} onChange={onModel} disabled={!ready || phase === "running"} className={input}>
                    <option value="mediapipe-full">MediaPipe full</option>
                    <option value="mediapipe-heavy">MediaPipe heavy</option>
                    <option value="rtmpose-m">RTMPose-m (test)</option>
                    <option value="rtmpose-l">RTMPose-l (test)</option>
                  </select>
                  <span className={hint}>
                    Finds the joints in each picture. MediaPipe heavy is bigger (31 MB) and may be more exact. RTMPose
                    may place joints more exactly but is slower: m is 52 MB, l is 105 MB. The overlay always shows
                    MediaPipe.
                  </span>
                </label>
              </div>
            </details>
            {phase === "running" ? (
              <StopButton videoRef={videoRef} onClick={stop} />
            ) : (
              <Button
                size="lg"
                className="w-full"
                onClick={start}
                disabled={!ready || !hasVideo || (other && !other.noCones && cones.length < coneCount)}
              >
                <Play /> {!ready ? "Loading the pose model…" : phase === "done" ? "Analyse again" : "Start analysis"}
              </Button>
            )}
          </section>
        </div>

        {done && (longest || few) && (
          <p role="alert" className={`${card} flex gap-2 text-sm`}>
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[var(--series-2)]" />
            <span>
              {longest
                ? `The app missed ${missed.length > 1 ? `${missed.length} parts of the video. The longest is` : "a part of the video,"} from ${longest.from.toFixed(1)} s to ${longest.to.toFixed(1)} s. Numbers from ${missed.length > 1 ? "these parts" : "this part"} can be wrong or not there.`
                : `The app saw only ${pictures.seen} of ${pictures.total} pictures in the video, so the numbers are rough.`}{" "}
              Keep this page on screen while the video plays, close other heavy programs, and click Analyse again.
            </span>
          </p>
        )}
        {done && !result && !kicks.length && (
          <p role="alert" className={card}>
            {other
              ? other.notFound
              : "Could not find two foot contacts. Use a still camera, side-on, with the feet in view."}
            {problems.length > 0 && " The warnings under the video can say why."}
          </p>
        )}
        {result && (
          <>
            <div className="sticky top-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-card p-3 pl-5 text-sm shadow-md">
              <p>
                {saving.error ? (
                  <span role="alert" className="text-destructive">
                    Could not save: {saving.error}
                    {keepVideo && " To save without the video, untick Keep the video."}
                  </span>
                ) : saving.progress != null ? (
                  <span role="status">Uploading the video… {Math.round(100 * saving.progress)}%</span>
                ) : (
                  `Happy with the result? Save it for ${profile.name}.`
                )}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <label
                  className={`flex items-center gap-2 has-disabled:opacity-50 ${other && !other.keepsVideo ? "hidden" : ""}`}
                  title={mb > MAX_VIDEO_MB ? `Only videos up to ${MAX_VIDEO_MB} MB can be kept.` : undefined}
                >
                  <input
                    type="checkbox"
                    checked={keepVideo && mb <= MAX_VIDEO_MB}
                    disabled={saving.busy || mb > MAX_VIDEO_MB}
                    onChange={(e) => setKeepVideo(e.target.checked)}
                    className="size-4 accent-(--primary)"
                  />
                  Keep the video ({mb} MB{mb > MAX_VIDEO_MB && `, over ${MAX_VIDEO_MB} MB`})
                </label>
                <Button onClick={save} disabled={saving.busy}>
                  {saving.busy ? "Saving…" : "Save recording"}
                </Button>
              </div>
            </div>
            {other ? (
              <other.Result profile={withSessions(profile)} previous={previous} result={result} side={side} onSeek={seek} />
            ) : (
              <Results
                key={profile.id}
                profile={withSessions(profile)}
                previous={previous}
                result={result}
                payload={payload}
                onSeek={seek}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}

// The button to stop the analysis. It fills from left to right as the video plays, and it keeps the screen of a phone on.
function StopButton({ videoRef, onClick }) {
  const [part, setPart] = useState(0); // 0 to 1
  useEffect(() => {
    const video = videoRef.current;
    const onTime = () => setPart(video.currentTime / video.duration || 0);
    video.addEventListener("timeupdate", onTime);
    return () => video.removeEventListener("timeupdate", onTime);
  }, [videoRef]);
  useEffect(() => {
    let lock;
    let over = false;
    // The browser lets go of the screen when the page is hidden, so this asks again when the page comes back.
    const keepOn = async () => {
      if (document.visibilityState !== "visible") return;
      // not there in an old browser or on a page without https; refused when the battery is low
      const next = await navigator.wakeLock?.request("screen").catch(() => null);
      if (over) next?.release();
      else lock = next;
    };
    keepOn();
    document.addEventListener("visibilitychange", keepOn);
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", keepOn);
      lock?.release();
    };
  }, []);
  return (
    <Button size="lg" variant="outline" className="relative isolate w-full overflow-hidden" onClick={onClick}>
      <span
        aria-hidden
        className="absolute inset-0 -z-10 overflow-hidden bg-primary/20 transition-transform duration-300 ease-linear"
        style={{ transform: `translateX(${100 * part - 100}%)` }}
      >
        <span className="absolute inset-y-0 right-0 -left-6 bg-stripes text-primary/25 motion-safe:animate-stripes" />
      </span>
      <Square /> Stop analysing <span className="tabular-nums">{Math.round(100 * part)}%</span>
    </Button>
  );
}
