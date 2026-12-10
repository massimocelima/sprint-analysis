# Sprint Analysis

Analyses the first 10 m of a sprint start from a side-on video. It runs in the browser with MediaPipe Pose. The video stays on your device.

## Run it

1. Copy `.env.example` to `.env.local` and add your `DEEPSEEK_API_KEY` (used for coaching feedback and the 2-week plan).
2. Install and start:

```bash
npm install
npm run dev
```

3. Open http://localhost:3000.

Run the tests with `npm test`.

## Where things are

- [lib/sprint.js](lib/sprint.js): the analysis, the targets (`TARGETS`) and the fix texts (`FIXES`).
- [app/Dashboard.js](app/Dashboard.js): the results page.
- [lib/ai.js](lib/ai.js): the AI model. Change it here for coaching and plans.

## Notes

- [Acceleration](docs/acceleration.md): drive-phase faults, how the app checks them, and drills.
- [Top-speed analysis](docs/top-speed.md): numbers and drills for a later top-speed mode.
