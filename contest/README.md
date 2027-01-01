# Entry pack: AWS Amplify Your Ideas

Everything needed to publish the article and submit Galat Universe. The contest closes on **January 15, 2027 at 11:59 PM PT** (January 16, 1:29 PM IST).

Nothing in this folder is part of the app. Keep this branch unmerged, because a push to `main` redeploys the live site that judges open.

| File | What it is |
|---|---|
| [article.md](article.md) | The article body, ready to paste |
| [project.md](project.md) | Every field of the contest project |
| [pictures/](pictures) | The cover and the four article pictures, numbered in order |
| [captions.srt](captions.srt) | Captions for the demo video (optional) |

## 1. Publish the article

Sign in at https://builder.aws.com with the profile that already joined the contest. Choose **+**, then **Create article**.

**Title**

```text
What if your wrong answer were right? I built a village that obeys it
```

**Description**

```text
Tell Galat Universe a wrong idea about physics and a small Indian village starts obeying it. Then your law goes on trial. Here is how I built it on AWS Amplify, what surprised me and what it costs to run.
```

**Cover:** `pictures/picture-1-cover.jpg`

**Tags:** `social-good`, `aws-amplify`, `hackathon`, `education`, `postgresql`. Keep `social-good` whatever else the editor offers, because it is the contest category.

**Body:** paste the raw text of [article.md](article.md). Where the text shows `![...](pictures/picture-N.png)`, remove that line and upload the picture there. The words in the square brackets are its alt text.

Before publishing, open the preview and check that:

- no `##`, `**` or `![` shows as plain text
- pictures 2, 3, 4 and 5 are in that order
- the links open

Publishing runs an automatic check that can refuse a link it can't open. Copy the address of the published article.

## 2. Submit the project

Open the [contest page](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas-competition), go to **Your project** and choose **Start your project**. Fill it in from [project.md](project.md) and put the article's address in the one marked place.

**Publishing the project is the submission.** A draft does not count. It can still be edited until the contest closes. There is one entry per person.

Anything that asks the entrant to accept terms or confirm their age or country is for the entrant to answer.

## 3. Check it from outside

In a private window, open the article, the project, the live app, the repository and the video.

## What the rules ask for

| Rule | Where it is met |
|---|---|
| Amplify skill installed from the AWS Agent Toolkit and used | [Install log](../docs/build-evidence.md#agent-toolkit-install) |
| Web app live on Amplify, free tier | https://preview-wyu3--galat-universe.amplify.app/ on the Basic plan |
| Public GitHub repository with code and README | https://github.com/himanshu748/galat-universe |
| OSI approved licence | [MIT](../LICENSE) |
| Public video under 3 minutes that names the contest aloud, with `#AWSAmplifyCompetition` first in its description | https://youtu.be/aodKg5NeWPU (2:09) |
| Article of 500 words or more with overview, aha moment, tip, lessons, cost, category and links | [article.md](article.md) |
| One category tag | `#social-good` |
