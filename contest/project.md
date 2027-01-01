# Contest project, field by field

**Title**

```text
Galat Universe: what if your wrong answer were right?
```

**Description** (the limit is 512 characters)

```text
Galat is Hindi for wrong. Say what you believe about motion, in English, Hindi or Hinglish. A 3D Indian village starts obeying your law. Its newspaper reports the damage, then your law goes on trial. Teachers can run it as a live class where learners vote in private from any phone, with no account.
```

**Repository**

```text
https://github.com/himanshu748/galat-universe
```

**Live demo**

```text
https://preview-wyu3--galat-universe.amplify.app/
```

**Notebook:** leave it empty.

**Cover:** `pictures/picture-1-cover.jpg`

**Tags:** `social-good` first. It is the contest category and no other category tag should be added. Then `aws-amplify`, `education`, `postgresql`.

**Body:** replace `PUT_THE_ARTICLE_LINK_HERE` with the address of the published article.

```markdown
**Category:** Social good · #social-good

In a physics class, a wrong answer usually gets a red cross and the wrong idea stays where it was. Galat Universe takes the wrong idea seriously instead. You say what you believe and a small Indian village starts running on your physics.

## Try it in two minutes

1. Open the [live app](https://preview-wyu3--galat-universe.amplify.app/#galat) and type "heavier things fall faster".
2. Watch the orange ball follow your law while the blue one follows ours. An elephant hits the school courtyard at 620 m/s.
3. Read the front page of The Navgaon Times, then put your law on trial.
4. Run a [practice class](https://preview-wyu3--galat-universe.amplify.app/classroom) with 11 simulated learners. It needs no account.

## Who it helps

It is for a teacher with one projector and learners with whatever phones they have. Learners vote in private, watch the test together and vote again, so the teacher sees how many minds changed. It works in English and Hindi. The solo labs also run offline from one HTML file. I haven't tried it with real students yet. The repository has a 12-minute pilot plan for that.

## How it uses Amplify

- One Next.js app on Amplify Gen 3, built with the Amplify skill from the AWS Agent Toolkit. [Here is the install log](https://github.com/himanshu748/galat-universe/blob/main/docs/build-evidence.md#agent-toolkit-install).
- The whole class is a state machine inside one Postgres function, so votes can't leak before the reveal.
- Browsers have no database access. Only the server calls the functions, with its Amplify role.
- Amplify sign-in is for teachers only. EventBridge clears finished rooms every six hours.
- It runs on the Basic plan, which costs $0 a month.

## Links

- **Article:** PUT_THE_ARTICLE_LINK_HERE
- **Demo video (2:09):** https://youtu.be/aodKg5NeWPU
- **Live app:** https://preview-wyu3--galat-universe.amplify.app/
- **Code (MIT):** https://github.com/himanshu748/galat-universe
```
