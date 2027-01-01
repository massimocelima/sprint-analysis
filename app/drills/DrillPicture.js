import { EXERCISES } from "@/lib/strength";
import { Picture } from "../strength/Figure";
import { Cover as AMarch } from "./a-march/AMarch";
import { Cover as ARun } from "./a-run/ARun";
import { Cover as AnkleDribbles } from "./ankle-dribbles/AnkleDribbles";
import { Cover as ArmSwings } from "./arm-swings/ArmSwings";
import { Cover as FallingStarts } from "./falling-starts/FallingStarts";
import { Cover as FlyingSprints } from "./flying-sprints/FlyingSprints";
import { Cover as HillSprints } from "./hill-sprints/HillSprints";
import { Cover as SideShuffle } from "./side-shuffle-and-go/SideShuffle";
import { Cover as SingleLegBounds } from "./single-leg-bounds/SingleLegBounds";
import { Cover as SledPushes } from "./sled-pushes/SledPushes";
import { Cover as FastLeg } from "./fast-leg/FastLeg";
import { Cover as SprintAndStop } from "./sprint-and-stop/SprintAndStop";
import { Cover as StopAndTurn } from "./stop-and-turn/StopAndTurn";
import { Cover as StraightLegBounds } from "./straight-leg-bounds/StraightLegBounds";
import { Cover as SledSprints } from "./sled-sprints/SledSprints";
import { Cover as ASkip } from "./a-skip/ASkip";
import { Cover as MiniHurdleWalk } from "./mini-hurdle-walk-through/MiniHurdleWalk";
import { Cover as QuickSteps } from "./quick-step-line-drill/QuickSteps";
import { Cover as ResistedStart } from "./resisted-start-with-band/ResistedStart";
import { Cover as SnapDown } from "./snap-down/SnapDown";
import { Cover as WallAcceleration } from "./wall-lean-acceleration/WallAcceleration";
import { Cover as WallKneeDrive } from "./wall-lean-knee-drive/WallKneeDrive";
import { Cover as WicketAcceleration } from "./wicket-acceleration-runs/WicketAcceleration";
import { Cover as WicketJog } from "./wicket-jog-through/WicketJog";
import { Cover as WicketRuns } from "./wicket-runs/WicketRuns";

const COVERS = {
  "/drills/a-march": AMarch,
  "/drills/a-run": ARun,
  "/drills/ankle-dribbles": AnkleDribbles,
  "/drills/arm-swings": ArmSwings,
  "/drills/falling-starts": FallingStarts,
  "/drills/flying-sprints": FlyingSprints,
  "/drills/side-shuffle-and-go": SideShuffle,
  "/drills/hill-sprints": HillSprints,
  "/drills/single-leg-bounds": SingleLegBounds,
  "/drills/sled-pushes": SledPushes,
  "/drills/straight-leg-bounds": StraightLegBounds,
  "/drills/stop-and-turn": StopAndTurn,
  "/drills/sprint-and-stop": SprintAndStop,
  "/drills/fast-leg": FastLeg,
  "/drills/sled-sprints": SledSprints,
  "/drills/mini-hurdle-walk-through": MiniHurdleWalk,
  "/drills/wall-lean-knee-drive": WallKneeDrive,
  "/drills/snap-down": SnapDown,
  "/drills/a-skip": ASkip,
  "/drills/wicket-jog-through": WicketJog,
  "/drills/quick-step-line-drill": QuickSteps,
  "/drills/wicket-runs": WicketRuns,
  "/drills/wicket-acceleration-runs": WicketAcceleration,
  "/drills/wall-lean-acceleration": WallAcceleration,
  "/drills/resisted-start-with-band": ResistedStart,
};

// The small picture of a drill or a strength exercise. href: its page.
export default function DrillPicture({ href }) {
  const Cover = COVERS[href];
  if (Cover) return <Cover />;
  const e = EXERCISES.find((x) => href === `/strength/${x.slug}`);
  const { arrow, words, line, ...moment } = e.steps[e.cover].moment;
  return <Picture exercise={{ view: [e.view[0] - 30, 280], top: 220 }} moment={moment} />;
}
