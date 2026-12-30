# Galat Universe 0.7.0 · 30 December 2026

The wrong-answer universe, the front page, the trial, the practice class and the mind-change count were added on a branch. The AWS Amplify skill's backend rules were followed for the new migration: a new file, tables in `public`, row level security on, no browser grants and server-only functions.

**Local checks.** 34 model, newspaper and database tests, 25 Chromium scenarios and the native Amplify build passed. The database tests run the same three migrations in PGlite. Test votes and the 11 practice learners are simulated. This version had not been deployed when this entry was written.

---

# Galat Universe 0.6.0

# Teacher accounts and cleanup · 29 December 2026

[Open Classroom](https://preview-wyu3--galat-universe.amplify.app/classroom) · [AWS monitor](https://us-east-1.console.aws.amazon.com/amplifygen3/apps/galat-universe/deployments/preview/rs6opq2gkf)

Two verified disposable accounts tested the hosted sign-in flow. A teacher resumed a class from a second browser. A different teacher had an empty list and could neither read nor close that class. A learner joined without an account. Signing out blocked further teacher access in that session.

The scheduled run was tested without browser polling. Each of two synthetic classrooms had one seat and one vote. Only the first test room had its timestamp moved into the past. No real participant data was used. EventBridge recorded one invocation at 22:43 IST. The Amplify runtime logged one removal at 22:43:38 IST. A direct database query then checked the two room IDs and their child rows separately.

| Test case | Before · rooms / seats / votes | After · rooms / seats / votes |
|---|---|---|
| Expired | 1 / 1 / 1 | 0 / 0 / 0 |
| Active | 1 / 1 / 1 | 1 / 1 / 1 |

The active comparison class was subsequently closed by its teacher. All rehearsal rooms were closed or swept and both disposable accounts were removed. The tests used the provider's verified-account provisioning, so no verification or reset emails went to the disposable addresses. Registration and password reset were checked locally against a simulated mail service. Real mail delivery remains untested.

[Operational details](operations.md) · [Teacher walkthrough](preview.md)

24 model and database tests, 17 browser scenarios and the separate teacher-flow test passed locally. The log below uses client indices and synthetic actions only. A cloud test selector was narrowed to the learner invitation form after the new sign-in form was added. The successful rerun follows.

```text
Deploying to App "galat-universe"
→ Uploading files
✓ Files uploaded in 10s

DeploymentID rs6opq2gkf created in Environment preview!
  Visit:    https://preview-wyu3--galat-universe.amplify.app
  Monitor:  https://us-east-1.console.aws.amazon.com/amplifygen3/apps/galat-universe/deployments/preview/rs6opq2gkf
  → In progress...
  ✓ Migrations applied in 7.1s (1 applied, 1 skipped)
  ✓ Built in 9.1s
  ✓ Deployed in 7.9s
  ✓ Deployment succeeded! (26s)
✓ Backend READY on branch source-upload: 1 migration applied (20261229170026_teacher_rooms_and_expiry), 1 already applied; /health answers 200 after 7s
✓ https://preview-wyu3--galat-universe.amplify.app answers 200 after 8s
1 status 200 -
2 status 200 -
0 status 200 -
1 status 200 -
0 status 200 -
2 status 200 -
1 login 200 -
0 login 200 -
2 login 200 -
1 status 200 true
2 status 200 true
0 status 200 true
0 list 200 -
1 list 200 -
2 list 200 -
0 create 200 lobby
1 status 200 true
1 status 200 true
3 status 200 -
1 list 200 -
1 list 200 -
3 join 200 lobby
1 status 200 true
1 list 200 -
1 open 200 vote
0 logout 200 -
0 status 200 -
0 status 200 -
1 close 200 -
3 read 410 ended
PASS two verified teachers, ownership, anonymous learner, resume, logout and dismissal
17:14:44 host 200 preview-wyu3--galat-universe.amplify.app
17:14:50 0 list 200  
17:14:53 0 create 200 lobby 
17:14:53 decoded QR and matched public link
17:15:04 1 join 200 lobby 
17:15:06 2 join 200 lobby 
17:15:07 0 open 200 vote 
17:15:11 1 answer 200 vote 
17:15:12 2 answer 200 vote 
17:15:22 0 list 200  
17:15:22 0 reveal 200 reveal 
17:15:24 0 test 200 test 
17:15:29 0 test 200 test 
17:15:31 network recovery successful
17:15:32 2 join 200 test 
17:15:33 0 revote 200 revote 
17:15:35 1 answer 200 revote 
17:15:35 2 answer 200 revote 
17:15:36 0 finish 200 results 
17:15:40 0 lab 200 lobby 
17:15:43 0 lab 200 lobby 
17:15:44 0 close 200  
17:15:46 PASS
PASS cart vote and courtyard lobby stayed independent
Closed synthetic room
Closed synthetic room
```

---

# Galat Universe 0.5.0 · 29 December 2026

## Amplify preview

[Live URL](https://preview-wyu3--galat-universe.amplify.app) · [Monitor](https://us-east-1.console.aws.amazon.com/amplifygen3/apps/galat-universe/deployments/preview/2l7it355c3) · [Reproduction guide](preview.md)

The AWS Agent Toolkit Amplify skill guided the choice of preview, the CLI deployment and the backend checks. The first upload created the app and its managed roles and applied migration 20261229151944_classroom_rounds. The two no_api_grant warnings are expected. Direct browser roles have no access to the classroom tables. The Next server handles the room operation through the service role. The second upload contained the interface changes and reused the applied migration.

**Verification on AWS.** One run used three isolated Chrome processes. A second used a Chrome teacher, a Chrome learner with a Pixel 7 profile and a WebKit learner with an iPhone 14 profile. The tests decoded the projected QR image, matched the link, pasted the second invite, reloaded the teacher, confirmed hidden tallies, tested both cart conditions, cut and restored a learner's connection, rejoined the other learner and confirmed the count stayed at two. After a split vote and a unanimous second vote, 1 of 2 simulated learners had changed. Both other labs loaded. End class dismissed both learners. Two further synthetic rooms tested a cart vote alongside a courtyard lobby in one profile. Both rooms closed. All test rooms were closed and no user accounts were created.

The deployed solo lab, station illustration, font, 1.50 m brake trial, WebGL town, simulated video analysis and offline reload also passed. Physical phones, actual students and a cloud load test remain outstanding. No production promotion, plan change or pilot is represented here.

**Local checks on the release.** TypeScript passed. The 23 model and database checks and 17 Chrome scenarios passed. The cloud build ran the Amplify adapter. The earlier local 30-seat run is retained below for context. It used the earlier interface.

## Sanitized preview deployment record

```text
Deploying to App "galat-universe"
→ Uploading files
✓ Files uploaded in 7.6s

DeploymentID 2l7it355c3 created in Environment preview!
  Visit:    https://preview-wyu3--galat-universe.amplify.app
  Monitor:  https://us-east-1.console.aws.amazon.com/amplifygen3/apps/galat-universe/deployments/preview/2l7it355c3
  → In progress...
  ✓ Migrations applied in 8.0s (0 applied, 1 skipped)
  ✓ Built in 16s
  ✓ Deployed in 8.0s
  ✓ Deployment succeeded! (35s)
✓ Backend READY on branch source-upload: no new migrations, 1 already applied; /health answers 200 after 2s
✓ https://preview-wyu3--galat-universe.amplify.app answers 200 after 3s
The change reaches all visitors in about 5 to 10 seconds.
```

## Mixed browser test · UTC timestamps and synthetic sessions

Client 0 hosted. Clients 1 and 2 voted. HTTP status and stage follow each operation. Read requests are omitted.

```text
16:50:14 host 200 preview-wyu3--galat-universe.amplify.app
16:50:15 0 create 200 lobby 
16:50:16 decoded QR and matched public link
16:50:29 1 join 200 lobby 
16:50:29 2 join 200 lobby 
16:50:32 0 open 200 vote 
16:50:35 1 answer 200 vote 
16:50:35 2 answer 200 vote 
16:50:39 0 reveal 200 reveal 
16:50:39 0 test 200 test 
16:50:42 0 test 200 test 
16:50:46 network recovery successful
16:50:48 2 join 200 test 
16:50:49 0 revote 200 revote 
16:50:51 1 answer 200 revote 
16:50:51 2 answer 200 revote 
16:50:52 0 finish 200 results 
16:50:55 0 lab 200 lobby 
16:50:56 0 lab 200 lobby 
16:50:58 0 close 200  
16:51:00 PASS
PASS cart vote and courtyard lobby stayed independent
Closed synthetic room
Closed synthetic room
Offline revisit and network restoration passed
Passed illustration, typography, braking trial, 3D Navgaon, Reality Check and classroom entry
```

# Local Amplify development record · 29 December 2026

AWS CLI 2.44.9 installed the AWS Amplify skill for Codex in an isolated workspace. Following the skill's frontend workflow, we initialized a frontend-only app, kept the generated Amplify configuration and adapter dependency, and verified local build output. The generated standalone adapter command stalled on this machine. We switched to the native Next.js adapter in next.config.mjs and updated the build command in amplify.jsonc. The native build produced .amplify/deployment-manifest.json.

The fullstack configuration and migration were generated with the Amplify CLI. The verified backend image could not be downloaded after Docker DNS timeouts resolving public.ecr.aws. PGlite provided the first local end-to-end run. The subsequent AWS preview is documented above. The 30-seat run measures HTTP requests in a local process, not end-to-end screen synchronization or cloud performance.

The video checks use a synthetic MP4. The browser test verified the import, suggestions, manual corrections, comparison and export in the standalone HTML. The tests do not measure a physical ball.

The local WebGL observation comes from headless Chrome on the development machine. It counts render submissions during a short run, with no measurement of actual phone or cloud performance.

These are local logs with project paths shortened. They do not document a deployment, a production cost, acceptance of competition proof or real pilot results. Capture release-specific evidence at deployment and check the submission form.

## Agent Toolkit install

```text
Tue Dec 29 14:36:19 UTC 2026
aws-cli/2.44.9 Python/3.14.11 Darwin/27.0.0 exe/arm64
aws agent-toolkit add-skill --skill-name aws-amplify --agent codex
  Installed aws-amplify (v3) to Codex — ~/.agents/skills/.
```

## Project initialization

```text
aws amplifygen3 local init --type frontend-only --app galat-universe
Installing @aws-amplifygen3/adapter-nextjs...
Using an AI coding agent? Install the Amplify Gen 3 skill so the agent knows the Gen 3 commands and config:
  aws agent-toolkit add-skill --skill-name aws-amplify
{"ok": true, "data": {"app": "galat-universe", "type": "frontend-only", "config": "amplify.jsonc (created)", "path": "<project>", "adapter": "installed @aws-amplifygen3/adapter-nextjs@^1.1.1"}, "next_steps": ["aws amplifygen3 deploy"]}
```

## Local backend configuration

```text
Installing @aws-amplifygen3/backend-client-js, @aws-amplifygen3/auth-js, @aws-amplifygen3/postgrest-js, @aws-amplifygen3/db-js...
Using an AI coding agent? Install the Amplify Gen 3 skill so the agent knows the Gen 3 commands and config:
  aws agent-toolkit add-skill --skill-name aws-amplify
{"ok": true, "data": {"app": "galat-universe", "type": "fullstack", "config": "amplify.jsonc (updated)", "path": "<project>", "client_sdk": "installed @aws-amplifygen3/backend-client-js, @aws-amplifygen3/auth-js, @aws-amplifygen3/postgrest-js, @aws-amplifygen3/db-js"}, "next_steps": ["Add SQL files to migrations/", "aws amplifygen3 local run", "aws amplifygen3 deploy"]}
```

## Migration creation

```text
{"ok": true, "data": {"path": "<project>/migrations/20261229151944_classroom_rounds.sql", "filename": "20261229151944_classroom_rounds.sql"}, "next_steps": ["Edit migrations/20261229151944_classroom_rounds.sql with your SQL", "aws amplifygen3 local migration apply"]}
```

## Physics and database tests

```text
> galat-universe@0.4.0 test
> node --test tests/*.test.mjs

▶ SQL classroom lifecycle with 30 learners and an independent room
  ✔ rooms are isolated and only teachers control the stage (37.3205ms)
  ✔ blind votes, retry safety, stale lock, no late additions (26.53125ms)
  ✔ requires divergent paths, reports paired results and supports next round (16.939042ms)
  ✔ closing deletes responses, expiry disallows access and a new room purges expired rows (2.421458ms)
  ✔ direct anonymous and signed-in browser roles have no table or RPC access (4.441292ms)
✔ SQL classroom lifecycle with 30 learners and an independent room (1716.50825ms)
✔ every landing and apex matches the analytical solution (3.901291ms)
✔ constant speed and height controls never separate the two laws (0.345709ms)
✔ cart brakes after launch then remains still (0.258917ms)
✔ accelerating cart gets ahead of the released ball (0.161708ms)
✔ times clamp at release and landing and non-finite input is rejected (0.407083ms)
✔ courtyard fall and landing times across gravity presets (0.233875ms)
✔ sliding never reverses after rest and no-friction trial diverges (0.111959ms)
✔ challenge IDs accept only known versions, labs and gravity presets (0.795417ms)
✔ measured launch speed, independent horizontal predictions and expected gap (1.94675ms)
✔ a steady catch, excessive uncertainty and too few samples are inconclusive (0.63925ms)
✔ following motion is recognized and mixed observations do not force a winner (0.215042ms)
✔ reverse direction, unit conversion and unrelated vertical changes (0.205584ms)
✔ reject invalid scale, repeated frames and mismatched sample times (0.115375ms)
✔ image matching declines low contrast and duplicate candidates (15.228042ms)
✔ Earth starts tied, stronger gravity shortens the two flights differently (1.460709ms)
✔ map holds endpoints and horizontal glide is independent of gravity (1.116791ms)
✔ map opens only at valid gravity presets (0.222292ms)
ℹ tests 23
ℹ suites 0
ℹ pass 23
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1947.254458
```

## Next.js build

```text
> galat-universe@0.4.0 build
> npm run offline && next build


> galat-universe@0.4.0 offline
> node scripts/offline.mjs

▲ Next.js 16.5.3 (Turbopack)
✓ Running next.config.mjs took 22ms

  Creating an optimized production build ...
✓ Compiled successfully in 1215ms
  Running TypeScript ...
  Finished TypeScript in 2.8s ...
  Collecting page data using 6 workers ...
  Generating static pages using 6 workers (0/5) ...
  Generating static pages using 6 workers (1/5) 
  Generating static pages using 6 workers (2/5) 
  Generating static pages using 6 workers (3/5) 
✓ Generating static pages using 6 workers (5/5) in 321ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/classroom
└ ○ /classroom


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

## Browser tests

```text
> galat-universe@0.4.0 test:browser
> playwright test

[WebServer] (node:80629) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 15 tests using 1 worker

(node:80639) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   1 tests/classroom.spec.ts:11:1 › teacher and two independent browsers play, reconnect, change labs and close (20.5s)
  ✓   2 tests/lesson.spec.ts:7:3 › complete lesson at 1320 in en (1.3s)
  ✓   3 tests/lesson.spec.ts:7:3 › complete lesson at 360 in hi (1.2s)
  ✓   4 tests/lesson.spec.ts:7:3 › complete lesson at 390 in en (1.3s)
  ✓   5 tests/lesson.spec.ts:7:3 › complete lesson at 1024 in hi (1.7s)
  ✓   6 tests/lesson.spec.ts:42:1 › ordinary animation, pause and scrubbing (3.3s)
  ✓   7 tests/lesson.spec.ts:53:1 › offline town challenges, shared gravity, 3 experiments and reset (2.0s)
  ✓   8 tests/navgaon.spec.ts:8:1 › 3D town, keyboard orbit, gravity, lesson stamps and reset (1.8s)
  ✓   9 tests/navgaon.spec.ts:42:1 › offline bilingual scientist and 2D mode preserve the learner’s settings (2.4s)
  ✓  10 tests/navgaon.spec.ts:76:1 › WebGL unavailable still offers all three experiments (1.1s)
  ✓  11 tests/navgaon.spec.ts:90:1 › gravity challenge restores the previous time and orbit controls accept pointer drags (1.7s)
  ✓  12 tests/reality.spec.ts:9:1 › from guided lesson to visible model check, control and Hindi replay (3.9s)
  ✓  13 tests/reality.spec.ts:34:1 › mark a synthetic MP4 file offline, compare and export without sending its contents (6.0s)
  ✓  14 tests/reality.spec.ts:90:1 › invalid media can be removed and the simulation restored (1.5s)
  ✓  15 tests/reality.spec.ts:97:1 › save offline edition, disconnect completely and revisit the Reality Check link (1.5s)

  15 passed (55.3s)
```

## 30-seat local HTTP check

```text
cart 30/30 first votes, 30/30 second votes, correct paired counts
drop 30/30 first votes, 30/30 second votes, correct paired counts
glide 30/30 first votes, 30/30 second votes, correct paired counts
Local server read p95 (ms), including HTTP and JSON 233 over 271 requests. Excludes polling delay.
```

## Town browser smoke check

```text
Additional JS bytes on entering map (decoded) 592724
Headless Chrome desktop observation { canvas: [ 818, 545 ], frames: 102, seconds: 3.4020999999940393 }
Town edition opens offline in 3D.
```

## Native Amplify adapter

```text
> galat-universe@0.4.0 build:amplify
> npm run offline && GALAT_AMPLIFY=1 next build


> galat-universe@0.4.0 offline
> node scripts/offline.mjs

▲ Next.js 16.5.3 (Turbopack)
  Applying modifyConfig from amplify-nextjs-adapter
✓ Running next.config.mjs took 156ms

  Creating an optimized production build ...
✓ Compiled successfully in 2.1s
  Running TypeScript ...
  Finished TypeScript in 2.9s ...
  Collecting page data using 6 workers ...
  Generating static pages using 6 workers (0/5) ...
  Generating static pages using 6 workers (1/5) 
  Generating static pages using 6 workers (2/5) 
  Generating static pages using 6 workers (3/5) 
✓ Generating static pages using 6 workers (5/5) in 260ms
  Finalizing page optimization ...
  Running onBuildComplete from amplify-nextjs-adapter
[nextjs] Build complete. Next.js 16.5.3, build ID: d6vaVRx2sBXkKWQsV5Olf
[nextjs] Accepted native server trace at <project>/.next/next-server.js.nft.json.
[nextjs] Validating source filepaths...
[nextjs] Processing static assets...
[nextjs] Copied 27 static asset(s) to <project>/.amplify/static
[nextjs] Copied public/ assets to <project>/.amplify/static
[nextjs] Generating compute bundle...
[nextjs] Compute bundle generated at <project>/.amplify/compute/default
[nextjs] Validating compute entrypoint closure...
[nextjs] Validating bundle sizes...
[nextjs] Generating hosting manifest...
[nextjs] Validating output filepaths...
[nextjs] Build complete. Amplify deployment artifacts ready at <project>/.amplify

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/classroom
└ ○ /classroom


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

