# Video check · Field guide

Open **Video check** in the menu. From a classroom, choose the station and hit the brakes after the first reveal. The teacher can open it in a separate tab while the room stays available. Project that tab for the class. No video or measurements are transmitted to students.

## One-minute walkthrough

1. Choose **Cart keeps going**. Reveal both predictions. The two paths coincide, so the experiment cannot distinguish the rules.
2. Choose **Cart brakes** and reveal again. Open **All the measurements**, select frame 18, then **Show me the clearest moment**. The gap between model predictions reaches 1.5 m at frame 42. Look at how this compares with the estimated tolerance.
3. Switch back to the room and open the second vote. Ask what force would have to act on the ball to make it slow down with the cart.

Both examples are simulated. They teach the comparison method. They provide no independent evidence for a physical law.

## Rehearse the importer with the included MP4

The clip in tests/fixtures/practice.mp4 is a silent, explicitly labeled synthetic example rendered from our own illustration. Regenerate it from the project with `npm run offline` and `node scripts/fixture.mjs` using Chrome and ffmpeg. Rehearsal requires no camera or network.

* Use **Use my video**. Under **Settings**, choose 30 pictures a second, 100 cm and a plausible marking error in original pixels. At F0 mark the 0 m and 1 m ruler ticks, then the white target in the middle of the cart.
* Advance to F12. Mark the same white target and then the centre of the yellow ball. This defines the initial offset between the ball and the tracked feature.
* At F18, F24, F30, F36 and F42 mark the cart and then the ball. **Find them for me** uses the release image as a template. Check both circles carefully before accepting them. If either is off, mark both manually. Undo works one point at a time.
* Reveal the predictions. Select a row to inspect a frame. Export the data as JSON. The report identifies an imported file as local-video. This denotes its input channel only. If you imported the practice clip, the resulting data are still synthetic.

## Recording an independent trial

Film a tabletop cart side-on with a fixed, level camera. Keep the camera still throughout. Include a horizontal ruler in the plane of motion. Choose a high-contrast cart marker and a soft, brightly coloured ball. Avoid filming people or identifying details. Retain only footage you have permission to use.

Record a steady run long enough to estimate the cart speed precisely. Toss the ball straight up relative to the cart. Choose a clear release frame. In one trial keep moving at constant speed. In another slow the cart while the ball is still airborne. Keep the ball in view until it returns to release height. Avoid moving the camera, tilted throws and strings. Record the actual constant frame rate and use the playback rate for unmodified footage. Edited slow motion, variable-rate capture and imprecise seeking can distort speed estimates.

For each clip, sample at least three distinct times, including two late frames. Mark the ball only while it is freely moving. Keep predictions hidden until marking is complete. Estimate pixel precision by marking the same object several times. Repeat with different trials. Record failed or ambiguous trials too.

## Interpretation

The comparison uses horizontal positions. Both displayed paths use the measured vertical coordinates, joined by straight lines. A path between marks is only a visual guide. The pre-release cart displacement divided by elapsed time estimates the initial speed. A extrapolates this speed from the ball centre at release. B uses the cart position in each sample plus the original horizontal offset. The ruler converts pixels to metres.

Each observation supplies an absolute horizontal error for A and B. Scores are root mean square errors over all marked samples. Ruler calibration, camera tilt, lens distortion, occlusion and accidental spin can influence the outcome. The pixel error setting represents a per-mark allowance. The timing estimate assumes half a frame of rounding at each end of a time interval.

For pixel allowance e, pre-launch span N frames, measured speed v pixels per frame and a sample k frames after release, the speed allowance is (2e + |v|)/(N − 1). The residual allowances are 2e + |v| + (k + 1) times the speed allowance for A, and 4e for B. These are working tolerances, not statistical confidence intervals. The clearest frame maximizes the distance between predictions after subtracting both allowances.

Only report a fit when the initial displacement exceeds twice the pixel allowance, at least three samples are present, two or more prediction gaps exceed the combined tolerances, and one theory stays within its allowance on every sample. Otherwise the result is inconclusive. A classroom vote or a perfect rehearsal fit does not establish experimental validity.

## Data handling

Selecting a clip uses a browser object URL. A reduced-size reference image is held in memory for optional appearance matching. Only the app shell is cached when offline saving is requested. Exported JSON includes marks, source type, estimated tolerances and predictions. Camera footage, filenames and participant names are excluded. Removing a clip or leaving the tool clears the working measurement session. Save the report before leaving.
