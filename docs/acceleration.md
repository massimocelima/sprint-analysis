# Acceleration (drive phase)

The app analyses the first 10 m. The targets and fix texts are in `TARGETS` and `FIXES` in [lib/sprint.js](../lib/sprint.js).

## Good drive-phase positions

| Position | Good range | Check in the app |
|---|---|---|
| Trunk over the first four steps, in a straight line from head to the pushing heel. The angle should come from pushing, not from forcing the chest down. | 35–50° from vertical | `torso` (steps 1–4), `bodyLine` |
| Positive shin angle at touchdown, so each push goes back, not up | 40–55° to the ground (35–50° from vertical) | `shin` |
| Each push finishes in full triple extension | Hip 160–195° (180° is straight, more means the thigh is behind the line of the body), knee 150–180°, ankle 135–170° (rough guesses) | `hipExt`, `kneeExt`, `ankleExt` at toe-off |
| The leg action changes slowly from pushing to cycling as speed builds | – | Partly: `torsoRise` |
| Step frequency out of the start | About 4.1–4.2 steps/s over the first 10 steps for sprinters (4.5–4.9 is top speed) | `stepFreq` (target 3.9–4.5) |

The ankle angle is knee–ankle–toe. With the foot at 90° to the shin it reads about 108°, because the toe point sits below the ankle.

## Common drive-phase faults and fixes

| Fault | What it looks like | Fix | Check in the app |
|---|---|---|---|
| Popping up | Trunk under 30° from vertical in steps 1–4; upright shins | Knee ahead of the ankle at touchdown and push back. Check the set position isn't too low. | `torso` (steps 1–4), `torsoRise`, `shin` |
| Over-leaning | Trunk over 55°; stumbling, hips behind the shoulders | Push, don't fall. Build the first push with resisted sprints. | `torso` (steps 1–4) |
| Breaking at the waist | Hips behind the shoulders; trunk low but the line is bent | A straight line from head to heel. Wall drills. | `bodyLine` (trunk vs shin at touchdown), `hipExt` (toe-off) |
| Pushing up, not back | Shin over about 60° to the ground at touchdown | Positive shin angles: wall drills, then sled sprints. | `shin` (30° from vertical = 60° to the ground) |
| Slow first steps | Under 4.0 steps per second | Falling starts and short accelerations with full, powerful pushes. | `stepFreq` |
| Short arm swing | Elbows tight; hands barely pass the hips | Let the arms swing long and open up behind the body. | `armSwing`, `elbow` |

## Acceleration drills

Drills teach the positions; sprints make them fast. A few that target the drive phase directly:

- **Wall drill.** Lean into a wall at your drive-phase angle, arms straight and body in one line, then drive one knee up and strike the foot back down under the hips. It rehearses the body angle and positive shin angles without any speed.
- **Falling starts.** Stand tall and fall forward as one rigid line until you have to step, then accelerate 10–20 m. It teaches the first step to strike under the body and push, and it's a good fix for athletes who pop up.
- **Resisted sprints.** A sled or a partner holding a harness lengthens the push and lowers the body angle. Keep the load light enough that the mechanics still look like sprinting.
- **Hill sprints.** A gentle incline does the same job as a sled: more forward lean, longer contacts and full extension on every push.
- **Short accelerations.** 10–30 m from blocks, a crouch or a [3-point start](https://sprintvision.app/blog/sprint-start-without-blocks/), at full effort.
