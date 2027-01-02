# Sprint Analysis

Analyses the first 10 m of a sprint start from a side-on video. It runs in the browser with MediaPipe Pose. The video stays on your device.

## Run it

1. Copy `.env.example` to `.env.local` and add your `DEEPSEEK_API_KEY` (used for the training plan).
2. Install and start:

```bash
npm install
npm run dev
```

3. Open http://localhost:3000.

Run the tests with `npm test`.

## Sign-in

Users sign in with Google through Firebase Authentication. The Firebase settings are in [lib/firebase.js](lib/firebase.js) (they are not secret). The AI routes check the sign-in on the server in [lib/verifyUser.js](lib/verifyUser.js).

To use the app on a new web address, add it in the Firebase console: Authentication → Settings → Authorized domains.

## Saved data

Profiles and recordings are in Firestore, under `users/{user id}`. A user can have many profiles, and each recording has the `profileId` of its athlete. Only the numbers and a few pictures of key moments are saved. The video is saved only if the coach ticks Keep the video. [firestore.rules](firestore.rules) lets each user see only their own data. After a change to the rules, publish them with `firebase deploy --only firestore:rules`. Profile photos and the pictures of recordings are in Firebase Storage, with the same idea in [storage.rules](storage.rules) (`firebase deploy --only storage`).

## Where things are

- [lib/analysisSpeed.js](lib/analysisSpeed.js): how fast each test plays a video while the app analyses it. Change the numbers there to make it faster or more exact.
- [lib/sprint.js](lib/sprint.js): the analysis, the targets (`TARGETS`) and the fix texts (`FIXES`). [lib/sprintTargets.js](lib/sprintTargets.js) fits the targets to the profile and scores each sprint again when a page shows it.
- [app/AppShell.js](app/AppShell.js): the sidebar, the menu (`MENU`, `PROFILE_MENU`) and the sign-in page.
- [app/Dashboard.js](app/Dashboard.js): the first page, with a summary of each profile.
- [app/overview](app/overview): the latest sprint and the details of the chosen profile.
- [app/acceleration](app/acceleration): the history, a new recording, and the results. In a new recording you can mark two cones, 10 m apart: they give the scale and the 10 m time. Tick two recordings in the history to compare them ([lib/compare.js](lib/compare.js)).
- [app/planning](app/planning): the calendar with the training sessions. The AI plan can go on it: field sessions, gym sessions or both. `places` in [lib/drills.json](lib/drills.json) says where each drill can be done, and [lib/planWeeks.js](lib/planWeeks.js) keeps each drill in its place.
- [app/drills](app/drills): one page for each group of drills (the groups are in [lib/drillGroups.js](lib/drillGroups.js)), and one page for each drill, with pictures drawn in code. [lib/drills.json](lib/drills.json) has the sprint drills and the strength exercises, with the metrics that each one helps. [lib/drills.js](lib/drills.js) links a drill's name to its page.
- [app/strength](app/strength): the page of each strength exercise. [lib/strength.js](lib/strength.js) has their steps and body positions.
- [app/bridge](app/bridge): the one-leg hamstring bridge, filmed from the side with one heel on a 60 cm box, with one leg in each video. It counts the lifts where the hips come all the way up (`FULL` in [lib/bridge.js](lib/bridge.js)). Each test has its own page, at /bridge/{id}. A new one uses the same video page, with `test="bridge"`.
- [app/repeats](app/repeats): the repeat sprint test, 6 sprints of 30 m with a new one each 30 s, in one side-on video with 2 cones 30 m apart. It times each sprint at the hips, in both directions, and leaves out the jog back. The analysis is in [lib/repeat.js](lib/repeat.js). Each test has its own page, at /repeats/{id}. A new one uses the same video page, with `test="repeat"`.
- [app/turns](app/turns): the 505 change-of-direction test, with a turn on each foot, the best times and the COD deficit (505 time minus the best 10 m time). The analysis is in [lib/turn.js](lib/turn.js). A new 505 uses the same video page as a sprint ([app/acceleration/new/NewRecording.js](app/acceleration/new/NewRecording.js), with `test="505"`), with 2 cones 5 m apart.
- [app/flying](app/flying): the flying 10 m for top speed, with a 20 m run-in and 2 cones 10 m apart. The analysis is in [lib/flying.js](lib/flying.js); the steps and the technique between the cones come from the sprint analysis. Each run has its own page, at /flying/{id}, with the video if it was kept. The 505, the jump and the flying 10 m share that page: [app/TestDetails.js](app/TestDetails.js). A new one uses the same video page, with `test="flying"`.
- [app/jumps](app/jumps): the jump test (countermovement jump), filmed from the front with no cones. The height comes from the time in the air, and one video can hold a few jumps. The scale comes from gravity (the hips in the air), for the dip, the timing, RSI-modified and how far the knees come inside the ankles. Each test has its own page, at /jumps/{id}, with the video if it was kept. The analysis is in [lib/jump.js](lib/jump.js). A new one uses the same video page, with `test="jump"`.
- [app/long-jump](app/long-jump): the standing long jump, filmed from the side with 2 marks 3 m apart. The distance is from the toes at the start to the nearest heel, and the longest jump of a video counts. The analysis is in [lib/longJump.js](lib/longJump.js). `SHOE` in it corrects the distance: compare with a tape and tune it. Each test has its own page, at /long-jump/{id}. A new one uses the same video page, with `test="longJump"`.
- [app/times](app/times): the sprint times that the coach types in, or films: a 30 m video with cones at 0, 5, 10 and 30 m gives the 5, 10 and 30 m times ([lib/splits.js](lib/splits.js), the video page with `test="times"`). Each one is saved as a time, timed with video. The charts are at /times/progress.
- [app/progress](app/progress): the charts over time, for each area and each metric. [app/progress/TestProgress.js](app/progress/TestProgress.js) has the charts of the other tests, at /flying/progress, /turns/progress and /jumps/progress. In the menu, each test has its History and its Progress.
- [app/profiles](app/profiles): the list of athletes, and the details of each one.
- [app/CurrentProfile.js](app/CurrentProfile.js): which athlete is chosen in the sidebar.
- [lib/store.js](lib/store.js): reads and saves in Firestore.
- [app/globals.css](app/globals.css): the colours. [components/ui](components/ui) has the shadcn parts.
- [lib/coaching.js](lib/coaching.js): the coaching feedback. Rules pick the top 3 faults from the scores and the drills that help them. No AI.
- [lib/metrics.js](lib/metrics.js): each metric with its drills, for the Metrics page. It uses the same rules as the coaching.
- [lib/sides.js](lib/sides.js): the left leg against the right leg, over the one-leg jump, the bridge, the turns and the shots. When the tests agree, the weaker leg goes in the top 3. No AI.
- [lib/progression.js](lib/progression.js): makes the drills of a new plan harder or easier, from the sessions of the last 4 weeks. `STEPS` has the easier and the harder drill of each one. No AI.
- [lib/history.js](lib/history.js): looks at the older tests. A fault that is no better after 2 weeks or more gets another drill, but only if the drill was done: it looks at the sessions on the calendar. No AI.
- [lib/topThree.js](lib/topThree.js): one top 3 from all the tests, for the overview and the training plan. `CAUSES` says which faults of different tests have one cause. No AI.
- [lib/ai.js](lib/ai.js): the AI model for the training plan. Change it here.

## Notes

- [Acceleration](docs/acceleration.md): drive-phase faults, how the app checks them, and drills.
- [Top-speed analysis](docs/top-speed.md): numbers and drills for a later top-speed mode.
