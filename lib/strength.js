import drills from "./drills.json" with { type: "json" };
import { areasOf } from "./progress.js";

// The strength exercises: their steps, and the body positions for the pictures (app/strength/Figure.js draws them).
// Their title, description and metrics are in drills.json.
//
// A moment is one picture. Units: cm. Points are [x forward, height]. The ground is 0.
//   body: { hip, lean (90 = the body lies face down, -90 = on the back), feet: [near, far], hands: [near, far] }
//     feet are the ankles: a flat foot is at height 8. A third number turns the foot: 90 = flat, less = heel up.
//     facing: a standing body from the front, -1 when the near limbs are on the left of the picture, 1 on the right. Then a 4th
//     number in feet is how long the shin looks, when it goes back and away from us.
//     knees: [near, far], 1 = the knee goes to the right of the picture (the default), -1 = to the left.
//     One point in feet or hands is for both. rack: the hands hold a bar at the shoulders, "back" or "front".
//   boxes: [[left, width, height]]. walls: [[left, width]]. bar: "back", "front", "hands" or "hip". weights, bell (a kettlebell):
//   in the hands.
//   ball: where it is. band: between the feet. partner: a second body. line, arrow: points. words: [x, height, text].

const STAND = [
  [2, 8],
  [6, 8],
];
const ON_TOES = [
  [0, 19, 45],
  [4, 19, 45],
];

const up = (x, h) => [
  [x, h],
  [x, h + 34],
];
const down = (x, h) => up(x, h).toReversed();

export const BALL_GROUP = "With the ball"; // soccer drills: technique, not strength

// When and how safely: the same for all exercises of a group. (The groups of the menu are in drillGroups.js.)
export const GROUPS = [
  {
    name: "Strong legs",
    when: "1 or 2 days a week. On a sprint day, sprint first and do this after it. Do not do it hard on the day before fast sprints, because your legs can be very sore.",
    stop: "Stop if your knee, hip or back hurts. Learn the movement with no weight first. Add a little weight only when all repetitions look the same.",
  },
  {
    name: "Back of the thigh",
    when: "1 or 2 days a week, after your sprints. Never on the day before fast sprints, because the back of your thighs can be very sore.",
    stop: "Stop if you feel a pull or a sting at the back of the thigh, or if your back hurts. If you had a hamstring injury, ask a physio before you start.",
  },
  {
    name: "Power",
    when: "1 or 2 days a week, after the warm-up, while you are fresh. Do it before the slow, heavy exercises.",
    stop: "Stop if you feel pain, or when you get slow or land hard. Use ground that is flat and not wet. Keep people out of your way.",
  },
  {
    name: "Springs",
    when: "2 days a week, after the warm-up, while you are fresh. Leave one day between them. Start with few jumps and add a little each week.",
    stop: "Stop if the calf, the shin or the tendon above the heel hurts (the strong cord at the back of the ankle). Grass or a track is better than a hard road.",
  },
  {
    name: "Middle of the body",
    when: "2 or 3 days a week, at the end of a session. It is light work, so you can also do it at home.",
    stop: "Stop if your lower back hurts. Do a shorter time or the easier level. A short, straight hold is better than a long one that hangs.",
  },
  {
    name: "Hips and shins",
    when: "2 or 3 days a week, in the warm-up or at the end of a session.",
    stop: "Stop if the groin, the front of the hip, the knee or the shin hurts. Use a lighter band or do fewer.",
  },
  {
    name: BALL_GROUP,
    when: "2 or 3 days a week, after the warm-up, while you are fresh. Do few hard shots: about 15 in one session is enough.",
    stop: "Stop if the groin, the hip, the knee or the back of the thigh hurts. Warm up with easy passes first.",
  },
];

// match: the names that the AI coach or a user gives the exercise. easier, harder: [name, text].
// cover: the moment that shows in the list.
export const EXERCISES = [
  {
    slug: "squat",
    group: "Strong legs",
    match: /^(back |front |goblet |bodyweight |air )?squats?\b(?![- ]*jump)/i,
    facts: { need: "No weight, or a bar", amount: "3 × 5 to 8", rest: "2 to 3 min", speed: "Down slowly, up strong" },
    why: "In the first steps your foot is on the ground for a long time. Strong legs push harder in that time.",
    know: "Start with no weight. Then hold one weight at your chest. Use the bar on your shoulders only when a coach has shown you how.",
    view: [-110, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Stand tall",
        text: "Put your feet as wide as your shoulders, with the toes a little out. Breathe in and make your belly tight.",
        moment: { body: { hip: [0, 94], lean: 3, feet: STAND, rack: "back" }, bar: "back" },
      },
      {
        name: "Sit down",
        text: "Move your hips back and down. Go down until your thighs are level, or as far as your back stays straight. Keep your heels on the ground.",
        moment: {
          body: { hip: [-15, 50], lean: 40, feet: STAND, rack: "back" },
          bar: "back",
          arrow: down(-58, 62),
        },
      },
      {
        name: "Push up",
        text: "Push the ground away with your whole foot. Your hips and your chest come up at the same time. Stand tall at the top.",
        moment: {
          body: { hip: [-7, 76], lean: 24, feet: STAND, rack: "back" },
          bar: "back",
          arrow: up(-58, 62),
        },
      },
    ],
    say: "Sit back. Push the ground away.",
    fixes: [
      ["The knees fall in", "Push your knees out, in line with your toes."],
      ["The heels come up", "Go less deep. Keep your weight on the whole foot."],
      ["The back gets round", "Use less weight. Keep your chest up and your belly tight."],
    ],
    muscles: [
      ["Front of the thigh", "makes the knee straight."],
      ["Bottom", "pushes the hips up."],
      ["Belly and back", "keep the back straight."],
    ],
    easier: ["Box squat", "Sit down on a box, then stand up."],
    harder: ["Bulgarian split squat", "One leg at a time."],
  },
  {
    slug: "one-leg-kettlebell-deadlift", // before the two deadlifts, which also match "One-leg Romanian deadlift"
    group: "Back of the thigh",
    match:
      /\b(single|one)[- ]leg(ged)?[- ]+((kettle[- ]?bell|kb|dumbbell|romanian|stiff[- ]leg(ged)?)[- ]+)*(deadlifts?|rdls?)\b/i,
    facts: {
      need: "A kettlebell or a dumbbell",
      amount: "3 × 6 to 8 each leg",
      rest: "1 min",
      speed: "Down in 3 s, up strong",
    },
    why: "In a sprint, a hop or a kick, one leg must hold the hips level. This exercise makes the back of the thigh and the side of the hip strong at the same time. It also shows which leg is weaker.",
    know: "Hold the weight on the side of the leg in the air. Do the weaker leg first, then the same number on the other leg. Stand near a wall and touch it when you lose your balance.",
    view: [-120, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Stand on one leg",
        text: "Bend the knee of the standing leg a little and keep it like that. Lift the other foot just off the ground. Let the weight hang.",
        moment: {
          body: {
            hip: [2, 93],
            feet: [
              [-16, 20, 45],
              [6, 8],
            ],
            hands: [[8, 91]],
          },
          bell: true,
        },
      },
      {
        name: "Leg back, chest down",
        text: "Push your hip back. The free leg goes back and the chest goes down together, like a see-saw. Keep the hips level. Stop when you feel a stretch.",
        moment: {
          body: {
            hip: [-10, 89],
            lean: 72,
            feet: [
              [-93, 67, 10],
              [6, 8],
            ],
            hands: [[38, 51]],
          },
          bell: true,
          arrow: down(90, 78),
        },
      },
      {
        name: "Push the hip forward",
        text: "Push the standing foot into the ground and bring the hip forward until you stand tall. The free leg comes back slowly.",
        moment: {
          body: {
            hip: [-3, 91],
            lean: 36,
            feet: [
              [-58, 28, 30],
              [6, 8],
            ],
            hands: [[28, 78]],
          },
          bell: true,
          arrow: up(90, 78),
        },
      },
    ],
    say: "Hip back. Hips level. Stand tall.",
    fixes: [
      ["The hip of the free leg turns up", "Point the toes of the free foot at the ground."],
      ["The back gets round", "Go less deep. Keep your chest long."],
      ["You lose your balance", "Hold a wall with one hand, or use no weight."],
    ],
    muscles: [
      ["Back of the thigh", "stops the weight and pulls you up."],
      ["Bottom", "pushes the hip forward and keeps the hips level."],
      ["Belly and back", "keep the back flat."],
    ],
    easier: ["Romanian deadlift", "The same move, on two legs."],
    harder: ["One-leg deadlift with a longer way down", "Stand on a low step, so the weight can go lower."],
  },
  {
    slug: "deadlift",
    group: "Strong legs",
    match: /^(trap[- ]?bar |hex[- ]?bar |conventional )?deadlifts?\b/i,
    facts: { need: "A bar with weights", amount: "3 × 4 to 6", rest: "2 to 3 min", speed: "Strong and smooth" },
    why: "A sprint start is a strong push of the hips. The deadlift trains the same push with a heavy weight.",
    know: "Think of it as a push with the legs, not a pull with the arms. A trap bar (a bar that you stand in) is easier to learn.",
    view: [-110, 220],
    top: 204,
    cover: 0,
    steps: [
      {
        name: "Hold the bar",
        text: "Stand with the bar over the middle of your feet. Bend your hips and knees and take the bar. Make your back flat and your arms straight.",
        moment: { body: { hip: [-20, 56], lean: 66, feet: STAND, hands: [[12, 24]] }, bar: "hands" },
      },
      {
        name: "Push the ground away",
        text: "Push with your legs. The hips and the shoulders come up together. Keep the bar close to your legs all the time.",
        moment: {
          body: { hip: [-14, 80], lean: 42, feet: STAND, hands: [[12, 65]] },
          bar: "hands",
          arrow: up(58, 50),
        },
      },
      {
        name: "Stand tall",
        text: "Push your hips forward until you stand straight. Do not lean back. Then put the bar down the same way, with a flat back.",
        moment: { body: { hip: [2, 94], feet: STAND, hands: [[10, 92]] }, bar: "hands" },
      },
    ],
    say: "Flat back. Push the ground away.",
    fixes: [
      ["The back gets round", "Use less weight. Pull your shoulders back and down before you lift."],
      ["The hips go up first", "Lift your chest at the same time as your hips."],
      ["The bar moves away from you", "Let it nearly touch your legs on the way up."],
    ],
    muscles: [
      ["Bottom", "pushes the hips forward."],
      ["Back of the thigh", "helps the hips to get straight."],
      ["Front of the thigh", "starts the lift."],
      ["Belly and back", "keep the back flat."],
    ],
    easier: ["Romanian deadlift", "Less weight, and the bar stays off the ground."],
    harder: ["Power clean", "The same start, but very fast."],
  },
  {
    slug: "hip-thrust",
    group: "Strong legs",
    match: /\bhip[- ]?thrusts?\b|\bglute[- ]?bridges?\b/i,
    facts: {
      need: "A bench, a weight or a bar",
      amount: "3 × 8 to 10",
      rest: "90 s to 2 min",
      speed: "Up strong, down slowly",
    },
    why: "Your bottom is the strongest muscle in a sprint. It pushes the leg back. This exercise trains it with straight hips, as at the end of a push.",
    know: "Put a thick pad between the bar and your hips. With no bench, do it on the ground. Then its name is glute bridge.",
    view: [-112, 220],
    top: 150,
    cover: 1,
    steps: [
      {
        name: "Back on the bench",
        text: "Sit on the ground with your upper back on the bench. Put your feet flat, as wide as your hips. The weight is on your hips.",
        moment: {
          body: { hip: [0, 23], lean: -54, feet: [[58, 8]], hands: [[6, 40]] },
          boxes: [[-84, 42, 40]],
          bar: "hip",
        },
      },
      {
        name: "Push the hips up",
        text: "Push through your heels until your body is level from the knees to the shoulders. Squeeze your bottom and hold for one second.",
        moment: {
          body: { hip: [8, 51], lean: -90, feet: [[58, 8]], hands: [[10, 64]] },
          boxes: [[-84, 42, 40]],
          bar: "hip",
          arrow: up(40, 72),
        },
      },
      {
        name: "Slowly down",
        text: "Let the hips go down slowly, for about 2 seconds. Nearly touch the ground. Then push up again.",
        moment: {
          body: { hip: [4, 35], lean: -71, feet: [[58, 8]], hands: [[8, 50]] },
          boxes: [[-84, 42, 40]],
          bar: "hip",
          arrow: down(40, 72),
        },
      },
    ],
    say: "Heels down. Hips to the sky.",
    fixes: [
      ["The lower back bends", "Pull your ribs down. Stop when the body is level."],
      ["You feel it in the thighs, not in the bottom", "Move your feet a little closer to you."],
      ["The knees fall in", "Push your knees out, in line with your toes."],
    ],
    muscles: [
      ["Bottom", "pushes the hips up."],
      ["Back of the thigh", "helps to push."],
      ["Belly and back", "keep the ribs down."],
    ],
    easier: ["Floor bridge", "Back on the ground, no weight."],
    harder: ["One-leg hip thrust", "The other foot is in the air."],
  },
  {
    slug: "lunge",
    group: "Strong legs",
    match: /\blunges?\b/i,
    facts: { need: "No weight, or two dumbbells", amount: "3 × 8 each leg", rest: "90 s", speed: "Slow and steady" },
    why: "In a sprint you are always on one leg. The lunge makes each leg strong and teaches the hips to stay level.",
    know: "A lunge that goes back (reverse lunge) is kinder to the knees. Start with that one if your knees are sensitive.",
    view: [-95, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Stand tall",
        text: "Stand with your feet as wide as your hips. Hold the weights beside you. Look straight ahead.",
        moment: { body: { hip: [0, 94], feet: STAND }, weights: true },
      },
      {
        name: "Step and go down",
        text: "Take a big step forward. Go straight down until both knees are bent about 90°. The back knee nearly touches the ground.",
        moment: {
          body: {
            hip: [20, 57],
            lean: 5,
            feet: [
              [60, 8],
              [-31, 21, 8],
            ],
          },
          weights: true,
          arrow: down(96, 62),
        },
      },
      {
        name: "Push back",
        text: "Push the front foot into the ground and step back to the start. Keep your body tall. Then use the other leg.",
        moment: {
          body: {
            hip: [2, 88],
            lean: 4,
            feet: [
              [40, 34, 100],
              [0, 8],
            ],
          },
          weights: true,
          arrow: [
            [100, 60],
            [66, 60],
          ],
        },
      },
    ],
    say: "Big step. Straight down. Push back.",
    fixes: [
      ["The front heel comes up", "Take a bigger step."],
      ["The body falls forward", "Use less weight. Keep your chest up."],
      ["You lose your balance", "Put your feet as wide as your hips, not on one line."],
    ],
    muscles: [
      ["Front of the thigh", "stops you and pushes you back."],
      ["Bottom", "pushes the hips up."],
      ["Belly and back", "keep the body tall."],
    ],
    easier: ["Reverse lunge", "Step back, not forward."],
    harder: ["Bulgarian split squat", "The back foot is on a bench."],
  },
  {
    slug: "bulgarian-split-squat",
    group: "Strong legs",
    match: /\bsplit[- ]?squats?\b/i,
    facts: {
      need: "A bench, two dumbbells",
      amount: "3 × 6 to 8 each leg",
      rest: "2 min",
      speed: "Down slowly, up strong",
    },
    why: "One leg does nearly all the work, as in a sprint. It gives a harder push in the first steps. It also shows you if one leg is weaker.",
    know: "Start with the weaker leg. Then do the same number with the strong leg, not more.",
    view: [-112, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Back foot up",
        text: "Stand in front of a bench and put the top of one foot on it. The front foot is flat, a big step in front of the bench.",
        moment: {
          body: {
            hip: [20, 90],
            lean: 5,
            feet: [
              [34, 8],
              [-50, 47, -60],
            ],
          },
          boxes: [[-106, 60, 40]],
          weights: true,
        },
      },
      {
        name: "Go down",
        text: "Go straight down until the front thigh is nearly level. Lean your body a little forward. Keep the front heel on the ground.",
        moment: {
          body: {
            hip: [0, 58],
            lean: 14,
            feet: [
              [34, 8],
              [-50, 47, -60],
            ],
          },
          boxes: [[-106, 60, 40]],
          weights: true,
          arrow: down(78, 62),
        },
      },
      {
        name: "Push up",
        text: "Push through the whole front foot and stand up. The back leg only helps you to balance. Do all repetitions, then change legs.",
        moment: {
          body: {
            hip: [12, 78],
            lean: 10,
            feet: [
              [34, 8],
              [-50, 47, -60],
            ],
          },
          boxes: [[-106, 60, 40]],
          weights: true,
          arrow: up(78, 62),
        },
      },
    ],
    say: "Straight down. Front foot pushes.",
    fixes: [
      ["The front knee falls in", "Push the knee out, in line with your toes."],
      ["The back leg works too much", "Put more of your weight on the front foot."],
      ["You lose your balance", "Start with no weight, next to a wall."],
    ],
    muscles: [
      ["Front of the thigh", "makes the knee straight."],
      ["Bottom", "pushes the hips up."],
      ["Front of the hip", "gets a stretch on the back leg."],
      ["Belly and back", "keep the body still."],
    ],
    easier: ["Lunge", "Both feet are on the ground."],
    harder: ["Power step-up", "One leg, but fast."],
  },
  {
    slug: "romanian-deadlift",
    group: "Back of the thigh",
    match: /\bromanian[- ]+deadlifts?\b|\brdls?\b/i,
    facts: { need: "A bar or two dumbbells", amount: "3 × 6 to 8", rest: "2 min", speed: "Down in 3 s, up strong" },
    why: "At speed, the back of the thigh must stop the leg and pull it back. It works hard while it is long. This exercise prepares it for that.",
    know: "Go down only as far as your back stays flat. For most people the bar stops just below the knee.",
    view: [-110, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Stand tall",
        text: "Hold the bar in front of your thighs. Bend your knees a little and keep them like that. Pull your shoulders back.",
        moment: { body: { hip: [2, 93], feet: STAND, hands: [[10, 91]] }, bar: "hands" },
      },
      {
        name: "Hips back",
        text: "Push your hips back, as if you close a door with your bottom. The bar goes down close to your legs. Stop when you feel a stretch.",
        moment: {
          body: { hip: [-16, 88], lean: 74, feet: STAND, hands: [[16, 50]] },
          bar: "hands",
          arrow: [
            [-32, 112],
            [-66, 112],
          ],
        },
      },
      {
        name: "Hips forward",
        text: "Push your hips forward and stand up. Squeeze your bottom at the top. Your back does not move: only the hips do.",
        moment: {
          body: { hip: [-7, 91], lean: 38, feet: STAND, hands: [[14, 78]] },
          bar: "hands",
          arrow: [
            [-66, 112],
            [-32, 112],
          ],
        },
      },
    ],
    say: "Hips back. Flat back. Hips forward.",
    fixes: [
      ["The back gets round", "Go less deep. Keep your chest long."],
      ["The knees bend more and more", "This is not a squat. Keep the shins straight up."],
      ["The bar moves away from you", "Let it nearly touch your legs."],
    ],
    muscles: [
      ["Back of the thigh", "stops the weight and pulls you up."],
      ["Bottom", "pushes the hips forward."],
      ["Belly and back", "keep the back flat."],
    ],
    easier: ["Hip hinge with a stick", "No weight, a stick along your back."],
    harder: ["One-leg kettlebell deadlift", "The other leg goes back in the air."],
  },
  {
    slug: "nordic-curl",
    group: "Back of the thigh",
    match: /\bnordic\b/i,
    facts: { need: "A partner, a soft mat", amount: "2 × 3 to 5", rest: "2 min", speed: "As slow as you can" },
    why: "Most sprint injuries are at the back of the thigh. Studies show that athletes who do this exercise have fewer of them.",
    know: "You will be very sore after the first time. So start with few repetitions, one day a week. Add one or two each week.",
    view: [-164, 304],
    top: 170,
    cover: 1,
    steps: [
      {
        name: "Kneel",
        text: "Kneel on a soft mat. Your partner holds your ankles on the ground. Make one line from your knees to your head.",
        moment: {
          body: { hip: [0, 51], feet: [[-43, 9, -60]], hands: [[16, 84]] },
          partner: { hip: [-92, 51], lean: 72, feet: [[-132, 9, -60]], hands: [[-46, 17]] },
        },
      },
      {
        name: "Lean, very slowly",
        text: "Let your body fall forward as slowly as you can, for 3 to 5 seconds. Keep the hips straight. The back of your thighs is the brake.",
        moment: {
          body: { hip: [24, 44], lean: 33, feet: [[-43, 9, -60]], hands: [[70, 70]] },
          partner: { hip: [-92, 51], lean: 72, feet: [[-132, 9, -60]], hands: [[-46, 17]] },
          arrow: [
            [82, 116],
            [106, 88],
          ],
        },
      },
      {
        name: "Catch yourself",
        text: "When you cannot hold any more, put your hands on the ground and land softly. Push yourself back up with your arms.",
        moment: {
          body: { hip: [42, 22], lean: 72, feet: [[-43, 9, -60]], hands: [[98, 5]] },
          partner: { hip: [-92, 51], lean: 72, feet: [[-132, 9, -60]], hands: [[-46, 17]] },
        },
      },
    ],
    say: "One line. Slow. Slower.",
    fixes: [
      ["The hips bend", "Squeeze your bottom and push the hips forward."],
      ["You fall fast from the start", "Go only a small way down, then come back."],
      ["The knees hurt", "Use a thicker mat. The weight is below the knee, not on it."],
    ],
    muscles: [
      ["Back of the thigh", "is the brake."],
      ["Bottom", "keeps the hips straight."],
      ["Belly and back", "keep the body in one line."],
    ],
    easier: ["Hamstring slides", "On your back, slide your heels out slowly."],
    harder: ["Full Nordic", "Slow to the ground, and back up with no arms."],
  },
  {
    slug: "hamstring-slides",
    group: "Back of the thigh",
    match:
      /\b(hamstring|heel|leg|towel)[- ]+(slides?|sliders?)\b|\bslid(er?|ing)[- ]+((hamstring|leg)[- ]+)?curls?\b/i,
    facts: {
      need: "A smooth floor, and a towel or 2 sliders",
      amount: "3 × 6 to 8",
      rest: "90 s",
      speed: "3 to 5 s out, then back",
    },
    why: "The back of the thigh must be strong when it is long. That is how it works in a sprint, just before the foot lands. This is an easier step before the Nordic curl.",
    know: "You can be sore after the first time, so start with 2 sets. Keep the hips up all the time. No smooth floor? Wear socks on a wooden floor.",
    view: [-110, 220],
    top: 130,
    cover: 1,
    steps: [
      {
        name: "Hips up",
        text: "Lie on your back with your heels on the towel and your knees bent. Lift your hips until your body is one line, from the knees to the shoulders.",
        moment: {
          body: { hip: [0, 33], lean: -112, feet: [[46, 10, 110]], hands: [[4, 6]] },
          boxes: [[32, 40, 0]],
          arrow: up(-16, 58),
        },
      },
      {
        name: "Slide out, slowly",
        text: "Slide your heels away from you for 3 to 5 seconds. Keep the hips up. The back of your thighs is the brake.",
        moment: {
          body: { hip: [0, 28], lean: -106, feet: [[80, 10, 155]], hands: [[4, 6]] },
          boxes: [[66, 40, 0]],
          arrow: [
            [40, 62],
            [88, 62],
          ],
        },
      },
      {
        name: "Pull back",
        text: "Pull your heels back under your knees, with the hips up. Too hard? Put the hips down first, then bring the feet back.",
        moment: {
          body: { hip: [0, 32], lean: -111, feet: [[58, 10, 125]], hands: [[4, 6]] },
          boxes: [[44, 40, 0]],
          arrow: [
            [88, 78],
            [40, 78],
          ],
        },
      },
    ],
    say: "Hips up. Slow out. Pull back.",
    fixes: [
      ["The hips drop", "Slide less far, or do only the way out."],
      ["The feet go out fast", "Slow down. Count to 3."],
      ["The lower back hurts", "Pull the ribs down and squeeze your bottom. Lift the hips less high."],
    ],
    muscles: [
      ["Back of the thigh", "is the brake, and pulls the feet back."],
      ["Bottom", "keeps the hips up."],
      ["Belly and back", "keep the body in one line."],
    ],
    easier: ["Glute bridge", "Lift the hips, with the feet still."],
    harder: ["Nordic curl", "Kneel, and lower your whole body slowly."],
  },
  {
    slug: "power-step-up",
    group: "Power",
    match: /\bstep[- ]?ups?\b/i,
    facts: {
      need: "A strong box, about 40 cm",
      amount: "3 × 4 to 5 each leg",
      rest: "2 min",
      speed: "As fast as you can",
    },
    why: "The hip, the knee and the ankle get straight together, and the other knee drives up. This is the same shape as your first steps.",
    know: "The front leg does the work. Do not jump off the back foot. The knee on the box is bent about 90° or a little less.",
    view: [-90, 220],
    top: 250,
    cover: 2,
    steps: [
      {
        name: "One foot on the box",
        text: "Put your whole front foot on the box. Lean a little forward, with your weight on that foot. The arms are ready.",
        moment: {
          body: {
            hip: [4, 88],
            lean: 18,
            feet: [
              [42, 48, 90],
              [-8, 8],
            ],
            hands: [
              [-6, 98],
              [46, 116],
            ],
          },
          boxes: [[22, 62, 40]],
        },
      },
      {
        name: "Push fast",
        text: "Push down into the box as fast as you can. Get long: hip, knee and ankle. The back foot only leaves the ground.",
        moment: {
          body: {
            hip: [28, 116],
            lean: 12,
            feet: [
              [42, 48, 90],
              [0, 38, 40],
            ],
            hands: [
              [28, 126],
              [62, 146],
            ],
          },
          boxes: [[22, 62, 40]],
          arrow: up(-30, 110),
        },
      },
      {
        name: "Knee up, get tall",
        text: "Drive the other knee up to your hip and stand on your toes. You can leave the box with a small jump. Step down slowly.",
        moment: {
          body: {
            hip: [44, 144],
            lean: 3,
            feet: [
              [42, 59, 45],
              [86, 101],
            ],
            hands: [
              [76, 188],
              [22, 150],
            ],
          },
          boxes: [[22, 62, 40]],
          arrow: up(112, 130),
        },
      },
    ],
    say: "Push the box down. Knee up.",
    fixes: [
      ["You push off the back foot", "Lift the toes of the back foot before you start."],
      ["The knee falls in", "Use a lower box. Keep the knee over the toes."],
      ["You get slow", "Stop the set. Power work must be fast."],
    ],
    muscles: [
      ["Bottom", "pushes the hip straight."],
      ["Front of the thigh", "makes the knee straight."],
      ["Calf", "gives the last push."],
      ["Front of the hip", "drives the other knee up."],
    ],
    easier: ["Slow step-up", "Step up slowly on a low box."],
    harder: ["Bounding", "Jump from leg to leg, with no box."],
  },
  {
    slug: "jump-squat",
    group: "Power",
    match: /\bjump[- ]?squats?\b|\bsquat[- ]?jumps?\b/i,
    facts: { need: "Flat ground", amount: "3 × 4 to 5", rest: "2 min", speed: "As high as you can" },
    why: "A strong leg that is slow does not help a sprinter much. This jump trains you to use your strength in a very short time.",
    know: "Do it with no weight first. Later you can hold light dumbbells. Heavy weights make it slow, and then it is not power any more.",
    view: [-110, 220],
    top: 250,
    cover: 1,
    steps: [
      {
        name: "Dip",
        text: "Go down to a half squat and swing the arms back. Keep your chest up and your heels on the ground.",
        moment: { body: { hip: [-14, 64], lean: 36, feet: STAND, hands: [[-22, 74]] }, arrow: down(62, 60) },
      },
      {
        name: "Jump",
        text: "Push the ground away and jump as high as you can. The hips, knees and ankles get straight. The arms swing up.",
        moment: {
          body: {
            hip: [4, 120.8],
            lean: 3,
            feet: [
              [2, 34, 38],
              [6, 34, 38],
            ],
            hands: [[34, 202]],
          },
          arrow: up(62, 90),
        },
      },
      {
        name: "Land softly",
        text: "Land on both feet at the same time and bend your knees. Make no noise. Stand still for one second, then start again.",
        moment: { body: { hip: [-12, 72], lean: 30, feet: STAND, hands: [[44, 92]] } },
      },
    ],
    say: "Down. Boom. Land like a cat.",
    fixes: [
      ["You land loudly", "Bend your knees more. Jump a little lower."],
      ["The knees fall in when you land", "Push the knees out. Land with your feet wider."],
      ["You go down too deep", "A half squat is enough. Think: quick down, quick up."],
    ],
    muscles: [
      ["Front of the thigh", "makes the knee straight."],
      ["Bottom", "pushes the hips up."],
      ["Calf", "gives the last push."],
    ],
    easier: ["Squat", "Slow, with no jump."],
    harder: ["Box jump", "Jump onto a box."],
  },
  {
    slug: "box-jump",
    group: "Power",
    match: /\bbox[- ]?jumps?\b/i,
    facts: { need: "A strong box, 30 to 60 cm", amount: "3 × 3 to 5", rest: "2 min", speed: "As fast as you can" },
    why: "It trains the fast push of both legs. The box catches you early, so the landing is easy for your knees.",
    know: "The box is not a test. Choose a height where you land nearly tall. If you land in a deep squat, the box is too high.",
    view: [-90, 220],
    top: 240,
    cover: 1,
    steps: [
      {
        name: "Dip",
        text: "Stand one foot length from the box. Go down to a half squat and swing the arms back.",
        moment: {
          body: { hip: [-18, 64], lean: 38, feet: STAND, hands: [[-26, 74]] },
          boxes: [[42, 74, 45]],
        },
      },
      {
        name: "Jump",
        text: "Push hard and swing the arms up. Get long first. Then lift your knees and bring your feet over the box.",
        moment: {
          body: {
            hip: [30, 134],
            lean: 18,
            feet: [
              [50, 74, 94],
              [54, 74, 94],
            ],
            hands: [[80, 200]],
          },
          boxes: [[42, 74, 45]],
          arrow: [
            [-40, 110],
            [-16, 146],
          ],
        },
      },
      {
        name: "Land and stand up",
        text: "Land softly with both feet flat on the box. Stand up tall. Then step down, one foot at a time. Do not jump down.",
        moment: {
          body: {
            hip: [58, 108],
            lean: 28,
            feet: [
              [72, 53, 90],
              [76, 53, 90],
            ],
            hands: [[112, 138]],
          },
          boxes: [[42, 74, 45]],
        },
      },
    ],
    say: "Arms up. Push. Land soft.",
    fixes: [
      ["You land in a deep squat", "Use a lower box."],
      ["The toes hit the box", "Stand a little closer, or use a soft box."],
      ["You jump down backwards", "Step down. Jumping down makes the calf and heel tired for nothing."],
    ],
    muscles: [
      ["Bottom", "pushes the hips up."],
      ["Front of the thigh", "makes the knee straight."],
      ["Calf", "gives the last push."],
      ["Front of the hip", "lifts the knees."],
    ],
    easier: ["Jump squat", "No box."],
    harder: ["One-leg box jump", "Start from one leg, on a low box."],
  },
  {
    slug: "side-jump-and-hold", // before the other landings and bounding, which also match "hop and hold" and "bounds"
    group: "Power",
    match: /\b(side(ways)?|lateral)[- ]+(jump|hop|bound)(s|ing)?\b|\bskater[- ]+(jump|hop|bound)s?\b/i,
    facts: { need: "Flat ground", amount: "3 × 4 each side", rest: "1 min", speed: "Jump fast, land still" },
    why: "In a turn, a tackle or a fast step to the side, one leg must stop your whole body. Most jumps go up or forward. This one goes to the side.",
    know: "Start only when your one-leg landings are still and you have no pain. Begin with a small jump. Make it longer only when each landing is still. The pictures are from the front.",
    view: [-110, 220],
    top: 235,
    cover: 1,
    steps: [
      {
        name: "Stand on one leg",
        text: "Stand on the leg that is far from where you will go. Bend the knee a little, over the toes, and bring the arms in.",
        moment: {
          body: {
            hip: [-30, 84],
            lean: 8,
            facing: -1,
            knees: [-1, 1],
            feet: [
              [-38, 8],
              [-14, 35, 90, 16],
            ],
            hands: [
              [-34, 112],
              [-10, 112],
            ],
          },
          arrow: [
            [30, 90],
            [76, 90],
          ],
        },
      },
      {
        name: "Jump to the side",
        text: "Push the ground away to the side. Jump to the other leg. Look at the place where you will land.",
        moment: {
          body: {
            hip: [0, 104],
            lean: 6,
            facing: -1,
            knees: [-1, 1],
            feet: [
              [-48, 30],
              [38, 32],
            ],
            hands: [
              [-52, 142],
              [62, 142],
            ],
          },
          arrow: [
            [-24, 212],
            [30, 212],
          ],
        },
      },
      {
        name: "Land and hold",
        text: "Land soft on the other leg. Bend the knee, over the toes. Keep the hips level and the chest over the foot. Freeze for 3 seconds.",
        moment: {
          body: {
            hip: [30, 82],
            lean: 2,
            facing: -1,
            knees: [-1, 1],
            feet: [
              [15, 34, 90, 16],
              [39, 8],
            ],
            hands: [
              [-24, 124],
              [87, 124],
            ],
          },
          words: [-98, 165, "Hold 3 s"],
        },
      },
    ],
    say: "Push. Land soft. Freeze.",
    fixes: [
      ["The knee falls in", "Make the jump shorter. Push the knee out over the toes."],
      ["The body falls over the foot", "Jump less far. Keep the chest over the foot and the belt level."],
      ["You take an extra step", "Jump less far, until you can hold still for 3 seconds."],
    ],
    muscles: [
      ["Bottom", "pushes you to the side and holds the hip level."],
      ["Front of the thigh", "catches you as you land."],
      ["Inner thigh", "keeps the leg from sliding out."],
      ["Calf", "keeps the ankle still."],
    ],
    easier: ["One-leg hop and hold", "A small hop forward, on the same leg."],
    harder: ["Side jumps with no stop", "Jump from leg to leg, 5 times each side, with a short time on the ground."],
  },
  {
    slug: "one-leg-hop-and-hold", // before jump-and-stick, which also matches "hop and hold"
    group: "Power",
    match:
      /\b(single|one)[- ]leg(ged)?[- ]+((forward|small)[- ]+)?((hop|jump)s?[- ]+((and|&|n|to)[- ]+)?(stick|hold)s?|landings?)\b/i,
    facts: { need: "Flat ground", amount: "3 × 5 each leg", rest: "1 min", speed: "Small hop, land still" },
    why: "In a sprint, a turn or a kick, you land on one leg. That leg must hold the knee, the hip and the body in one line. Two legs can hide a weak side. One leg cannot.",
    know: "Start only when your two-leg landings are still and you have no pain. Do the weaker leg first, then the same number on the other leg. Film it from the front to see the knee.",
    view: [-110, 220],
    top: 250,
    cover: 2,
    steps: [
      {
        name: "Dip on one leg",
        text: "Stand on one leg, with the other foot off the ground behind you. Bend the knee a little and swing the arms back.",
        moment: {
          body: {
            hip: [-10, 78],
            lean: 22,
            feet: [
              [2, 8],
              [-34, 44, 30],
            ],
            hands: [[-24, 90]],
          },
          arrow: down(62, 60),
        },
      },
      {
        name: "Small hop",
        text: "Hop a short way forward, about 30 cm. Do not go far or high.",
        moment: {
          body: {
            hip: [4, 104],
            lean: 10,
            feet: [
              [2, 22, 50],
              [-28, 62, 30],
            ],
            hands: [[34, 146]],
          },
          arrow: [
            [56, 110],
            [100, 110],
          ],
        },
      },
      {
        name: "Land and hold",
        text: "Land soft on the same leg. Bend the knee, with the knee over the toes and the hips level. Freeze for 3 seconds.",
        moment: {
          body: {
            hip: [-12, 70],
            lean: 30,
            feet: [
              [2, 8],
              [-38, 42, 30],
            ],
            hands: [[38, 96]],
          },
          words: [44, 150, "Hold 3 s"],
        },
      },
    ],
    say: "Land soft. Hips level. Freeze.",
    fixes: [
      ["The knee falls in", "Go back to two legs. Then make a smaller hop, with the knee over the toes."],
      ["The other foot touches the ground", "Make a smaller hop, until you can hold still for 3 seconds."],
      ["The body leans to the side", "Keep the chest over the foot. Keep your belt level."],
    ],
    muscles: [
      ["Bottom", "keeps the hips level and the knee over the toes."],
      ["Front of the thigh", "catches you as you land."],
      ["Calf", "keeps the ankle still."],
    ],
    easier: ["Jump and stick", "The same landing, on two legs."],
    harder: ["Side jump and hold", "Jump to the side, from one leg to the other, and hold."],
  },
  {
    slug: "jump-and-stick",
    group: "Power",
    match:
      /\b(jump|hop)s?[- ]+(and|&|n)[- ]+(stick|hold)s?\b|\bstick(ed)?[- ]+(landings?|the landing)\b|\b(drop|stuck)[- ]+landings?\b/i,
    facts: { need: "Flat ground, later a low box", amount: "3 × 5", rest: "1 min", speed: "Jump fast, land still" },
    why: "A knee that falls in as you land is a big cause of knee injuries (the ACL, a strong band inside the knee). Here you practise the landing until it is the same every time.",
    know: "The landing is the exercise, not the height. Jump only as high as you can land still. Use a mirror, or film it from the front.",
    view: [-110, 220],
    top: 250,
    cover: 2,
    steps: [
      {
        name: "Dip",
        text: "Stand with the feet hip-wide. Go down to a quarter squat and swing the arms back.",
        moment: { body: { hip: [-14, 64], lean: 36, feet: STAND, hands: [[-22, 74]] }, arrow: down(62, 60) },
      },
      {
        name: "Jump",
        text: "Jump up, not too high. Look at the place where you will land.",
        moment: {
          body: {
            hip: [4, 120.8],
            lean: 3,
            feet: [
              [2, 34, 38],
              [6, 34, 38],
            ],
            hands: [[34, 202]],
          },
          arrow: up(62, 90),
        },
      },
      {
        name: "Land and hold",
        text: "Land soft on both feet, the balls of the feet first. Bend the knees, with the knees over the toes. Freeze for 3 seconds.",
        moment: {
          body: { hip: [-14, 70], lean: 32, feet: STAND, hands: [[40, 90]] },
          words: [44, 150, "Hold 3 s"],
        },
      },
    ],
    say: "Land soft. Knees over toes. Freeze.",
    fixes: [
      ["The knees fall in", "Push the knees out over the toes. Jump lower."],
      ["You land loudly, on the heels", "Land on the balls of the feet first, then the heels. Bend the knees more."],
      ["You wobble or take a step", "Jump lower, until you can hold still for 3 seconds."],
    ],
    muscles: [
      ["Bottom", "keeps the knee over the toes."],
      ["Front of the thigh", "catches you as you land."],
      ["Calf", "makes the landing soft."],
    ],
    easier: ["Snap-down", "Drop into the landing position with no jump."],
    harder: ["One-leg hop and hold", "A small hop on one leg. Land on the same leg and hold."],
  },
  {
    slug: "standing-long-jump",
    group: "Power",
    match: /\b(standing[- ]+)?(long|broad)[- ]+jumps?\b/i,
    facts: { need: "Grass, sand or a mat", amount: "3 × 3", rest: "2 min", speed: "As far as you can" },
    why: "A start push goes forward, not only up. Athletes who jump far from a stand are often fast over the first 10 m.",
    know: "It is also a good test. Film it with the Standing long jump test in the menu, and do it again after 4 weeks.",
    view: [-95, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Dip and lean",
        text: "Stand with your feet as wide as your hips. Go down, lean forward and swing your arms back.",
        moment: { body: { hip: [-14, 64], lean: 46, feet: STAND, hands: [[-18, 78]] } },
      },
      {
        name: "Push far",
        text: "Swing the arms forward and push the ground back. Get long. Then bring your knees up and your feet in front of you.",
        moment: {
          body: {
            hip: [4, 84],
            lean: 24,
            feet: [
              [60, 44, 112],
              [64, 46, 112],
            ],
            hands: [[74, 142]],
          },
          arrow: [
            [56, 168],
            [104, 168],
          ],
        },
      },
      {
        name: "Land and stay",
        text: "Land on both heels and bend your knees deep. The hips come forward over your feet. Stay there. Do not fall back.",
        moment: { body: { hip: [-18, 50], lean: 42, feet: STAND, hands: [[58, 78]] } },
      },
    ],
    say: "Arms back. Lean. Fly.",
    fixes: [
      ["You jump up, not forward", "Lean more before you push."],
      ["You fall back when you land", "Swing your arms forward and bend your knees more."],
      ["The arms do nothing", "Practise the swing: back, then hard to the front."],
    ],
    muscles: [
      ["Bottom", "pushes you forward."],
      ["Back of the thigh", "helps to push."],
      ["Front of the thigh", "makes the knee straight and stops you."],
      ["Calf", "gives the last push."],
    ],
    easier: ["Jump squat", "Jump up, not far."],
    harder: ["Bounding", "Many jumps, from leg to leg."],
  },
  {
    slug: "medicine-ball-throw",
    group: "Power",
    match: /\bmed(icine)?[- ]?ball\b.*\bthrows?\b|\bthrows?\b.*\bmed(icine)?[- ]?ball\b/i,
    facts: {
      need: "A heavy ball, 2 to 5 kg",
      amount: "3 × 4 to 5",
      rest: "90 s to 2 min",
      speed: "As hard as you can",
    },
    why: "The push starts in the legs, goes through the middle of the body and ends in the hands. It is a start push that you can see fly.",
    know: "Choose a ball that flies far. If it falls down in front of you, it is too heavy. Look that nobody is in front of you.",
    view: [-92, 220],
    top: 225,
    cover: 1,
    steps: [
      {
        name: "Squat with the ball",
        text: "Hold the ball at your chest, with your elbows down. Sit back to a half squat. Keep your chest up.",
        moment: { body: { hip: [-14, 66], lean: 34, feet: STAND, hands: [[34, 92]] }, ball: [42, 92] },
      },
      {
        name: "Push with everything",
        text: "Push the ground away and fall a little forward. Get long from your toes to your hands. The legs start, the arms finish.",
        moment: {
          body: { hip: [8, 104], lean: 16, feet: ON_TOES, hands: [[60, 172]] },
          ball: [72, 180],
        },
      },
      {
        name: "Let it fly",
        text: "Throw the ball forward and up. Take one step to catch yourself. Walk to the ball and get ready again.",
        moment: {
          body: {
            hip: [16, 88],
            lean: 22,
            feet: [
              [42, 8],
              [-34, 24, 38],
            ],
            hands: [[76, 158]],
          },
          ball: [104, 190],
          arrow: [
            [70, 186],
            [86, 200],
          ],
        },
      },
    ],
    say: "Legs first. Then throw.",
    fixes: [
      ["Only the arms throw", "Wait with the arms. First push the ground away."],
      ["The ball goes straight up", "Fall forward before you throw."],
      ["The back bends far back", "Keep your belly tight. Use a lighter ball."],
    ],
    muscles: [
      ["Bottom", "pushes the hips forward."],
      ["Front of the thigh", "makes the knee straight."],
      ["Shoulders and arms", "finish the throw."],
      ["Belly and back", "send the push from the legs to the arms."],
    ],
    easier: ["Chest pass from the knees", "Kneel and push the ball forward."],
    harder: ["Throw and sprint", "Throw, then sprint 10 m after the ball."],
  },
  {
    slug: "power-clean",
    group: "Power",
    match: /\b(power|hang)[- ]+cleans?\b/i,
    facts: { need: "A bar, a coach", amount: "4 × 3", rest: "2 to 3 min", speed: "Slow from the ground, then fast" },
    why: "The hips, knees and ankles get straight very fast, against a weight. That is the same as a strong push from the start.",
    know: "It takes weeks to learn. Start with a stick or an empty bar. If you have no coach, do box jumps and ball throws. They train a fast push too, and they are easier to learn.",
    view: [-110, 220],
    top: 225,
    cover: 2,
    steps: [
      {
        name: "Start like a deadlift",
        text: "Hold the bar with a flat back and straight arms. Push it slowly from the ground to just above your knees.",
        moment: { body: { hip: [-20, 58], lean: 64, feet: STAND, hands: [[12, 27]] }, bar: "hands" },
      },
      {
        name: "Jump with the bar",
        text: "Now push as if you jump: hips, knees and ankles get straight very fast. Keep the bar close and the arms long.",
        moment: {
          body: { hip: [4, 105], lean: 0, feet: ON_TOES, hands: [[12, 101]] },
          bar: "hands",
          arrow: up(60, 96),
        },
      },
      {
        name: "Catch it",
        text: "Turn your elbows fast under the bar. Catch it on the front of your shoulders with soft knees. Then stand up.",
        moment: { body: { hip: [-12, 74], lean: 16, feet: STAND, rack: "front" }, bar: "front" },
      },
    ],
    say: "Slow. Then jump. Fast elbows.",
    fixes: [
      ["The arms pull too soon", "Keep the arms long until your hips are straight."],
      ["The bar swings away from you", "Let it nearly touch your thighs."],
      ["You catch it with low elbows", "Use less weight. Point your elbows forward."],
    ],
    muscles: [
      ["Bottom", "pushes the hips forward."],
      ["Front of the thigh", "makes the knee straight."],
      ["Calf", "gives the last push."],
      ["Shoulders and arms", "catch the bar."],
      ["Belly and back", "keep the back flat."],
    ],
    easier: ["Deadlift", "Only the first part, and slow."],
    harder: ["Hang power clean", "Start with the bar above the knees."],
  },
  {
    slug: "kettlebell-swing",
    group: "Power",
    match: /\b(kettle[- ]?bell|kb)[- ]+((russian|two[- ]hand(ed)?)[- ]+)?swings?\b|^(russian[- ]+)?swings?$/i,
    facts: { need: "A kettlebell, 8 to 16 kg", amount: "3 × 8 to 10", rest: "90 s", speed: "Fast hips, loose arms" },
    why: "The hips get straight fast, against a weight. That is the same push as in a jump and at the start of a sprint. It is easier to learn than a power clean.",
    know: "It is not a squat, and the arms do not lift. The hips throw the weight, and it floats up to your chest. Learn the Romanian deadlift first, then swing a light weight.",
    view: [-110, 220],
    top: 204,
    cover: 2,
    steps: [
      {
        name: "Hips back",
        text: "Put the kettlebell on the ground, one foot length in front of you. Feet a little wider than your hips. Push your hips back, keep your back flat and take the handle with both hands.",
        moment: { body: { hip: [-22, 64], lean: 62, feet: STAND, hands: [[38, 36]] }, bell: true },
      },
      {
        name: "Between the legs",
        text: "Pull the kettlebell back between your legs, high, near your bottom. Your arms touch the inside of your thighs. Your back stays flat.",
        moment: {
          body: { hip: [-22, 82], lean: 64, feet: STAND, hands: [[-8, 64]] },
          bell: true,
          arrow: [
            [40, 34],
            [16, 34],
          ],
        },
      },
      {
        name: "Snap the hips",
        text: "Push your hips forward fast and stand tall. The kettlebell floats up to your chest. Let it fall, and push your hips back again at the last moment.",
        moment: {
          body: { hip: [4, 93], feet: STAND, hands: [[56, 134]] },
          bell: true,
          arrow: [
            [-46, 94],
            [-16, 94],
          ],
        },
      },
    ],
    say: "Hips back. Snap. Let it float.",
    fixes: [
      ["The arms lift the weight", "Make the arms loose, like ropes. Push the hips faster."],
      ["You squat", "Push the hips back, not down. The shins stay almost straight up."],
      ["You lean back at the top", "Stand tall and stop. Squeeze your bottom and make your belly hard."],
    ],
    muscles: [
      ["Bottom", "snaps the hips forward."],
      ["Back of the thigh", "stops the weight and pulls you up."],
      ["Belly and back", "keep the back flat."],
    ],
    easier: ["Romanian deadlift", "The same move of the hips, but slow."],
    harder: ["One-arm swing", "One hand on the handle. Do not let the weight turn your body."],
  },
  {
    slug: "pogo-jumps",
    group: "Springs",
    match: /\bpogos?\b/i,
    facts: { need: "Flat ground", amount: "3 × 15 to 20", rest: "60 to 90 s", speed: "Very quick on the ground" },
    why: "In a fast sprint the foot is on the ground for about a tenth of a second. A stiff ankle gives the push back at once, like a spring.",
    know: "The time on the ground must be short. The height is not important. Think that the ground is hot.",
    view: [-110, 220],
    top: 225,
    cover: 1,
    steps: [
      {
        name: "Stand tall",
        text: "Stand with your feet as wide as your hips. Knees nearly straight. Weight on the front part of your feet.",
        moment: { body: { hip: [1, 93], feet: STAND, hands: [[22, 100]] } },
      },
      {
        name: "Small jump, toes up",
        text: "Jump with your ankles, not with your knees. In the air, pull your toes up to your shins.",
        moment: {
          body: {
            hip: [2, 113],
            feet: [
              [2, 28, 98],
              [6, 28, 98],
            ],
            hands: [[26, 128]],
          },
          arrow: up(58, 60),
        },
      },
      {
        name: "Bounce",
        text: "Land on the front part of your feet with a stiff ankle. The heel nearly touches, but not fully. Go up again at once.",
        moment: {
          body: {
            hip: [2, 98],
            feet: [
              [2, 13, 74],
              [6, 13, 74],
            ],
            hands: [[20, 100]],
          },
          arrow: down(58, 60),
        },
      },
    ],
    say: "Stiff ankles. Hot ground.",
    fixes: [
      ["The knees bend a lot", "Keep them nearly straight. Make the jump smaller."],
      ["The heels hit the ground", "Stay on the front part of your feet. Do fewer."],
      ["The sound is loud and slow", "Try for a short, light tap."],
    ],
    muscles: [
      ["Calf", "is the spring."],
      ["Front of the shin", "pulls the toes up."],
      ["Belly and back", "keep the body tall."],
    ],
    easier: ["Calf raises", "Slow, with no jump."],
    harder: ["Ankle hops", "The same jump, but you go forward."],
  },
  {
    slug: "ankle-hops",
    group: "Springs",
    match: /\bankle[- ]+hops?\b/i,
    facts: { need: "10 to 15 m of flat ground", amount: "3 × 10 m", rest: "60 to 90 s", speed: "Quick and low" },
    why: "You learn to go forward with a very short time on the ground. This is what your feet must do at speed.",
    know: "Each hop is short: one to two foot lengths. If you go far, the knees do the work and not the ankles.",
    view: [-110, 220],
    top: 215,
    cover: 1,
    steps: [
      {
        name: "Lean a little",
        text: "Stand on the front part of both feet. Lean a very small way forward, from the ankles. Bend your arms.",
        moment: { body: { hip: [6, 99], lean: 5, feet: ON_TOES.map(([x, h]) => [x, h - 5, 68]), hands: [[30, 102]] } },
      },
      {
        name: "Hop forward",
        text: "Push from the ankles and hop a short way forward. Both feet leave the ground together. Pull your toes up in the air.",
        moment: {
          body: {
            hip: [2, 108],
            lean: 5,
            feet: [
              [4, 23, 98],
              [8, 23, 98],
            ],
            hands: [[34, 124]],
          },
          arrow: [
            [50, 40],
            [92, 40],
          ],
        },
      },
      {
        name: "Touch and go",
        text: "Land under your hips on the front part of your feet. Leave the ground at once. Keep the same quick rhythm for 10 m.",
        moment: {
          body: {
            hip: [2, 98],
            lean: 5,
            feet: [
              [2, 13, 74],
              [6, 13, 74],
            ],
            hands: [[22, 104]],
          },
          arrow: [
            [50, 40],
            [92, 40],
          ],
        },
      },
    ],
    say: "Touch and go. Touch and go.",
    fixes: [
      ["The hops get long and slow", "Make them shorter. Count fast."],
      ["The knees bend a lot", "Hop only from the ankles."],
      ["The feet land in front of you", "Land below your hips."],
    ],
    muscles: [
      ["Calf", "is the spring."],
      ["Front of the shin", "pulls the toes up."],
      ["Belly and back", "keep the body tall."],
    ],
    easier: ["Pogo jumps", "Stay in one place."],
    harder: ["One-leg ankle hops", "The same on one foot, for 5 m."],
  },
  {
    slug: "rebound-jumps",
    group: "Springs",
    match: /\b(rebound|reactive|repeat(ed)?|continuous)[- ]+(vertical[- ]+)?jumps?\b/i,
    facts: { need: "Flat ground", amount: "3 × 5", rest: "2 min", speed: "Quick on the ground, high in the air" },
    why: "Pogo jumps are quick but low. Jump squats are high but slow. This jump is quick and high, as in the drop jump and the 10-5 hop tests, and you need no box.",
    know: "Do it only when pogo jumps are easy and you land well. If your knees fall in, do Jump and stick first. Stop the set when the jumps get lower or slower. To train for the 10-5 hop test, keep your hands on your hips.",
    view: [-110, 220],
    top: 260,
    cover: 2,
    steps: [
      {
        name: "First jump",
        text: "Stand tall. Make a small, quick dip and swing the arms back. Then jump straight up.",
        moment: { body: { hip: [-10, 74], lean: 26, feet: STAND, hands: [[-26, 86]] }, arrow: down(62, 60) },
      },
      {
        name: "Land like a spring",
        text: "Land on the front part of both feet with stiff ankles. Bend your knees only a little. Do not stop.",
        moment: {
          body: {
            hip: [-1, 96],
            lean: 7,
            feet: [
              [2, 13, 74],
              [6, 13, 74],
            ],
            hands: [[-17, 102]],
          },
          arrow: down(62, 60),
        },
      },
      {
        name: "Up again, high",
        text: "Push the ground away at once and jump as high as you can. Do 5 jumps with no stop between them.",
        moment: {
          body: {
            hip: [4, 126.8],
            lean: 3,
            feet: [
              [2, 40, 38],
              [6, 40, 38],
            ],
            hands: [[34, 208]],
          },
          arrow: up(62, 100),
        },
      },
    ],
    say: "Quick off the ground. High in the air.",
    fixes: [
      ["You stay on the ground too long", "Bend your knees less. Jump a little lower."],
      ["The knees fall in when you land", "Stop. Do Jump and stick until your knees stay over your toes."],
      ["You move forward or back", "Jump straight up. Look at one point in front of you."],
    ],
    muscles: [
      ["Calf", "is the spring."],
      ["Front of the thigh", "stops the knee and makes it straight again."],
      ["Bottom", "pushes the hips up."],
    ],
    easier: ["Pogo jumps", "Low, with almost straight legs."],
    harder: ["Drop jump", "Step off a low box first."],
  },
  {
    slug: "bounding",
    group: "Springs",
    match: /\bbound(s|ing)?\b/i,
    facts: {
      need: "30 m of grass or track",
      amount: "3 × 6 to 8 jumps",
      rest: "2 to 3 min",
      speed: "Strong, not hurried",
    },
    why: "Each jump is a big push from one leg, with the other knee up. It joins your strength to the movement of a sprint.",
    know: "This is hard for your legs. Do it only when pogo jumps and squats are easy for you. It is not for young children or after an injury.",
    view: [-110, 220],
    top: 235,
    cover: 1,
    steps: [
      {
        name: "Push",
        text: "Jog a few steps. Then push off one leg as hard as you can, down and back. Drive the other knee up to the front.",
        moment: {
          body: {
            hip: [4, 98],
            lean: 10,
            feet: [
              [-30, 22, 38],
              [44, 64],
            ],
            hands: [
              [46, 140],
              [-22, 112],
            ],
          },
          arrow: [
            [-44, 30],
            [-76, 18],
          ],
        },
      },
      {
        name: "Fly",
        text: "Stay in the air as long as you can. Keep the front thigh level and the toes up. Your body stays tall.",
        moment: {
          body: {
            hip: [0, 126],
            lean: 6,
            feet: [
              [42, 88],
              [-56, 68, 14],
            ],
            hands: [
              [-26, 138],
              [38, 170],
            ],
          },
          arrow: [
            [50, 200],
            [96, 200],
          ],
        },
      },
      {
        name: "Land and push again",
        text: "Land on the flat front part of your foot, nearly below your hip. Push again at once with that leg.",
        moment: {
          body: {
            hip: [-4, 90],
            lean: 6,
            feet: [
              [12, 8],
              [-44, 48, 4],
            ],
            hands: [
              [2, 100],
              [26, 106],
            ],
          },
        },
      },
    ],
    say: "Push. Fly. Push.",
    fixes: [
      ["The foot lands far in front", "Pull the foot back to the ground, under your hip."],
      ["It looks like normal running", "Push longer. Stay in the air."],
      ["The knee of the landing leg bends a lot", "Do smaller jumps. Make your legs stronger first."],
    ],
    muscles: [
      ["Bottom", "pushes you forward."],
      ["Back of the thigh", "pulls the foot back to the ground."],
      ["Calf", "is the spring."],
      ["Front of the hip", "drives the knee up."],
    ],
    easier: ["Standing long jump", "One jump, from both legs."],
    harder: ["One-leg bounds", "5 jumps on the same leg."],
  },
  {
    slug: "calf-raises",
    group: "Springs",
    match: /\bcalf[- ]+raises?\b/i,
    facts: { need: "A step, a wall", amount: "3 × 10 to 12", rest: "60 to 90 s", speed: "Up in 1 s, down in 3 s" },
    why: "The calf holds your ankle stiff each time you land. A weak calf makes the ankle soft, and then you lose speed.",
    know: "Do it with straight knees and also with bent knees. They train two different calf muscles, and a sprinter needs both.",
    view: [-95, 220],
    top: 240,
    cover: 1,
    steps: [
      {
        name: "Heels down",
        text: "Stand on a step with only the front part of your feet. Hold the wall. Let your heels go slowly down, below the step.",
        moment: {
          body: {
            hip: [4, 108],
            feet: [
              [4, 22, 110],
              [8, 22, 110],
            ],
            hands: [[52, 146]],
          },
          boxes: [[12, 60, 20]],
          walls: [[57, 80]],
        },
      },
      {
        name: "Up on your toes",
        text: "Push up as high as you can. Keep your knees straight. Hold for one second at the top.",
        moment: {
          body: {
            hip: [8, 124.8],
            feet: [
              [4, 38, 50],
              [8, 38, 50],
            ],
            hands: [[52, 160]],
          },
          boxes: [[12, 60, 20]],
          walls: [[57, 80]],
          arrow: up(-42, 70),
        },
      },
      {
        name: "Now with bent knees",
        text: "Do the second half of the set with your knees a little bent. Keep the same bend all the time. Only the ankles move.",
        moment: {
          body: {
            hip: [-5, 112],
            lean: 8,
            feet: [
              [4, 36, 54],
              [8, 36, 54],
            ],
            hands: [[52, 150]],
          },
          boxes: [[12, 60, 20]],
          walls: [[57, 80]],
          arrow: up(-52, 62),
        },
      },
    ],
    say: "Up high. Down slow.",
    fixes: [
      ["You bounce at the bottom", "Go slower. Stop for a moment with the heels down."],
      ["The ankles roll out", "Push through the big toe."],
      ["You do only the middle part", "Go all the way down and all the way up."],
    ],
    muscles: [["Calf", "pushes you up and lets you down slowly."]],
    easier: ["On flat ground", "Both feet, with no step."],
    harder: ["Pogo jumps", "The same muscle, but quick."],
  },
  {
    slug: "plank",
    group: "Middle of the body",
    match: /^(front |forearm )?planks?\b/i,
    facts: { need: "A mat", amount: "3 × 20 to 40 s", rest: "45 to 60 s", speed: "No movement" },
    why: "Your legs push and your body must not bend. If the middle is soft, a part of your push is lost.",
    know: "More than one minute does not help much. Make it harder, not longer.",
    view: [-128, 256],
    top: 112,
    cover: 1,
    steps: [
      {
        name: "Elbows down",
        text: "Put your elbows below your shoulders and your forearms on the ground. Your knees are on the ground too.",
        moment: { body: { hip: [-4, 34], lean: 84, feet: [[-76, 22, 8]], hands: [[72, 7]] } },
      },
      {
        name: "Make one line",
        text: "Lift your knees. Make one line from your head to your heels. Squeeze your bottom and your belly.",
        moment: {
          body: { hip: [0, 32], lean: 84, feet: [[-84, 20, 8]], hands: [[76, 7]] },
          line: [
            [-92, 42],
            [74, 60],
          ],
        },
      },
      {
        name: "Hold and breathe",
        text: "Hold the line and breathe slowly. Push the ground away with your elbows. Stop when your hips start to hang.",
        moment: {
          body: { hip: [0, 32], lean: 84, feet: [[-84, 20, 8]], hands: [[76, 7]] },
          words: [-30, 72, "20 to 40 s"],
        },
      },
    ],
    say: "Long and hard like a board.",
    fixes: [
      ["The hips hang down", "Squeeze your bottom. Hold for a shorter time."],
      ["The hips are too high", "Push your hips down until you are one line."],
      ["You hold your breath", "Count out loud. Then you must breathe."],
    ],
    muscles: [
      ["Belly and back", "hold the line."],
      ["Shoulders and arms", "push the ground away."],
      ["Bottom", "keeps the hips up."],
    ],
    easier: ["Plank on the knees", "The knees stay on the ground."],
    harder: ["Plank with one foot up", "Lift one foot for 5 s, then the other."],
  },
  {
    slug: "copenhagen-plank",
    group: "Hips and shins",
    match: /\bcopenhagen\b/i, // before the side plank: "Copenhagen side plank"
    facts: { need: "A bench or a strong chair", amount: "2 × 5 to 8 each side", rest: "60 s", speed: "Slow" },
    why: "The inner thigh pulls the kicking leg across, and it works hard in each shot and turn. A strong inner thigh gets hurt less.",
    know: "It can make the inner thigh very sore in the first weeks. Start with the knee on the bench and few repetitions. Do not do it on the day before a match or hard shots.",
    view: [-128, 256],
    top: 124,
    cover: 2,
    steps: [
      {
        name: "Top leg on the bench",
        text: "Lie on your side, with the elbow below the shoulder. Put the top leg on the bench: first the knee, later only the foot. The other leg is on the ground.",
        moment: {
          boxes: [[-122, 44, 30]],
          body: {
            hip: [4, 15],
            lean: 64,
            front: true,
            feet: [
              [-81, 37, 12],
              [-82, 10, 12],
            ],
            hands: [
              [12, 22],
              [76, 7],
            ],
          },
        },
      },
      {
        name: "Lift your hip",
        text: "Push the top leg down into the bench. Lift the hip until your body is one line.",
        moment: {
          boxes: [[-122, 44, 30]],
          body: {
            hip: [0, 35],
            lean: 84,
            front: true,
            feet: [
              [-84, 38, 12],
              [-80, 9, 12],
            ],
            hands: [
              [2, 46],
              [76, 7],
            ],
          },
          arrow: [
            [-14, 52],
            [-14, 80],
          ],
        },
      },
      {
        name: "Bottom leg up",
        text: "Bring the bottom leg up to the bench. Hold for 2 seconds, then go down slowly. Do all repetitions, then change sides.",
        moment: {
          boxes: [[-122, 44, 30]],
          body: {
            hip: [0, 35],
            lean: 84,
            front: true,
            feet: [
              [-84, 38, 12],
              [-84, 28, 12],
            ],
            hands: [
              [2, 46],
              [76, 7],
            ],
          },
          words: [-60, 74, "Hold 2 s"],
        },
      },
    ],
    say: "Push the top leg down. One line.",
    fixes: [
      ["The hip hangs down", "Put the knee on the bench, not the foot. Do fewer repetitions."],
      ["The body turns forward", "Keep one shoulder and one hip above the other."],
      ["The inner side of the knee hurts", "Put the knee on the bench, with a towel below it."],
    ],
    muscles: [
      ["Inner thigh", "pushes the top leg down and holds you up."],
      ["Belly and back", "hold the body in one line."],
      ["Shoulders and arms", "hold you up."],
    ],
    easier: ["Knee on the bench", "Start here. The top knee is on the bench, and the bottom leg helps."],
    harder: ["Slow Copenhagen plank", "Go down for 3 seconds each time."],
  },
  {
    slug: "side-plank",
    group: "Middle of the body",
    match: /\bside[- ]?planks?\b/i,
    facts: { need: "A mat", amount: "2 × 20 to 30 s each side", rest: "45 s", speed: "No movement" },
    why: "When you run, you stand on one leg at a time. The side of your body must hold the hip up, or it drops with each step.",
    know: "Compare the two sides. If one side is much weaker, do one more set on that side.",
    view: [-128, 256],
    top: 124,
    cover: 2,
    steps: [
      {
        name: "Lie on your side",
        text: "Put one elbow below your shoulder. Put your feet on top of each other. Your hip is still on the ground.",
        moment: {
          body: {
            hip: [4, 15],
            lean: 64,
            front: true,
            feet: [[-80, 16, 12]],
            hands: [
              [12, 22],
              [74, 7],
            ],
          },
        },
      },
      {
        name: "Lift your hip",
        text: "Push the hip up until your body is one line, from your head to your feet. Do not turn forward or back.",
        moment: {
          body: {
            hip: [0, 33],
            lean: 82,
            front: true,
            feet: [[-84, 20, 12]],
            hands: [
              [2, 44],
              [76, 7],
            ],
          },
          arrow: [
            [-14, 50],
            [-14, 78],
          ],
        },
      },
      {
        name: "Arm up and hold",
        text: "Point the top arm to the sky. Hold the line and breathe. Then do the other side.",
        moment: {
          body: {
            hip: [0, 33],
            lean: 82,
            front: true,
            feet: [[-84, 20, 12]],
            hands: [
              [50, 93],
              [76, 7],
            ],
          },
        },
      },
    ],
    say: "Hip up. One line.",
    fixes: [
      ["The hip hangs down", "Push it up to the sky. Hold for a shorter time."],
      ["The body turns forward", "Keep one shoulder above the other."],
      ["The shoulder hurts", "Put the elbow right below the shoulder, or do it on the knees."],
    ],
    muscles: [
      ["Belly and back", "hold the hip up."],
      ["Bottom", "keeps the leg and the hip in line."],
      ["Shoulders and arms", "hold you up."],
    ],
    easier: ["Side plank on the knees", "Bend your knees and keep them down."],
    harder: ["Side plank with leg up", "Lift the top leg."],
  },
  {
    slug: "dead-bug",
    group: "Middle of the body",
    match: /\bdead[- ]?bugs?\b/i,
    facts: { need: "A mat", amount: "3 × 6 to 8 each side", rest: "45 s", speed: "Very slow" },
    why: "In a sprint your arms and legs move fast, but the middle must stay still. This exercise teaches exactly that.",
    know: "The back on the ground is the whole exercise. If it lifts, the leg went too far.",
    view: [-128, 256],
    top: 112,
    cover: 1,
    steps: [
      {
        name: "Arms and knees up",
        text: "Lie on your back. Point your arms to the sky. Lift your knees above your hips, bent 90°. Push your lower back into the ground.",
        moment: { body: { hip: [0, 13], lean: -90, feet: [[43, 57]], hands: [[-48, 65]] } },
      },
      {
        name: "Long arm, long leg",
        text: "Slowly put one arm back and the opposite leg forward, close to the ground. Breathe out. The back does not move.",
        moment: {
          body: {
            hip: [0, 13],
            lean: -90,
            feet: [
              [43, 57],
              [84, 22],
            ],
            hands: [
              [-100, 26],
              [-48, 65],
            ],
          },
        },
      },
      {
        name: "Back, and change sides",
        text: "Come back to the start. Then use the other arm and the other leg. Go slowly: 3 seconds out, 3 seconds back.",
        moment: {
          body: {
            hip: [0, 13],
            lean: -90,
            feet: [
              [84, 22],
              [43, 57],
            ],
            hands: [
              [-48, 65],
              [-100, 26],
            ],
          },
        },
      },
    ],
    say: "Flat back. Slow. Breathe out.",
    fixes: [
      ["The lower back lifts", "Do not go so low with the leg."],
      ["You go too fast", "Count to three in each direction."],
      ["The neck gets tight", "Keep your head on the ground and look up."],
    ],
    muscles: [
      ["Belly and back", "keep the back flat."],
      ["Front of the hip", "holds the legs up."],
    ],
    easier: ["Only the legs", "The arms stay up."],
    harder: ["Dead bug with a weight", "Hold a light weight above your chest."],
  },
  {
    slug: "knee-lift-with-a-band",
    group: "Hips and shins",
    match:
      /\b(band(ed)?|resisted)\b.*\bknee[- ]+(lifts?|drives?|raises?)\b|\bknee[- ]+(lifts?|drives?|raises?)\b.*\bband\b/i,
    facts: { need: "A small loop band", amount: "3 × 8 to 10 each leg", rest: "60 s", speed: "Up fast, down slowly" },
    why: "A high knee gives the foot more way to hit the ground. Strong hips lift it there fast, also when you are tired.",
    know: "Use a light band. The knee must come up to the hip. If it does not, the band is too strong.",
    view: [-105, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Band around the feet",
        text: "Put the band around the middle of both feet. Stand tall. Hold a wall if you need it.",
        moment: {
          body: {
            hip: [0, 94],
            feet: [
              [12, 8],
              [-8, 8],
            ],
            hands: [
              [20, 98],
              [8, 94],
            ],
          },
          band: true,
        },
      },
      {
        name: "Knee up",
        text: "Pull one knee up to the height of your hip, fast. Keep the toes up. The other leg stays straight.",
        moment: {
          body: {
            hip: [0, 94],
            lean: 2,
            feet: [
              [46, 54, 102],
              [0, 8],
            ],
            hands: [
              [-12, 102],
              [36, 128],
            ],
          },
          band: true,
          arrow: up(84, 70),
        },
      },
      {
        name: "Slowly down",
        text: "Hold for one second. Then put the foot down slowly, against the band. Do all repetitions, then change legs.",
        moment: {
          body: {
            hip: [0, 94],
            lean: 2,
            feet: [
              [34, 30, 98],
              [0, 8],
            ],
            hands: [
              [-4, 98],
              [28, 110],
            ],
          },
          band: true,
          arrow: down(84, 60),
        },
      },
    ],
    say: "Knee up fast. Toes up. Stay tall.",
    fixes: [
      ["The body leans back", "Use a lighter band. Stay tall."],
      ["The band slides off", "Pull your toes up, so that the foot is a hook."],
      ["The leg that stands bends", "Push the ground away and stay long."],
    ],
    muscles: [
      ["Front of the hip", "lifts the knee."],
      ["Front of the shin", "pulls the toes up."],
      ["Belly and back", "keep the body tall."],
    ],
    easier: ["Knee lift with no band", "Hold the knee up for 5 s."],
    harder: ["A-skip", "The same knee lift, with a hop and a rhythm."],
  },
  {
    slug: "lateral-band-walk",
    group: "Hips and shins",
    match: /\b(lateral|side(ways)?|crab|monster)[- ]+(band[- ]+)?walks?\b|\bband(ed)?[- ]+(side[- ]?steps?|walks?)\b/i,
    facts: { need: "A small loop band", amount: "3 × 10 steps each way", rest: "45 s", speed: "Slow, with control" },
    why: "The muscles at the side of the bottom keep the knee over the foot. When they are weak, the knee falls in, in a jump, a landing or a turn.",
    know: "Keep the band tight all the time. You must feel it at the side of the bottom, not at the front of the thigh.",
    view: [-105, 220],
    top: 190,
    cover: 1,
    steps: [
      {
        name: "Band on, a quarter squat",
        text: "Put the band around both ankles. Stand with the feet hip-wide, so the band is tight. Bend into a quarter squat.",
        moment: { body: { hip: [-6, 74], lean: 28, feet: STAND, hands: [[24, 90]] }, band: true },
      },
      {
        name: "Step to the side",
        text: "Step one foot to the side, against the band. Keep the toes pointing forward and the knees over the toes.",
        moment: {
          body: {
            hip: [-6, 74],
            lean: 28,
            feet: [
              [2, 8],
              [6, 16],
            ],
            hands: [[24, 90]],
          },
          band: true,
          words: [-98, 40, "Step sideways"],
        },
      },
      {
        name: "Follow, but not all the way",
        text: "Bring the other foot after it, but keep the band tight. Stay low. Do 10 steps, then go back the other way.",
        moment: {
          body: { hip: [-6, 74], lean: 28, feet: STAND, hands: [[24, 90]] },
          band: true,
          words: [-98, 40, "Stay low"],
        },
      },
    ],
    say: "Low. Band tight. Knees out.",
    fixes: [
      ["The knees fall in", "Push them out against the band. Use a lighter band."],
      ["You stand up tall", "Stay in the quarter squat all the way."],
      ["The feet drag", "Lift each foot a little and put it down softly."],
    ],
    muscles: [
      ["Bottom", "pushes the knee out and keeps the hip level."],
      ["Front of the thigh", "holds the quarter squat."],
    ],
    easier: ["Band above the knees", "The band above the knees is easier than at the ankles."],
    harder: ["Band at the feet", "Put the band around the front of the feet. Or add a second band above the knees."],
  },
  {
    slug: "toe-raises",
    group: "Hips and shins",
    match: /\b(toe|tibialis)[- ]+raises?\b/i,
    facts: { need: "A wall", amount: "3 × 15 to 20", rest: "45 to 60 s", speed: "Up in 1 s, down in 2 s" },
    why: "Toes up before you land makes the ankle stiff. These muscles are small and get tired first. Then the toes hang.",
    know: "The farther your feet are from the wall, the harder it is. It can also help against sore shins.",
    view: [-95, 220],
    top: 204,
    cover: 1,
    steps: [
      {
        name: "Back on the wall",
        text: "Put your bottom and back on a wall. Walk your feet about one foot length forward. Keep your legs straight.",
        moment: {
          body: {
            hip: [-14, 89],
            lean: -3,
            feet: [
              [14, 8],
              [18, 8],
            ],
          },
          walls: [[-110, 82]],
        },
      },
      {
        name: "Lift your toes",
        text: "Pull your toes up as high as you can. You stand only on your heels. Keep your knees straight.",
        moment: {
          body: {
            hip: [-14, 91],
            lean: -3,
            feet: [
              [14, 10, 120],
              [18, 10, 120],
            ],
          },
          walls: [[-110, 82]],
          arrow: up(62, 10),
        },
      },
      {
        name: "Slowly down",
        text: "Let the toes go down slowly. They only touch the ground for a moment. Then lift them again.",
        moment: {
          body: {
            hip: [-14, 90],
            lean: -3,
            feet: [
              [14, 9, 104],
              [18, 9, 104],
            ],
          },
          walls: [[-110, 82]],
          arrow: down(62, 10),
        },
      },
    ],
    say: "Toes to the shins. Slowly down.",
    fixes: [
      ["The hips leave the wall", "Push your bottom into the wall."],
      ["The knees bend", "Keep them straight. Move your feet closer to the wall."],
      ["The toes drop fast", "Count to two on the way down."],
    ],
    muscles: [["Front of the shin", "pulls the toes up."]],
    easier: ["Sitting on a chair", "Lift your toes while you sit."],
    harder: ["One foot at a time", "The other foot is in the air."],
  },
  {
    slug: "plant-and-freeze",
    group: BALL_GROUP,
    match: /\bplant[- ]+(and|&|n)[- ]+(freeze|hold)s?\b/i,
    facts: { need: "A ball, flat ground", amount: "3 × 6 each foot", rest: "45 s", speed: "Slow, then stop" },
    why: "The standing foot decides where the ball goes and how freely the leg swings. Here you practise only that: the foot next to the ball, a soft knee, and the heel up behind you.",
    know: "Do not kick the ball. Look at your foot when you stand still: the toes point to the target, and the ball is next to the foot or a little in front.",
    view: [-110, 220],
    top: 220,
    cover: 1,
    steps: [
      {
        name: "Step in",
        text: "Start 2 steps behind the ball, a little to the side. Walk in.",
        moment: {
          body: {
            hip: [-44, 88],
            lean: 6,
            feet: [
              [-66, 26, 45],
              [-24, 8],
            ],
            hands: [
              [-14, 112],
              [-70, 106],
            ],
          },
          ball: [42, 13],
        },
      },
      {
        name: "Plant and freeze",
        text: "Put the standing foot next to the ball. Bend that knee a little. Bring the other heel up to the bottom. Freeze for 2 seconds.",
        moment: {
          body: {
            hip: [6, 86],
            lean: -6,
            feet: [
              [-44, 68, 10],
              [18, 8],
            ],
            hands: [
              [-32, 118],
              [42, 122],
            ],
          },
          ball: [38, 13],
          words: [48, 176, "Freeze 2 s"],
        },
      },
      {
        name: "Then swing slowly",
        text: "Swing the leg through and touch the ball softly. Go back, and do it again.",
        moment: {
          body: {
            hip: [10, 85],
            lean: 0,
            feet: [
              [34, 18, 48],
              [18, 8],
            ],
            hands: [
              [-24, 112],
              [48, 118],
            ],
          },
          ball: [54, 13],
        },
      },
    ],
    say: "Foot next to the ball. Heel up. Freeze.",
    fixes: [
      ["The foot lands far behind the ball", "Make the last step longer."],
      ["You fall to the side", "Bend the standing knee more. Use your arms."],
      ["The standing leg is stiff", "Land soft, with the knee over the toes."],
    ],
    muscles: [
      ["Bottom", "keeps you steady on one leg."],
      ["Front of the thigh", "holds the standing knee."],
      ["Back of the thigh", "brings the heel up."],
    ],
    easier: ["No ball", "Use a flat cone in place of the ball."],
    harder: ["One-step shot", "The same step, and then you shoot."],
  },
  {
    slug: "one-step-shot",
    group: BALL_GROUP,
    match: /\b(one|1|single)[- ]?steps?[- ]+(shots?|shooting|kicks?|finish(es|ing)?)\b/i,
    facts: { need: "A ball, a goal or a net", amount: "3 × 5 each foot", rest: "1 min", speed: "Half speed, then fast" },
    why: "With only one step you cannot hide behind a fast run-up. The speed must come from a good last step and a full swing.",
    know: "Start at half speed. Go faster only when the foot lands in the same place each time. Hit the ball with the laces, with the toes down and a stiff ankle.",
    view: [-110, 220],
    top: 220,
    cover: 1,
    steps: [
      {
        name: "One step away",
        text: "Stand one big step behind the ball, a little to the side. Lift the kicking foot.",
        moment: {
          body: {
            hip: [-44, 88],
            lean: 6,
            feet: [
              [-66, 26, 45],
              [-24, 8],
            ],
            hands: [
              [-14, 112],
              [-70, 106],
            ],
          },
          ball: [42, 13],
        },
      },
      {
        name: "Long step, heel up",
        text: "Take one long step. Put the standing foot next to the ball, and bring the heel of the kicking foot up.",
        moment: {
          body: {
            hip: [6, 86],
            lean: -6,
            feet: [
              [-44, 68, 10],
              [18, 8],
            ],
            hands: [
              [-32, 118],
              [42, 122],
            ],
          },
          ball: [38, 13],
        },
      },
      {
        name: "Snap and follow",
        text: "Swing the leg fast and hit the middle of the ball with the laces. Let the leg go on to the target.",
        moment: {
          body: {
            hip: [16, 88],
            lean: -6,
            feet: [
              [74, 48, 100],
              [18, 8],
            ],
            hands: [
              [-14, 108],
              [52, 128],
            ],
          },
          ball: [92, 34],
        },
      },
    ],
    say: "Long step. Heel up. Snap.",
    fixes: [
      ["The ball is slow", "Swing the leg faster, not harder. Bring the heel up more."],
      ["You hit it with the toes", "Point the toes down and lock the ankle."],
      ["The leg stops at the ball", "Kick through the ball. The foot goes on to the target."],
    ],
    muscles: [
      ["Front of the thigh", "makes the knee straight, fast."],
      ["Front of the hip", "pulls the leg through."],
      ["Bottom", "keeps you steady on one leg."],
    ],
    easier: ["Plant and freeze", "The same step, with no shot."],
    harder: ["Full run-up", "3 to 5 steps, at full speed. Keep the same last step."],
  },
  {
    slug: "low-drive",
    group: BALL_GROUP,
    match: /\blow[- ]+(drives?|driven|hard)\b([- ]+shots?)?/i,
    facts: { need: "A ball, a goal, 2 cones", amount: "3 × 5 each foot", rest: "1 min", speed: "Three quarters, then fast" },
    why: "A player who leans far back lifts the ball. To keep the ball low, the chest must stay over it. So this drill teaches the right lean.",
    know: "Put 2 cones in the goal, or a rope at knee height. The ball must go through under it. First low, then low and hard.",
    view: [-110, 220],
    top: 220,
    cover: 1,
    steps: [
      {
        name: "Look low",
        text: "Pick a place low in the goal. Run up at an easy speed.",
        moment: {
          body: {
            hip: [-44, 88],
            lean: 6,
            feet: [
              [-66, 26, 45],
              [-24, 8],
            ],
            hands: [
              [-14, 112],
              [-70, 106],
            ],
          },
          ball: [42, 13],
        },
      },
      {
        name: "Chest over the ball",
        text: "Put the standing foot next to the ball. Keep the chest over the ball, and hit the middle of it with the laces.",
        moment: {
          body: {
            hip: [10, 85],
            lean: 8,
            feet: [
              [34, 18, 48],
              [18, 8],
            ],
            hands: [
              [-24, 112],
              [48, 118],
            ],
          },
          ball: [54, 13],
        },
      },
      {
        name: "Short, low follow",
        text: "Let the leg go on to the target, but keep the foot low.",
        moment: {
          body: {
            hip: [16, 88],
            lean: 8,
            feet: [
              [68, 26, 80],
              [18, 8],
            ],
            hands: [
              [-14, 108],
              [52, 128],
            ],
          },
          ball: [92, 15],
        },
      },
    ],
    say: "Chest over the ball. Stay low.",
    fixes: [
      ["The ball goes high", "Put the standing foot nearer to the ball. Lean back less."],
      ["The ball bounces and is slow", "You hit the top of the ball. Hit the middle."],
      ["You slow down before the ball", "Keep the run-up speed. Kick through the ball."],
    ],
    muscles: [
      ["Belly and back", "keeps the chest over the ball."],
      ["Front of the thigh", "makes the knee straight, fast."],
      ["Front of the hip", "pulls the leg through."],
    ],
    easier: ["Low pass", "Hit a low pass with the laces, at half speed."],
    harder: ["Moving ball", "Roll the ball in front of you, then shoot low."],
  },
].map((e) => {
  const { title, description, metrics, helps } = drills.find((d) => d.slug === e.slug);
  return { ...e, name: title, text: description, areas: areasOf(metrics, helps) };
});

// The page about a strength exercise, or undefined when there is none.
export const exercisePage = (name) => {
  const found = EXERCISES.find((e) => e.match.test(name));
  return found && `/strength/${found.slug}`;
};
