# Galat Universe handoff

Check `git status -sb` and the current branch before editing. Both editions share the physics lab, live classroom and artwork. This private repository has two working branches.

- `main` contains the AWS Amplify Gen 3 entry. Its [preview](https://preview-wyu3--galat-universe.amplify.app) runs in us-east-1.
- `feat/navgaon-last-train` adds the Meshy game at `/quest`. Use `npm run quest` to build `out/The-Last-Train.html`. See `docs/last-train.md` on that branch. Merging the game into main would also put it in the AWS preview on the next deployment.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `GU_LOCAL_CLASS=1 npm run dev`. Local classroom mode uses a temporary in-memory database. Keep that flag local. For an accurate release check stop the development server and run these commands with Google Chrome installed.

```sh
npm test
npm run build
npm run typecheck
npm run test:browser
node tests/teacher-flow.mjs
```

The browser suites start their own servers on 34761, 34768 and 34769. The teacher test uses local fixtures. No AWS credentials or real accounts are required. Build before browser tests so the offline HTML files and Next.js production bundle are current.

## Where to work

- `app/Landing.tsx` and `app/landing.css` implement the web homepage. `app/Universe.tsx` routes the guided lab, 3D village and Reality Check by hash. Preserve English and Hindi, reduced motion, and the standalone editions in `scripts/offline.mjs`.
- `app/galat/` is the wrong-answer universe. Laws, newspaper numbers and the sentence matcher are in `lib/galat.ts`; the bilingual stories and the saved picture are in `app/galat/stories.ts`. `app/navgaon/model.ts` draws the consequences when `Controls.world` is set.
- The physics models live under `lib/`. `app/navgaon/` owns the village and the game branch adds `app/quest/`. Check motion and replay with the same model inputs.
- `app/classroom/` and `app/api/` own live rooms and teacher sessions. Read `docs/operations.md` before changing auth or expiry. Add a new migration for schema changes. Existing migrations are applied. Keep secrets, join links and teacher URLs out of commits and logs.
- `docs/preview.md` covers the real cross-device rehearsal. Live email delivery and physical phone testing are separate from the automated checks.

## Delivery

[Verify and deliver](https://github.com/himanshu748/galat-universe/actions/workflows/verify-and-deliver.yml) checks pushes and pull requests and saves the tested offline HTML files as a private artifact for 14 days. A manual run is available from Actions.

After checks pass, only a push or manual run on the current main commit is eligible for the Amplify preview job. That job requires the repository variable `GALAT_PREVIEW_ROLE_ARN` and its AWS OIDC role. A skipped deploy is not a release. Check the job summary and deployment log. Production and competition submission are outside this workflow.
