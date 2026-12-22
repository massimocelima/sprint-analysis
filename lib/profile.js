// Choices on a profile. The training plan form starts from the same values.
export const LEVELS = ["Beginner", "Representative", "Elite"];
// The old names of a level, as saved on older profiles.
export const OLD_LEVELS = { School: "Beginner", Club: "Representative" };
export const SEXES = ["Male", "Female"]; // for the rough jump targets (lib/jump.js)
export const EQUIPMENT = [
  "Starting blocks",
  "Sled",
  "Mini hurdles",
  "Cones",
  "Resistance bands",
  "Medicine ball",
  "Gym weights",
];

export const equipmentText = (profile) =>
  [...(profile.equipment ?? []), profile.otherEquipment].filter(Boolean).join(", ");
