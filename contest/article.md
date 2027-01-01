**Category:** Social good · #social-good

In a physics class, a wrong answer usually gets a red cross. Then everyone moves on and the wrong idea stays where it was.

There is some evidence for that. [One study](https://arxiv.org/abs/2106.02251) gave 600 engineering students in Chile a standard test on forces and motion at the start of term. In each course, it found no relevant difference between the most common wrong ideas of students on their first attempt and students on their third or later. Only 55 of the 600 had come back that many times, so I read it as a hint and not as proof.

So I built **Galat Universe**. *Galat* is Hindi for *wrong*. You say what you believe. A small Indian village called Navgaon then starts running on your physics.

## What it does

![The My universe page with the law "heavier things fall faster" switched on. An orange ball drops ahead of a blue one and an elephant has landed in the courtyard](pictures/picture-2.png)

*Orange follows your law. Blue follows ours.*

Type "heavier things fall faster", in English, Hindi or Hinglish. That becomes the law. In the 3D village your ball drops in orange while ours drops beside it in blue. An elephant on the school roof hits the courtyard at 620 m/s, almost twice the speed of sound.

Then the morning paper arrives. *The Navgaon Times* reports the damage. Its numbers come from your law. If things stop unless you push them, the Moon runs out of speed in 17 minutes. If things drop straight down when you let go, a boy who hops in Lucknow lands 205 metres to the west, because the Earth moved on without him.

![The front page of The Navgaon Times. Headline: Elephant breaks the sound barrier](pictures/picture-3.png)

*You can save the front page and send it to a friend.*

After the joke comes the serious part. Your law goes on trial. You see who believed it before you (Aristotle, often), where it contradicts itself and the experiment that settled it. You keep your law or you change your mind. The app counts how many people did which.

## Where the big numbers come from

A wrong idea is usually vague. "Heavier falls faster" doesn't say how much faster, so I had to turn each idea into an exact rule. The arithmetic is real. The rules are my choice and there is no air in any of them.

- **Elephant, 620 m/s:** a 4,000 kg elephant drops 4.9 metres. My rule is that twice the mass means twice the acceleration, with 1 kg falling the normal way. In our universe the same fall ends at 9.8 m/s.
- **Boy in Lucknow, 205 metres:** he hops 30 cm, so he is off the ground for about half a second. The ground there moves east at about 415 m/s as the Earth turns.
- **Moon, 17 minutes:** it starts at its real speed of about 1,022 m/s. My rule is that everything loses 1 m/s every second. Pick a gentler rate and the Moon lasts longer, but it still stops.

Real air matters too. A brick does beat a leaf to the ground outside, because air slows the leaf far more. The app leaves air out so you can test the idea about weight on its own.

![The whole village of Navgaon with its station, school, cricket lane and train](pictures/picture-4.png)

*Navgaon, with all three wrong laws switched on.*

## Who it is for

I made it for a teacher with one projector and a room full of whatever phones the students have. It works in English and Hindi. Learners never make an account. The solo labs also come as a single HTML file that runs with no internet.

The live classroom is the part I care about most. Students scan a QR code and vote in private. The class watches the test together and votes again. The result shows how many minds changed, which tells a teacher far more than a show of hands.

You can try it without a class. **Practice class** gives you 11 simulated learners, clearly labelled. You can join from your own phone.

![Results of a practice class. The first vote was 4 for A and 7 for B. After the test it was 9 and 2](pictures/picture-5.png)

*A practice class with 11 simulated learners. Five of them changed their vote after the test. They follow a fixed script, so this shows how the tool works, not how real students behave.*

## How I built it on Amplify

I installed the AWS Amplify skill from the AWS Agent Toolkit and let it guide the setup, the migrations and the deploys. The whole app is one Next.js project on Amplify Gen 3.

- **Postgres runs the classroom.** The class is a state machine inside one SQL function. A student can't see early votes because the function never returns them before the reveal.
- **Browsers can't touch the database.** Row level security is on and there are no grants. Only the server calls the functions, using its Amplify role.
- **Sign-in is for teachers only.** Learners get an anonymous seat. Rooms delete themselves.
- **EventBridge** clears finished rooms every six hours. **GitHub Actions** deploys with short-lived credentials.

There is no AI model behind the laws. Three small equations and a word matcher run on the device, so the app answers instantly and works offline.

## The aha moment

At first the app only compared two theories side by side. It was correct and a bit polite. The headline asked what would happen if your wrong answer were right, but the app never let you find out.

The change came from noticing that a wrong law is still a law. It has an equation, so it makes predictions. You can follow those predictions somewhere ridiculous. The elephant isn't decoration. It is what `a = g × mass` says when you take it seriously, with the mass in kilograms.

## A tip for other builders

Write your Postgres logic as plain SQL migrations and run them in [PGlite](https://pglite.dev) for tests. When Docker couldn't pull the backend image on my machine, PGlite ran the exact same migration files in memory. My tests now play a 30-student class in a few seconds. The same files went to Amplify unchanged.

## What I learned and what I'd do differently

- **Put the best part before the sign-in.** My classroom sat behind a teacher account, so most visitors would never have seen it. The practice class should have come first.
- **Test the boring adapter early.** The standalone adapter command stalled on my laptop. Moving to the native Next.js adapter fixed it. I'd start there next time.
- **Take it to a real classroom sooner.** I haven't run it with real students yet. The repo has a 12-minute pilot plan. That is my next step.

## What it costs to run

The app runs on Amplify's [Basic plan](https://aws.amazon.com/amplify/pricing/), which costs $0 a month. It includes hosting, a PostgreSQL database and sign-in, each with a monthly allowance. If the app uses one up, AWS pauses that part until the next month instead of sending a bill.

For a classroom the allowance to watch is the database: 100 BCU-hours a month. At its smallest size that is about 200 hours awake. It goes to sleep after five minutes with no traffic.

One piece sits outside the plan. EventBridge calls the cleanup four times a day. AWS charges $0.20 for a million of those calls. Mine come to about 120 a month, far less than one cent.

## Try it

- **Live app:** https://preview-wyu3--galat-universe.amplify.app/
- **Code (MIT):** https://github.com/himanshu748/galat-universe
- **Demo video (2:09):** https://youtu.be/aodKg5NeWPU

Bring your best wrong answer.
