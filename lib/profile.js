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
