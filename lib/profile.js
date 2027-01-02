// Choices on a profile. The training plan form starts from the same values.
export const LEVELS = ["Beginner", "Representative", "Elite"];
// The old names of a level, as saved on older profiles.
export const OLD_LEVELS = { School: "Beginner", Club: "Representative" };
export const SEXES = ["Male", "Female"]; // for the rough targets of the tests
export const EQUIPMENT = [
  "Starting blocks",
  "Sled",
  "Mini hurdles",
  "Cones",
  "Resistance bands",
  "Medicine ball",
  "Kettlebell",
  "Gym weights",
];

// The places that can be sore: [key, name, the words for it in a text]. key: as in avoidIfSore in drills.json.
const SORE = [
  ["hamstring", "Hamstring", /hamstring|hammy|back of (the |my |his |her |their )?(left |right )?(upper )?(thigh|leg)/i],
  ["groin", "Groin", /groin|adductor|inner thigh/i],
  ["hip", "Hip", /\bhips?\b|glute/i],
  ["knee", "Knee", /\bknees?\b|patella|\bacl\b/i],
  ["calf", "Calf or Achilles", /\bcalf\b|\bcalves\b|achilles/i],
  ["ankle", "Ankle or foot", /\bankles?\b|\bfoot\b|\bfeet\b|\bheels?\b|\btoes?\b/i],
  ["shin", "Shin", /\bshins?\b/i],
  ["back", "Lower back", /\bback\b(?! (of|in|to|on|at|from)\b)/i],
];
export const SORE_PLACES = SORE.map(([, name]) => name); // the tick boxes of a profile
// The keys of the sore places in a text: the limits of a profile, with the ticks and the pain after a session in it (see
// withSessions in planning.js).
// ponytail: it reads words, so "the knee is fine now" counts as a sore knee. Delete the old text then.
export const soreIn = (text) => SORE.filter(([, , words]) => words.test(text ?? "")).map(([key]) => key);
export const soreNames = (text) => soreIn(text).map((key) => SORE.find((s) => s[0] === key)[1].replace(/^./, (c) => c.toLowerCase()));
// Is this drill (an item of ALL) right for these sore places? sore: from soreIn().
export const safeFor = (drill, sore) => !drill.avoidIfSore?.some((place) => sore.includes(place));

export const equipmentText = (profile) =>
  [...(profile.equipment ?? []), profile.otherEquipment].filter(Boolean).join(", ");

// The tests that a profile can switch off, as [address, name], in the order of the menu.
export const TEST_PAGES = [
  ["/acceleration", "Sprint acceleration"],
  ["/jumps", "Jump"],
  ["/long-jump", "Standing long jump"],
  ["/one-leg", "One-leg jump"],
  ["/bridge", "One-leg bridge"],
  ["/drops", "Drop jump"],
  ["/hops", "10-5 hop test"],
  ["/flying", "Top speed"],
  ["/repeats", "Repeat sprints"],
  ["/turns", "Change of direction"],
  ["/shots", "Shooting"],
  ["/times", "Sprint times"],
];
// Does this page show for the profile? Not when it belongs to a test that is off. hiddenTests holds the tests that are
// off, so a new test is on for all. /progress and its pages belong to the sprint acceleration.
export function shows(profile, href) {
  const page = `/${href.split("/")[1]}`;
  return !profile?.hiddenTests?.includes(page === "/progress" ? "/acceleration" : page);
}
