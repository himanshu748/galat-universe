# Galat Universe · AWS preview

**30 December 2026 · v0.6.0 · Amplify Gen 3 · us-east-1**

[Open Galat Universe](https://preview-wyu3--galat-universe.amplify.app/) · [Skip to the lesson](https://preview-wyu3--galat-universe.amplify.app/#lab) · [Host or join](https://preview-wyu3--galat-universe.amplify.app/classroom) · [3D village](https://preview-wyu3--galat-universe.amplify.app/#navgaon) · [Video check](https://preview-wyu3--galat-universe.amplify.app/#reality) · [AWS deployment monitor](https://us-east-1.console.aws.amazon.com/amplifygen3/apps/galat-universe/deployments/preview/omnpmvtaoi)

## Take a quick tour

Type an idea on the home page or tap one of the three newspaper cards. Tap a landmark to test motion, mass or friction. **3D village** opens the village with a shared gravity control. Select the planet logo to return home. Open **Video check** to see how measurements separate two predictions. Sample evidence is simulated. You can also mark your own video locally.

For an offline class, download the standalone HTML. It opens directly in the cart puzzle and includes the village and video lab. Live voting requires internet access.

## Try a class on two devices

1. On a laptop, open **For classrooms**. Choose **Create teacher account** with an email you control and a password of 12–128 characters. Confirm the email, then choose **Sign in to start** and **Start a class**. Use **Enlarge** beneath the QR code to project it.
2. On a phone with internet access, scan the code and tap **Join class**. You can also send **Copy the link** privately to the learner and paste the complete link into the join form. Keep the part after the #. The teacher address is different. A shared network is unnecessary.
3. Wait for the joined count, close the QR view, leave Navgaon Station selected and choose **Start voting**. Pick a theory on the phone and submit it. An additional learner can join from a different browser profile. Tabs in one profile share a learner seat.
4. Select **Stop voting and show results**. Start faster to see the two predictions coincide. Then brake and watch the gap grow to 1.50 m. The teacher sets the experiment. Each device plays and scrubs its own animation.
5. Open the second vote and submit a second response. Reveal the results. Only seats that voted twice count toward the comparison. Choose a different lab to begin another round.
6. Finish with **End class** and **Yes, end it and delete the votes**. This removes the room and its seats. No learner accounts are required. Anyone with the learner invite can take a seat, so share it privately.

**Rejoining.** Learners return to the original invitation in the same browser profile. Teachers can sign in on another device and pick a class from **Your classrooms**. Each class lasts 90 minutes from creation. Signing out leaves the class active. Closing it deletes it. Use **Forgot password?** on the sign-in form to request a reset link. On shared computers, sign out and close the browser when finished.

## Expiry and data

After 90 minutes the database stops accepting actions. The next classroom operation can clear expired rows. An independent EventBridge rule also runs at 04:43, 10:43, 16:43 and 22:43 IST, even without visitors. The database checks its own clock. Each successful sweep removes expired rooms, invitations and associated votes from the active database. Account records, platform logs and database backups follow separate lifecycles. Use **End class** for immediate removal. Outages can delay a sweep.

## Rehearsal boundaries

This preview is open to teachers with verified email accounts. A teacher may have three active classrooms. The 60-seat limit is a design cap. The 30-seat exercise ran locally. Try a physical phone and real network conditions before a pilot. An invite can be reused by other browsers, so do not publish it. Small groups can infer individual responses from totals. Avoid sensitive questions.

## Reproduce the cloud checks

From the source directory use Node 24, Chrome and the commands below. The two scripts use this project's HTTPS preview, create disposable rooms and close them. Use them only for an authorized preview rehearsal. Use an existing verified test teacher with no active rooms. The Python launcher reads credentials interactively and passes them to the test scripts through standard input. No AWS credentials are needed to play.

```sh
npm ci
npm ci --prefix tests/preview
npx playwright install webkit
python3 tests/preview/rehearse.py
```

The first script checks a cart vote alongside an independent courtyard lobby. The second opens three browser processes, decodes the QR screenshot, uses both join methods, submits two sets of votes and checks reload, network recovery, lab changes and dismissal. It saves only result screens in test-results. To use Chrome for all three processes, set CHROME_ONLY=1 when launching the script.

No production promotion or competition submission occurred. Check the account plan and shared allowances in AWS before broader distribution. Neither costs nor remaining usage headroom were verified.
