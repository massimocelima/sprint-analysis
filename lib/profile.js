// Choices on a profile. The 2-week plan form starts from the same values.
export const LEVELS = ["Beginner", "School", "Club", "Elite"];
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
