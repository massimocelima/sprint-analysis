// The groups of drills: each one is an item in the menu, with its page at /drills/{slug}. A drill is in one group.
// drills: the slugs from drills.json, in the order of the page.
export const DRILL_GROUPS = [
  {
    slug: "running-form",
    name: "Running form",
    text: "Drills for the knees, the feet and the arms when you run.",
    drills: [
      "arm-swings",
      "a-march",
      "a-skip",
      "a-run",
      "ankle-dribbles",
      "quick-step-line-drill",
      "fast-leg",
      "straight-leg-bounds",
      "mini-hurdle-walk-through",
      "wicket-jog-through",
      "wicket-acceleration-runs",
      "wicket-runs",
      "flying-sprints",
    ],
  },
  {
    slug: "starts",
    name: "Starts and acceleration",
    text: "Lean forward and push hard in the first steps.",
    drills: [
      "wall-lean-knee-drive",
      "wall-lean-acceleration",
      "falling-starts",
      "hill-sprints",
      "resisted-start-with-band",
      "sled-sprints",
      "sled-pushes",
    ],
  },
  {
    slug: "change-of-direction",
    name: "Change of direction",
    text: "Stop fast, turn low and sprint away again.",
    drills: ["side-shuffle-and-go", "sprint-and-stop", "stop-and-turn"],
  },
  {
    slug: "plyometrics",
    name: "Plyometrics",
    text: "Jumps, hops and landings. They make you fast off the ground and steady when you land.",
    drills: [
      "snap-down",
      "jump-and-stick",
      "one-leg-hop-and-hold",
      "side-jump-and-hold",
      "jump-squat",
      "box-jump",
      "standing-long-jump",
      "pogo-jumps",
      "ankle-hops",
      "rebound-jumps",
      "bounding",
      "single-leg-bounds",
    ],
  },
  {
    slug: "strength",
    name: "Strength",
    text: "Exercises that make your legs strong, so that each push is bigger.",
    drills: [
      "squat",
      "deadlift",
      "hip-thrust",
      "lunge",
      "bulgarian-split-squat",
      "romanian-deadlift",
      "one-leg-kettlebell-deadlift",
      "hamstring-slides",
      "nordic-curl",
      "power-step-up",
      "power-clean",
      "kettlebell-swing",
      "medicine-ball-throw",
      "calf-raises",
    ],
  },
  {
    slug: "core-hips-and-shins",
    name: "Core, hips and shins",
    text: "Light work that keeps your body in one line and protects the groin and the shins.",
    drills: [
      "plank",
      "side-plank",
      "dead-bug",
      "copenhagen-plank",
      "knee-lift-with-a-band",
      "lateral-band-walk",
      "toe-raises",
    ],
  },
  {
    slug: "soccer-shooting",
    name: "Soccer shooting",
    text: "Drills with the ball for a better shot.",
    drills: ["plant-and-freeze", "one-step-shot", "low-drive"],
  },
].map((g) => ({ ...g, href: `/drills/${g.slug}` }));

// The group of a drill's page, such as /drills/a-march or /strength/squat. Undefined for all other pages.
export const groupOfPage = (path) => {
  const slug = path.match(/^\/(?:drills|strength)\/([^/]+)/)?.[1];
  return DRILL_GROUPS.find((g) => g.drills.includes(slug));
};
