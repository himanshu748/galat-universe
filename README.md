# Galat Universe · Navgaon

Two students predict the same catch with different explanations. Which experiment tells them apart? This bilingual physics lab runs in English and Hindi. It includes a guided lesson, three simulations, a teacher-led classroom and a local video measurement tool. Learners need no account, name or camera. Hosting on AWS requires a verified email account.

[Visit Navgaon](https://preview-wyu3--galat-universe.amplify.app/) · [Play the lesson](https://preview-wyu3--galat-universe.amplify.app/#lab) · [Explore 3D Navgaon](https://preview-wyu3--galat-universe.amplify.app/#navgaon) · [Open a classroom](https://preview-wyu3--galat-universe.amplify.app/classroom)

![Galat Universe and its three playable landmarks](docs/navgaon-home.webp)

Start with the floating village. Select Navgaon Station, Cricket Lane or the Courtyard to test an idea. Completed experiments leave a stamp on the map in this browser. Try **Hit the brakes** on the homepage and watch two predictions that once agreed land 1.5 metres apart. Open **Reality Check** to compare the models against synthetic examples or a video on your own device.

## Open the AWS preview

Use **Create teacher account**, verify your email and sign in to host. You can resume up to three simultaneous rooms across devices. Try [the solo lesson](https://preview-wyu3--galat-universe.amplify.app/#lab) or [the classroom](https://preview-wyu3--galat-universe.amplify.app/classroom). Follow the [cross-device guide](docs/preview.md) to project the invitation, join by phone and run the optional cloud checks. The desktop and mobile layouts share a bilingual navigation bar. Select the expand icon on the guided experiment or **Enlarge** below the classroom QR code. Escape returns to the original view.

The village panorama, activity illustrations and station backdrop were generated for this project. The homepage uses locally hosted Fraunces under the SIL Open Font License in public/fraunces-license.txt. The overlaid paths, cart and ball use the model in lib/physics.ts. The design includes Plus Jakarta Sans and Lucide icons with licence notices in public and in both standalone exports.

## Play locally

Use Node.js 24 and npm in a POSIX shell. From the extracted project folder run the following commands.

```sh
npm ci
npm run build
npm run classroom
```

Open [the classroom](http://127.0.0.1:34765/classroom), [the homepage](http://127.0.0.1:34765/) or [the solo lesson](http://127.0.0.1:34765/#lab). Local classroom mode runs one in-memory PostgreSQL database with PGlite per Next server process. Rooms disappear on process exit. Leave AMPLIFY_BACKEND_URL unset for this mode. This explicit local demonstration uses browser-only teacher controls. Do not enable it on hosted deployments. The server listens on loopback so other phones cannot reach its QR links. Keep this mode local. For development with hot reload, use `GU_LOCAL_CLASS=1 npm run dev`.

1. Choose **Create classroom**. Invite a learner with **Student tab** on the same device. For more learners use independent browser profiles. Tabs sharing a profile share one learner seat per classroom. The teacher has separate controls.
2. Click **Join class** in the learner tab. In the teacher tab, choose a lab and open voting. Send a vote in each learner session. Keep the teacher's original browser and URL for rejoining.
3. Lock and reveal the class predictions. Choose a control and then a distinguishing experiment, such as braking. Students see the shared condition and can replay it locally. Votes are private until reveal. All totals are counts of seats, not verified people.
4. Open the second vote and reveal results. The two galaxies compare matched pairs only. Unpaired responses are excluded. Pick a lab for the next round, or end the class and delete votes.
5. If the browser was closed, revisit the same link in the same profile and use Join class again. If a session has expired, start a fresh class.

## Explore 3D Navgaon

Open [the interactive town](http://127.0.0.1:34765/#navgaon) or open `out/Navgaon-3D.html` directly after building. The [teacher walkthrough](docs/navgaon.md) explains each experiment. Three.js renders an original miniature village. Use the illustrated 2D alternative on low-power devices. The same shared clock and three gravity presets drive both views. Stamps are browser-local. Dr Tara is a written bilingual guide with three prediction questions, with no external AI calls.

The town opens from the homepage or guided lesson. Focus a place and use Enter lab to test competing explanations. Return via the 3D Navgaon link to see your progress. Refreshing a lab challenge preserves its preset. The map challenge and stamp count are independent of live classroom voting.

## Reality Check

Open [the video lab](http://127.0.0.1:34765/#reality). Compare the two pre-marked synthetic examples or import a clip to calibrate, mark, compare and export measurements. The [field guide](docs/reality-check.md) includes the calibration procedure, assumptions, uncertainty calculation and a recording checklist. A silent synthetic MP4 is included for testing the importer. No real-world results have been recorded.

## Optional phone rehearsal

After building, run `npm run classroom:lan` only on a trusted private network. If there are multiple private interfaces, choose the address of the trusted Wi-Fi interface from the printed choices. Open the teacher URL printed by this command on the Mac. Learners on the same Wi-Fi can scan its QR code. The launcher binds that single address on port 34763. This is plain HTTP and accessible to other devices on that network. Use it with test data only, avoid public networks and stop the process with Ctrl+C when done. Guest Wi-Fi isolation or a firewall can block devices from reaching the Mac. This launch mode has not been tested with physical phones.

## Solo and offline

Use **Explore Navgaon** under the guided lesson to visit the courtyard or cricket lane. The town has three gravity settings. Challenge links encode the lab and preset, without the answer. Running `npm run offline` builds `out/Galat-Universe.html`. Open it in a JavaScript-enabled browser. The offline edition copies a fragment that can be appended to another copy of the file. Multiplayer requires a server. Use **Save solo labs offline** over HTTPS or on loopback to cache the single-file edition. Reopening the home page without a connection loads that edition, including Reality Check. Browser storage can be cleared or evicted. Keep a downloaded copy for longer-term use.

## Verify

Use Google Chrome. For bundled Chromium instead, run `npx playwright install chromium` and set `PW_CHANNEL=chromium` for the browser command. Keep port 34761 available. Run the checks in this order.

```sh
npm run typecheck
npm test
npm run offline
npm run build
npm run test:browser
node tests/teacher-flow.mjs
npm run build:amplify
```

With npm run classroom running locally on port 34765, `node scripts/class-check.mjs` exercises 30 simulated seats over all three labs and closes its test room. Do not run build commands while using the same build directory to host a session. See [build evidence](docs/build-evidence.md) and the [adult pilot guide](docs/pilot.md). No real learners are represented in test data.

## Design and limits

* The preview uses Amplify email and password sign-in, with verification required. The server reads an HTTP-only session cookie and checks the current verified user for every teacher operation. A digest of the stable user ID scopes ownership. The invitation is available through the owner’s room list. The server stores the invitation with the room so a teacher can resume on another device. A separate HTTP-only cookie identifies the learner seat. Teacher email stays in Auth, outside classroom tables. A verified email proves control of an inbox. There is no institutional vetting.
* The first migration defines the state machine. The next adds owner-scoped invitation lookup, the three-room cap, a cleanup function and a server-only dispatcher. Both migrations execute in order locally. Direct browser access to the tables and functions is denied. The Next server calls the Data API with Amplify role credentials. The API accepts no owner identifier from a browser.
* A visible tab polls every few seconds with backoff. Only the phase and experiment are shared. Advancing clears prior choices. Closing deletes the room and seats. Expired rooms cannot be used. EventBridge invokes an authenticated cleanup every six hours. Classroom activity also sweeps expired rows. The local demo has a one-minute timer. See [operations](docs/operations.md).
* lib/physics.ts and lib/labs.ts compute positions in metres and times in seconds. The station compares retained velocity with a made-up rule that follows the cart. The courtyard compares constant acceleration with an invented mass-dependent rule. The lane compares a fixed slowing rate with friction that can be removed. There is no air drag. The town's gravity affects the station and courtyard. Lane deceleration is specified directly. All scenes are predictions, with no independent video measurements.
* Classroom displays use anonymous aggregates. Very small groups can still infer answers from totals. Avoid sensitive questions. A new browser can create another seat. Neither headcount nor test votes are evidence of educational impact.

## Amplify handoff

The app is deployed to Amplify Gen 3 preview in us-east-1. Production remains untouched. The local native Next adapter writes .amplify/deployment-manifest.json. A package build does not deploy anything. With Docker and a compatible AWS CLI, use `aws amplifygen3 local run` from this project for local testing against the Amplify stack. Leave GU_LOCAL_CLASS unset. Verify email delivery, shared account allowances and real phone behavior before a public pilot. The local auth-flow test uses a simulated provider on 127.0.0.1 and requires ports 34768 and 34769. Review release, competition eligibility and licensing before publishing.

The offline export bundles React, React DOM, scheduler and Three.js licence notices. QR generation uses qrcode.react. Local classroom tests use PGlite. No pilot dataset, participant media or AWS credentials are included.
