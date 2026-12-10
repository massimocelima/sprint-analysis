# Top-speed analysis (not built yet)

The app only looks at the first 10 m of acceleration now. These notes are for a later top-speed mode. A top-speed video is filmed side-on at about 30–60 m, with the athlete at full speed.

## Top-speed numbers at a glance

| Measure | Sprinters at 9–11 m/s | Good range |
|---|---|---|
| Trunk lean from vertical | 0–5° (senior), 5–10° (sub-elite) | 0–8° |
| Knee angle at touchdown | 152 ± 6° | 145–160° |
| Shin at touchdown | 5 ± 3° past vertical | 88–100° to the ground |
| Peak thigh drive from vertical | 70 ± 5° | 65–85° |
| Tightest swing knee (heel recovery) | 32 ± 6° | 40° or less |
| Step frequency | 4.6 ± 0.2 steps/s | 4.4 steps/s or more |
| Elbow angle | About 90° | 75–115° |

## Max velocity drills

Each drill isolates one part of the top-speed action, so you can rehearse it at a speed where you can control it.

| Drill | What it trains | Key cue |
|---|---|---|
| A-march and A-skip | Thigh drive and front-side mechanics | "Step over the opposite knee" |
| Dribbles | Heel recovery and striking under the hips | "Heel to hip, foot down under you" |
| Straight-leg bounds | A stiff leg at touchdown | "Paw the ground back" |
| Pogo jumps | Ankle stiffness and short contacts | "Toes up, minimal ground time" |
| Wicket runs | Rhythm, posture and cleaning up overstriding | "Run tall, strike down" |

## How this compares to the app now

The acceleration targets are in `TARGETS` in [lib/sprint.js](../lib/sprint.js). A top-speed mode needs its own set.

| Measure | Key in `TARGETS` | Acceleration (now) | Top speed |
|---|---|---|---|
| Trunk lean | `torso` | 30–55° | 0–8° |
| Knee angle at touchdown | not measured yet | – | 145–160° |
| Shin at touchdown | `shin` | 30–60° forward | near vertical. Check the sign convention in `tilt()` before you set it. |
| Thigh drive | `kneeDrive` | 65–95° | 65–85° |
| Heel recovery | `recovery` | 55–90° (low heel is good) | 40° or less (high heel is good) |
| Step frequency | `stepFreq` | 3.8–4.8 steps/s | 4.4 steps/s or more |
| Elbow angle | `elbow` | 70–110° | 75–115° |

Heel recovery is the big change. In acceleration a low heel is good. At top speed a high heel, near the bum, is good.

Other things a top-speed mode needs:
- No block start, no 10 m limit. Use a window of steps at full speed instead.
- Torso rise does not apply.
- New fix texts (`FIXES`) with the drills above.
