// Background for each metric, shown in the "i" popup on the dashboard.
// text: what good looks like and why. how: how the app measures it. cue: optional coaching cue.

const TRIPLE = [
  "Every step in acceleration is a push. The stance leg pushes until the hip, knee and ankle are all straight behind you. Coaches call this triple extension.",
  "A push that ends with a bent joint stops early and loses force.",
];

const ARMS = {
  title: "Arm action",
  text: [
    "The arms balance the legs. Out of the start the legs make long, strong pushes, so the arms swing through a big range too. On the back swing the elbow opens well past 90°. It closes again as the arm comes forward.",
    "As you rise and the leg action gets shorter, the arms settle nearer to 90°.",
    "Arms bent tight make the swing short. Arms held straight swing slowly.",
    "Two faults the side-on camera cannot see, so watch for them by eye. Arms crossing the body: the hands cross the middle of the body and the shoulders turn. Drive the elbows straight back from the shoulder, with the hands from hip height to chin height. Tension: raised shoulders, clenched fists, a tight face. Cue: \"loose jaw, loose hands\", and practise staying relaxed on build-up runs.",
  ],
  cue: "Punch forward, drive back. Let the arm open behind you as you push.",
};

export const INFO = {
  torso: {
    title: "Body angle",
    text: [
      "Over steps 1–4 the trunk should lean about 35–50° forward from vertical. Australian Athletics development targets give 30–40° over the first 10 m for senior sprinters and 35–45° for sub-elite sprinters. The first four steps have the most lean, so their target is a few degrees more.",
      "More lean is not always better. If you lean more than your legs can hold, you stumble or bend at the hips.",
      "A 2020 study (International Society of Biomechanics in Sports) compared elite and sub-elite sprinters in acceleration. The elite group had more forward shins at touchdown, not a lower trunk. If anything, their trunk was a little more upright.",
      "So let the push make the angle. Do not push the chest down to get it.",
    ],
    cue: "Push the ground away. Do not \"fall forward\".",
    how: "Angle of the hip-to-shoulder line from vertical at each touchdown, averaged over steps 1–4.",
  },
  bodyLine: {
    title: "Body line",
    text: [
      "The lean must come from the whole body. There should be one straight line through the head, shoulders, hips and the heel of the pushing leg. The lean must not come from bending at the hips.",
      "If the hips sit behind the shoulders, the athlete has broken at the waist. The trunk looks low, but the legs cannot push through it.",
    ],
    how: "Trunk angle minus shin angle at touchdown. 0° means the trunk and shin are parallel. A big plus number means the trunk is much lower than the shin, so the body bends at the hips.",
  },
  torsoRise: {
    title: "Torso rise",
    text: [
      "The body should come up slowly over many steps. Standing up in one or two steps is called popping up. The later pushes then go up, not back.",
    ],
    how: "How many degrees more upright the trunk gets with each step, over the first 10 m. Needs 3 or more measured steps.",
  },
  head: {
    title: "Head position",
    text: [
      "The head stays in line with the trunk, with the eyes on the ground a few metres ahead.",
      "A chin dropped to the chest rounds the back. Looking up the track too early pulls the body upright.",
    ],
    how: "Angle at the ear, between the hip and the nose. About 70° is in line with the body.",
  },
  shin: {
    title: "Shin angle at touchdown",
    text: [
      "At touchdown, look at the shin of the landing leg. In good acceleration the knee is in front of the ankle, so the shin leans forward. Coaches call this a positive shin angle.",
      "Australian Athletics targets for the first 10 m are 45–55° to the ground for senior sprinters and 55–65° for sub-elite sprinters. In steps 1–4 the shin is a little lower, so the target here is 40–55° to the ground.",
      "Why it matters: the foot pushes along the line of the shin. A forward shin sends the force back into the track, so you go forward. An upright shin sends the force down, so you go up. Upright shins in the first steps are the most usual reason athletes pop up too early.",
      "Too flat is a fault too. A shin lower than about 35° to the ground usually means the foot lands far behind the hips. The athlete reaches back for the ground instead of striking it.",
    ],
    how: "Angle of the ankle-to-knee line from vertical at each touchdown, averaged over steps 1–4. 35–50° from vertical is the same as 40–55° to the ground.",
  },
  hipExt: { title: "Triple extension: hip", text: TRIPLE, how: "Shoulder–hip–knee angle of the pushing leg at toe-off. 180° is straight. More than 180° means the thigh is behind the line of the body. The target is a rough starting point: check it with your coach." },
  kneeExt: {
    title: "Triple extension: knee",
    text: TRIPLE,
    how: "Hip–knee–ankle angle of the pushing leg at toe-off. 180° is straight. The target is a rough starting point: check it with your coach.",
  },
  ankleExt: {
    title: "Triple extension: ankle",
    text: TRIPLE,
    how: "Knee–ankle–toe angle at toe-off. A foot at 90° to the shin reads about 108°, so higher means the ankle pushed more. The target is a rough starting point, and a low frame rate can miss the moment of toe-off.",
  },
  recovery: {
    title: "Leg recovery",
    text: [
      "In the first steps the swing leg comes through low, with the heel near the ground. This is normal. The foot ends its push far behind you, so there is no time and no need to lift the heel high.",
      "As speed builds, the action changes to cycling: the heel folds up under the hips, then the thigh drives forward. Research that followed sprinters through acceleration (Nagahara and others, 2014) shows this change happens slowly over many steps, not at one step.",
      "Heel height differs between good sprinters, so do not force it. Look for the change: the swing knee should fold a little tighter with each step. The step-by-step table shows the recovery angle for every step.",
    ],
    how: "Tightest knee angle during the swing. A smaller angle means the heel comes up higher.",
  },
  kneeDrive: {
    title: "Knee drive",
    text: [
      "The swing thigh drives forward to set up the next push. In acceleration the knee drives forward more than up.",
    ],
    how: "Highest angle of the swing thigh from vertical.",
  },
  toesUp: {
    title: "Toes up in swing",
    text: [
      "With the toes pulled up as the knee drives forward, the ankle is ready to strike the ground fast and stiff.",
    ],
    how: "Knee–ankle–toe angle when the knee is at its highest. A foot at 90° to the shin reads about 108°. Bigger means the toes point down.",
  },
  footPlacement: {
    title: "Foot placement",
    text: [
      "In acceleration the foot lands under or a little behind the hips. A foot that lands in front of the hips brakes every step.",
    ],
    how: "How far in front of the hips the toe lands, in cm. A minus number means behind the hips.",
  },
  footStrike: {
    title: "Foot strike",
    text: [
      "In acceleration you land on the ball of the foot. A heel strike brakes the step and makes the contact longer.",
    ],
    how: "Angle of the heel-to-toe line just before the foot lands. Minus = toe down (ball of the foot). Plus = toe up (heel strike).",
  },
  contactTime: {
    title: "Ground contact time",
    text: [
      "The first steps have the longest contacts, because the athlete pushes hard from a low speed. Contacts get shorter as speed builds.",
      "Contacts that go on too long are a common reason for a low step rate.",
    ],
    how: "Time from touchdown to toe-off for each foot, in real time.",
  },
  stepFreq: {
    title: "Step rate",
    text: [
      "Over the first 10 steps, sprinters average about 4.1–4.2 steps per second. 4.5–4.9 is the step rate of senior sprinters at top speed, not out of the start. The first step of a world-class sprinter takes about 0.22 seconds. The target follows the level in the profile.",
      "A low step rate in the first steps usually comes from ground contacts that go on too long, or a back leg that is slow to come through.",
      "Long, strong steps can make up for some of it, so read step rate together with step length. Do not chase step rate with short, fast steps. Speed out of the start comes from the force of each push.",
    ],
    how: "1 ÷ the average time from one foot landing to the other foot landing.",
  },
  stepLength: {
    title: "Step length",
    text: [
      "Steps should get a little longer with each step as speed builds. Read step length together with step rate: speed is the two multiplied.",
    ],
    how: "How far the hips travel from one landing to the next. The target scales with the athlete's height.",
  },
  verticalOsc: {
    title: "Vertical oscillation",
    text: ["A lot of bounce sends force up instead of forward."],
    how: "How much the hips move up and down in one step, after taking out the slow rise through acceleration.",
  },
  symmetry: {
    title: "Left/right symmetry",
    text: ["A big difference between the legs can show a weaker side or an old injury."],
    how: "The biggest left/right difference in contact time, step length and knee drive, as a percent. It needs 3 measured steps on each leg.",
  },
  armSwing: { ...ARMS, how: "Range of the upper arm angle, from the front of the swing to the back, in each stride. Average of all strides and both arms. An arm that is hidden most of the time is left out." },
  elbow: { ...ARMS, how: "Average elbow angle through the run. Both arms. An arm that is hidden most of the time is left out." },
  pelvis: {
    title: "Pelvic position",
    text: ["Not measured. The pose model finds the hip joints, not the bones of the pelvis, so it cannot see pelvic tilt."],
  },
};
