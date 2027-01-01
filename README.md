# Galat Universe

**What if your wrong answer were right?** *Galat* is Hindi for *wrong*. Say what you believe about motion, in English, Hindi or Hinglish. A 3D Indian village starts obeying your law, tomorrow's newspaper reports the damage, and then you put your law on trial.

[**Open the live app**](https://preview-wyu3--galat-universe.amplify.app/) · [Make a wrong answer the law](https://preview-wyu3--galat-universe.amplify.app/#galat) · [Run a practice class, no account](https://preview-wyu3--galat-universe.amplify.app/classroom)

![An elephant lands in the school courtyard of a universe where heavier things fall faster](docs/universe.webp)

## Why it exists

Physics lessons usually mark a wrong idea with a cross and move on. The idea stays. [One study](https://arxiv.org/abs/2106.02251) of 600 engineering students in Chile found no relevant difference between the most common wrong ideas of people taking a course for the first time and people on their third or later attempt.

Galat Universe takes the wrong idea seriously instead. If heavier things really fell faster, a 4,000 kg elephant stepping off a school roof would break the sound barrier. Living in that world for a minute shows a learner where the idea breaks, which a red cross never does.

It is built for a teacher with one projector and learners with whatever phones they have. It works in two languages, asks learners for no account and has an offline edition in a single HTML file.

## What you can do

| | |
|---|---|
| **Try your idea** | Turn up to three everyday wrong ideas into laws. Eight universes, each with its own link, village scene and front page you can save as a picture. |
| **Trial** | See who believed it before you, where the law contradicts itself and the experiment that settled it. Then keep your law or change your mind. |
| **Cart puzzle** | Two theories explain the same catch. Find the test that tells them apart. |
| **3D village** | One clock and one gravity setting run three experiments. |
| **Video check** | Track a ball frame by frame in your own video. The clip never leaves your device. |
| **For classrooms** | Join by QR code, vote in private, test together, vote again, see how many changed. |
| **Practice class** | The same classroom with 11 labelled, simulated learners. No account needed. |

## How it uses AWS Amplify

```mermaid
flowchart LR
  B[Browser<br/>Next.js + Three.js] -->|classroom, atlas| S[Next.js server<br/>Amplify compute]
  B -->|offline| O[Single-file edition]
  S -->|role credentials, RPC only| P[(Amplify Postgres<br/>state machine + totals)]
  S --> A[Amplify sign-in<br/>teachers only]
  E[EventBridge, every 6 h] -->|signed call| S
  G[GitHub Actions + OIDC] -->|aws amplifygen3 deploy| S
```

* **The classroom is a state machine inside Postgres.** One transaction moves the whole class. Votes stay hidden until the teacher reveals them because the function never returns them.
* **Browsers have no database access at all.** Row level security is on with no grants. The server calls a few functions with the Amplify role.
* **The atlas stores six numbers.** For each wrong idea it counts how many people kept it and how many changed their mind. There is no row per person.
* **The laws run on the device.** No AI service is called. [`lib/galat.ts`](lib/galat.ts) holds the laws, the newspaper's numbers and the sentence matcher, and [`tests/galat.test.mjs`](tests/galat.test.mjs) checks them.

The app was built with the AWS Amplify skill from the AWS Agent Toolkit. The [build record](docs/build-evidence.md) has the install log, migrations and deployments. It runs on the Amplify Basic plan, which has no monthly price.

## Run it

You need Node.js 24 and npm. No AWS account is needed, because local mode uses an in-memory Postgres.

```sh
npm ci
npm run build
npm run classroom
```

Open <http://127.0.0.1:34765>. For hot reload use `GU_LOCAL_CLASS=1 npm run dev`.

```sh
npm test                    # physics, newspaper numbers, SQL
npm run typecheck
npm run test:browser        # Chrome, 25 scenarios
node tests/teacher-flow.mjs # sign-in and room ownership against a local fixture
```

To deploy your own copy, install the AWS CLI and run `aws amplifygen3 deploy`. Migrations apply on their own. The [full guide](docs/guide.md) covers phones on local Wi-Fi, the offline edition, expiry and design limits.

## Honest limits

* No air resistance anywhere. The newspaper's people and elephant are invented. Its numbers are not.
* The atlas counts browsers, not verified people. Someone who clears cookies can answer twice.
* The app has not been tested in a real classroom yet. The [pilot plan](docs/pilot.md) says how we would do it.

## Licence

Code is [MIT](LICENSE). The village art was generated for this project. Fraunces, Plus Jakarta Sans, Lucide, React and Three.js keep their own licences, which ship with the app and the offline edition.
