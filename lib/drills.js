import drills from "./drills.json" with { type: "json" };
import { areasOf } from "./progress.js";
import { exercisePage } from "./strength.js";

// The names that the AI coach or a user gives each drill.
const MATCH = {
  "arm-swings": /^((seated|sitting|standing|kneeling)[- ]+)?arm[- ]+(swings?|drills?|action)\b/i,
  "a-march": /\ba[- ]?march(es|ing)?\b/i,
  "mini-hurdle-walk-through":
    /\b(mini[- ]?hurdles?|hurdles?|wickets?|cones?)[- ]+walk(ing)?([- ]?(throughs?|overs?))?\b/i,
  "ankle-dribbles": /\bdribbl(es?|ing)\b/i,
  "wall-lean-knee-drive": /\bwall[- ]+(lean(ing)?[- ]+)?(knee[- ]+(drives?|lifts?)|march(es|ing)?|drives?|drills?)\b/i,
  "snap-down": /^((two|double)[- ]?(foot(ed)?|leg(ged)?)[- ]+)?snap[- ]?downs?\b/i, // not "Single-leg snap-down": that is harder
  "quick-step-line-drill": /\bquick[- ]?steps?\b.*\blines?\b|\blines?\b.*\bquick[- ]?steps?\b/i,
  "a-skip": /\ba[- ]?skips?\b/i,
  "wicket-jog-through": /\b(mini[- ]?hurdles?|wickets?|cones?)[- ]+jog(s|ging)?([- ]?(throughs?|overs?))?\b/i,
  // "Do a run" is not an A-run
  "a-run": /\ba-runs?\b|^a[- ]?(runs?|running)\b|^high[- ]knees?([- ]+(runs?|running))?$/i,
  "wall-lean-acceleration": /\bwall[- ]+(lean(ing)?[- ]+)?accelerations?\b/i,
  "falling-starts": /\bfall(ing)?[- ]+(starts?|sprints?|accelerations?)\b|\blean[- ,]+(and[- ]+)?fall\b/i,
  "wicket-acceleration-runs": /\b(mini[- ]?hurdles?|wickets?|cones?)[- ]+accelerations?\b/i,
  "hill-sprints": /\b(up)?hill[- ]+(sprints?|runs?|accelerations?|starts?)\b/i,
  "wicket-runs": /\b(mini[- ]?hurdles?|wickets?|cones?)[- ]+(runs?|running|sprints?)([- ]?(throughs?|overs?))?\b/i,
  "resisted-start-with-band": /\b(resisted|band(ed)?)\b.*\bstarts?\b|\bstarts?\b.*\b(resisted|bands?)\b/i,
  "sled-sprints":
    /\bsled[- ]+((resisted|pull|tow)[- ]+)?(sprints?|runs?|accelerations?|pulls?|tows?)\b|^resisted[- ]+(sprints?|runs?|accelerations?)\b|\b(sprints?|accelerations?)[- ]+with[- ]+(a[- ]+)?(light[- ]+)?sled\b/i,
  "sled-pushes": /\b(sled|prowler)[- ]+push(es|ing)?\b/i,
  "single-leg-bounds": /\b(single|one)[- ]leg(ged)?[- ]+bound(s|ing)?\b/i,
  "sprint-and-stop":
    /\bsprint[- ]+(and|&|n)[- ]+stops?\b|\bdecel(eration)?[- ]+(drills?|runs?|stops?)\b|\bstop[- ]+at[- ]+the[- ]+line\b/i,
  "stop-and-turn":
    /\bstop[- ]+(and|&|n)[- ]+(turns?|go)\b|\b(505|five[- ]?o[- ]?five)[- ]+(turns?|drills?|practice)\b/i,
  "flying-sprints": /\bfl(y|ying)[- ]+(in[- ]+)?(sprints?|runs?|\d+s)\b/i,
  "side-shuffle-and-go":
    /\b(side(ways)?|lateral)[- ]+shuffles?\b|\bshuffles?[- ]+(and|&|n|to)[- ]+(go|sprints?)\b/i,
  "fast-leg": /\bfast[- ]+legs?\b|\b(single|one)[- ]leg(ged)?[- ]+(cycles?|cycling)\b/i,
  "straight-leg-bounds": /\bstraight[- ]leg(ged)?[- ]+(bound(s|ing)?|runs?|running)\b/i,
};

// All that is in drills.json: the sprint drills from easy to hard, then the strength exercises (see strength.js).
// places: where you can do it, "field", "gym" or both; the training plan uses it.
// metrics: the keys of TARGETS in sprint.js. equipment: one of these is enough (EQUIPMENT in profile.js).
// avoidIfSore: the sore places (the keys of SORE in profile.js) that it loads: the feedback and the plan leave it out then.
// Rough guesses: check them with a physio. onlyWhenNamed: a drill for another test (the
// 505 or the jump); the sprint coaching uses it only when a fix text names it, not for its metrics. video: an example
// on YouTube, { href, title, by, length }, for the "Watch an example" link of its page.
export const ALL = drills.map((d) => ({
  ...d,
  href: `/${d.type === "sprint" ? "drills" : "strength"}/${d.slug}`,
  areas: areasOf(d.metrics, d.helps),
}));

export const DRILLS = ALL.filter((d) => d.type === "sprint").map((d) => ({
  ...d,
  match: MATCH[d.slug],
}));

// The page about a drill or a strength exercise, or undefined when there is none yet.
export const drillPage = (name) => DRILLS.find((d) => d.match.test(name))?.href ?? exercisePage(name);

// Where you can do a drill, or undefined when the app does not know it.
export const placesOf = (name) => {
  const href = drillPage(name);
  return ALL.find((d) => d.href === href)?.places;
};
