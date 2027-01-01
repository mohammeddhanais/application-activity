# Application Activity

**An unofficial prototype of one change to Handshake's My jobs page.** It shows students what has happened to each application, how long that employer usually takes, and what to do next.

Built for the "Build Your Take on a Handshake Feature" project. All students, recruiters, companies, jobs and numbers are made up. Not made or endorsed by Handshake.

**Live:** https://mohammeddhanais.github.io/application-activity/

![My jobs with the new Activity column and detail panel](docs/screenshot.png)

## The problem

You applied three weeks ago. The page says "Applied". Has anyone looked at it?

Handshake's help center says [Applied](https://support.joinhandshake.com/hc/en-us/articles/115000757708-Definitions-Application-Statuses) covers both cases: waiting for review, and already reviewed. So students can't tell whether to wait, follow up or move on.

## What it does

- **Activity column:** the last thing that happened, and how your wait compares with that employer's usual reply time.
- **Detail panel:** one next step, a reply-time chart and a dated timeline.
- **Actions that work:** write a follow-up, set a reminder, or stop waiting.

Try this: select **Show them**, open **Fernhill Robotics**, then **Write to Dana** and send the message. The row, timeline and next step all change.

The bar at the top previews the first-visit and loading-error states. **Reset** undoes your changes.

## Run it

Double-click `index.html`. There is nothing to install.

To run the tests, use Node 20 or later:

```
npm test
```

## How the advice is decided

| Situation | Next step |
| --- | --- |
| Still within the employer's usual reply time | Wait, with a date |
| Past the usual time | Send one follow-up |
| Followed up less than a week ago | Give them the week |
| Followed up, no reply after a week | Move on |
| Job closed a week ago with no decision | Move on, or ask |
| Applied on the company's own site | Check there, because Handshake can't see it |

"Usual" is the day by which 80% of the employer's past replies had arrived. With fewer than 5 past replies, the page says so and uses a general 14-day wait.

## One code choice, and why

All the advice comes from one pure function, `describe(app, today)` in `js/status.js`. It takes the raw events and returns the fact, the tone and the next step. Nothing it works out is stored.

That means the table, notice, filter and panel cannot disagree with each other. Because `today` is passed in, the tests can check exact edges, such as the last day to wait and the first day to follow up. The cost is that the result is recalculated on every render. That is fine for a list this size, and a real version would do it on the server.

| File | Job |
| --- | --- |
| `js/data.js` | Made-up applications |
| `js/status.js` | Rules for activity and next steps |
| `js/store.js` | Fake server, plus your actions saved in the browser |
| `js/views.js` | HTML for each part of the page |
| `js/app.js` | Page state and clicks |

## How I used AI

**Tool:** Claude. Claude suggested this problem as an example, and I picked it. Claude then checked Handshake's help center for what already exists, wrote the code, tests and interface text, and drafted this README.

**Rules for working with the agent:**

- Check what Handshake already does before building.
- Use invented data only, and no Handshake account or logo.
- Keep the rules separate from the page, and test them.
- Click through the real page before calling it done.

**One AI output I kept, changed or threw out:** I kept Claude's rule of suggesting only one follow-up. Repeated messages could annoy a recruiter and hurt the student.

## Assumptions

- Handshake can record when an employer opens an application. This prototype fakes that data.
- Employers would accept students seeing that it was opened. The page never says who opened it. This is the biggest open question, and I would test it with employers first.
- Past reply times can hint at future ones. They only cover applicants who got a reply, so the panel also shows how many did.
- The job has a named contact who can receive a message.

## How I'd tell whether it works

Compare students who have the Activity column with students who don't:

- Do more of them follow up once, after the usual reply time, instead of too early or never?
- Do they keep applying elsewhere while they wait?
- Do employers get more unhelpful messages? If so, the advice needs changing.

## Credits

Font: [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), under the SIL Open Font License (`fonts/OFL-LICENSE.txt`).
