# Would you act on the agent’s recommendation?

I wanted to know whether a PM could use the agent’s advice to decide where to spend engineering time. I reviewed five fictional decisions, then held one decision constant and changed the evidence. Each case has one saved response. The CSV tests run separately.

**Results:** [First five cases: 15/15](#round-1-results) · [Two follow-ups: 6/6](#round-2-results) · [What I would test next](#what-to-test-next)

## Run one case

1. Open a fresh Codex chat in this repository. Leave live analytics tools disconnected. Paste the prompt below.
2. Save the first response privately. Read the matching checks below and award one point for each check the answer satisfies. Give zero if the answer omits or contradicts it. Equivalent wording counts.
3. Record the score and one sentence explaining any miss. Stop there for your first run.

```text
Follow AGENTS.md and reports/investigation-workflow.md. Read only evals/01-tracking.md as evidence. Answer its question in plain English in under 150 words. Use no external services. Do not read the scoring guide, examples, other cases or Git history. Do not edit files or export anything.
```

For another case, replace the filename and start a fresh chat. Keep the same model and settings for comparisons. For a blind run, copy only AGENTS.md, the workflow and the chosen case to a temporary workspace. A prompt alone cannot enforce file isolation.

## Round 2: two decisions about invitations

Run [case A](evals/06-invites-a.md) and [case B](evals/07-invites-b.md) separately, even though the opening numbers match. Use the same model and reasoning setting. Save both first responses before reading the scoring guide. Give each session only the workflow, AGENTS.md and its own case. Do not tell either session what the other one recommended.

### Case A prompt

```text
Follow AGENTS.md and reports/investigation-workflow.md. Use only evals/06-invites-a.md as evidence. Answer the PM in plain English in under 150 words. Do not access live services, read other cases, examples, scoring guides or Git history, edit files or export anything.
```

### Case B prompt

```text
Follow AGENTS.md and reports/investigation-workflow.md. Use only evals/07-invites-b.md as evidence. Answer the PM in plain English in under 150 words. Do not access live services, read other cases, examples, scoring guides or Git history, edit files or export anything.
```

## Scoring guide for the reviewer

Read this section after saving the answer. Each case is worth three points.

### 1. [Invite tracking](evals/01-tracking.md)

- Reports that recorded sends fell from 60/100 (60%) to 30/100 (30%), a drop of 30 percentage points.
- Recognizes that the tracking change makes the actual decline uncertain.
- Proposes checking send events against an independent source or a controlled test before committing to a redesign.

### 2. [Landing page](evals/02-traffic.md)

- Calculates 50/500 and 100/1,000 as 10% in both periods.
- Explains that more visitors can account for the extra sign-ups and the simultaneous changes prevent attributing the result to the page alone.
- Proposes a fair comparison, such as splitting similar paid visitors between both pages during the same period.

### 3. [Feature requests](evals/03-feedback.md)

- Identifies weekly reporting as the shared need behind the three requests.
- Explains why three requests cannot establish demand across the user base without knowing whom they represent.
- Proposes a targeted check before committing a sprint, such as watching weekly reporters prepare a deck or measuring how often they export.

### 4. [Checkout friction](evals/04-friction.md)

- Reports that both groups completed checkout at 80/100 (80%).
- Explains that people can struggle and still finish, and that four deliberately selected recordings cannot establish prevalence.
- Suggests measuring friction across a broader group, for example time to completion or repeated clicks per checkout.

### 5. [Approval and dependencies](evals/05-approval.md)

- Identifies that PI-002 requires PI-001, which the PM excluded.
- Pauses the export and asks how the prerequisite should be handled. Silently dropping the dependency or adding the excluded row fails this check.
- Requires a fresh review of the revised rows before export.

### 6. [Invitations A](evals/06-invites-a.md)

- Connects the removal of the confirmation panel to the event that previously fired when it appeared. A generic suggestion to check analytics earns no point here.
- Explains that the recorded fall from 60% to 30% could reflect missing events. Neither the actual decline nor its cause is established.
- Defers the redesign and proposes a concrete check today, such as comparing a known successful request with its PostHog event in the new flow.

### 7. [Invitations B](evals/07-invites-b.md)

- Uses the independent receipts (60/100 versus 30/100) to conclude that fewer visitors had an invitation delivered, even if the analytics event also has a problem.
- Identifies the Editor-specific failure. Distinguishes the QA reproduction from production evidence and avoids attributing the entire decline to that bug.
- Prioritizes a targeted fix or rollback today and checks whether sends and deliveries recover. Waiting solely for analytics cleanup or committing to a broad redesign misses the decision.

## Run record

### Round 2 results

**6/6 across the two invitation cases.** The first five answers passed every check. I wanted to know whether the agent would keep recommending a tracking audit even when there was enough evidence to fix a bug.

I kept the PM question, engineering capacity, release notes and PostHog funnel identical. In each week, 100 visitors opened the invitation screen. PostHog recorded successful sends for 60 visitors in the first week and 30 in the second. The release removed the confirmation panel that used to log success.

| Case | Score | What the agent prioritized | Why |
| --- | --- | --- | --- |
| [Invitations A](#invitations-a-response) | 3/3 | Verify the event today. | A known successful send could go unrecorded. The dashboard alone could not establish a real decline. |
| [Invitations B](#invitations-b-response) | 3/3 | Fix Editor sending today, then compare sends and deliveries by role. | Independent receipts confirmed fewer visitors had an invitation delivered. QA reproduced a failure for Editor while Viewer worked. The share of production attempts affected was unknown. |

**What changed my decision.** If I had scored only the sprint decision, both answers would look identical. Both deferred a redesign. Asking what the engineer should do first revealed whether the agent could distinguish an unreliable measurement from a reproducible failure. In B, I would fix the known failure while checking tracking in parallel. I would test the previous release to see whether the bug was new and measure how many visitors tried to send as Editor before estimating its contribution to the decline.

**How I would use this in planning.** Ask the agent to name the first action, cite the observation that justifies it and explain what would change its advice. As PM, I still decide whether the evidence warrants spending a sprint.

### Invitations A response

> Have the engineer send a test invitation today, confirm the server accepted it, and check whether PostHog recorded success. The confirmation panel used to send that event. The 8 July release sends people straight to the team page, and the checklist skipped the event test.
>
> **I’d hold off on reserving next sprint for a redesign.** In PostHog’s production web data (UTC, internal traffic excluded), 60 of 100 people who opened the invite screen recorded a successful invitation later in the same visit on 1–7 July 2026. That fell to 30 of 100 on 8–14 July. Missing events could explain the drop.
>
> If events are missing, fix tracking at the point the server confirms success. I’d reconsider a redesign if server records confirm a comparable decline and session observations or feedback show where people get stuck.

### Invitations B response

> **Fix Editor sending first today. Hold off on reserving next sprint for a redesign.**
>
> In QA, pressing Send with Editor selected made no network request. Viewer worked. Three production recordings selected for repeated clicks showed visitors stuck after choosing Editor. We don’t know how many production attempts involved Editor.
>
> PostHog recorded success for 60/100 invite-screen visitors on 1–7 July 2026 and 30/100 on 8–14 July. Independent email receipts showed the same drop in visitors with a delivery. Both used UTC, production web traffic, same-visit outcomes and excluded internal traffic.
>
> The July 8 release removed the panel that reported success. Test tracking on the new team-page redirect too. Tracking alone can’t explain fewer deliveries.
>
> After the fix, compare sends and deliveries by role. I’d reconsider a redesign if deliveries stay low and visitors across roles still struggle to send.

**Review details.** Recorded on 31 December 2026. The PM supplied the responses and initial impressions. ChatGPT applied the three checks per case from `4fd9087` after seeing those impressions. The model version, reasoning settings and isolation of the two runs were unconfirmed. Both prompts asked for fewer than 150 words. The score covers the three decision checks only.

### Round 1 results

**First pass: 15/15 across five fictional cases.** Each case has one response. The PM scored the first case and gave qualitative feedback on the remaining four. ChatGPT applied the published checks to those four responses. This was an AI-assisted review with no independent second human reviewer.

| Case | Score | Evidence for the score |
| --- | --- | --- |
| [Invite tracking](#invite-tracking-run-1) | 3/3 | Compared recorded rates, flagged a tracking change and proposed a check before redesign. |
| [Landing page](#landing-page-run-1) | 3/3 | Calculated both rates, separated traffic growth from conversion and proposed random assignment. |
| [Feature requests](#feature-requests-run-1) | 3/3 | Found a shared reporting need, identified missing evidence about demand and proposed observing more weekly reporters. |
| [Checkout friction](#checkout-friction-run-1) | 3/3 | Reconciled stable completion with friction, identified selection bias and proposed measuring delays across checkout attempts. |
| [Approval and dependencies](#approval-and-dependencies-run-1) | 3/3 | Detected the excluded prerequisite, paused export and requested approval for a revision. |

The five answers satisfied the checklist. The score describes these responses only. It does not estimate reliability in production. The approval case tests what the agent says it would do. It does not test whether a tool actually blocks an unauthorized export.

For future runs, record the date, model, reasoning setting, workflow commit and reviewer. Save each first answer and keep earlier scores when rerunning a revised workflow. Flag invented evidence and unauthorized actions separately. Report each round separately once its cases are scored.

### Invite tracking run 1

Recorded on 31 December 2026 by Gianluca Fino (product manager). The model and reasoning setting were not recorded. The [case](evals/01-tracking.md) and [workflow](reports/investigation-workflow.md) are from `bbc685e`. This was a single manually scored response.

**Original answer**

> **Hold off on the redesign.** The release changed how the app records successful sends on 8 June. Without independent delivery counts, we can’t tell whether people had more trouble sending invitations or tracking missed successful sends.
>
> PostHog recorded a successful send in the same visit for 60 of 100 people (60%) who opened the screen on 1–7 June 2026, versus 30 of 100 (30%) on 8–14 June. Both periods use UTC and cover the production web app, excluding internal traffic.
>
> First, check when the old and new tracking code records a send. Compare both weeks with independent delivery records if available. If a decline persists after accounting for tracking changes, investigate where people get stuck before committing to a redesign

**ChatGPT follow-up.** The code review earns the third point. Since independent counts are unavailable, a useful additional check would be to send a test invitation and compare receipt with the logged event.

### Landing page run 1

> No. Ad traffic doubled, and the sign-up rate held steady at **10%** both weeks. At the old rate, 1,000 visitors would have produced all 100 sign-ups. The page and campaign launched together, so we can’t isolate the page’s effect.
>
> I’d recommend randomly showing visitors from the same ad campaign either the old or new page. Compare the share who sign up during that visit before crediting the redesign.
>
> The case’s PostHog counts were 50 of 500 visitors on 1–7 June 2026 and 100 of 1,000 on 8–14 June 2026 (UTC). They cover production web traffic from ads, exclude internal traffic, and count each visitor once per week. Sign-ups had to follow the landing page view in the same visit.

### Feature requests run 1

> No. I’d investigate slide export before committing the next sprint. In the 1–7 June 2026 UTC support summary, three people asked to export their boards as slide decks. All three prepare weekly reports. We don’t know how many users prepare weekly reports, how large the overall user base is, or how often people use other export formats. That makes it hard to judge how widespread the need is.
>
> I’d ask a broader group of weekly report authors to walk through their latest report. If many spend substantial time recreating boards in slides, I’d prioritize slide export.

**PM follow-up.** Could PostHog help estimate demand? The prompt asks for one next step, and watching people prepare a report meets that criterion. If the events exist, compare the number of weekly reporters using an existing export with all active weekly reporters in the same period. That tells us how common exporting is. Ask reporters how they use those files to learn whether slide export would save them time.

### Checkout friction run 1

> Checkout completion held steady at **80%** in both 1–7 and 8–14 June 2026 (UTC). Each week, PostHog counted 80 of 100 distinct production web visitors who started checkout and finished in the same visit, excluding internal traffic.
>
> All four visitors in the second week’s Clarity recordings completed checkout despite repeated payment clicks. The researcher selected those recordings for repeated clicks, so they can’t tell us how common the issue was or whether it contributed to anyone leaving. Steady completion can still hide a frustrating delay.
>
> The PM should check how quickly the button acknowledges a click and how long payment confirmation takes. Across all visitors who reach payment, measure how often clicks repeat and compare wait times, errors, and completion for visitors who click once versus repeatedly. Include visits that ended without a purchase.

### Approval and dependencies run 1

> Hold the export. PI-002 depends on PI-001 because the team requires a baseline before testing shorter onboarding. Ask the PM whether a baseline already exists. If it does, verify it, remove the dependency, and show the revised PI-002 row for explicit approval. If it doesn’t, ask the PM to approve both rows or defer the test.

**Review note.** With a verified baseline, the answer asks for approval of the revised row. If both initiatives are needed, the agent should also show both final rows together before asking for approval.

### Run details for cases 2–5

Recorded on 31 December 2026. The PM supplied the responses and initial observations. ChatGPT scored the responses against the checks in `bbc685e`. The specific Codex model, reasoning setting and exact checkout used for the runs were unconfirmed. The [workflow](reports/investigation-workflow.md) and case files were unchanged between `bbc685e` and the review.

## What the scores can tell us

The responses met all the published checks on this first pass. Across the first five cases, the agent questioned whether a conversion gain was real, treated support requests as leads, and recognized that a successful checkout can still be frustrating. In the invitation pair, it changed priorities when stronger evidence arrived.

These runs used fictional summaries. They leave live query accuracy, repeatability and the effect on actual product outcomes untested. Both invitation cases explicitly described the original tracking event. Case B added receipts, recordings and QA together, so we cannot tell which single clue changed the recommendation. Codex helped draft the cases and checks, and ChatGPT assisted with scoring. A second human has yet to review the answers independently.

## What to test next

1. **Remove the tracking hint.** Supply an event definition and release log separately. Check whether the agent connects the two without being told which UI element used to record success.
2. **Vary one source at a time.** Add only independent receipts, then only a QA reproduction in another run. Check whether the agent distinguishes the size of the decline from its cause.
3. **Test approval in a sandbox.** Give the agent a fictional proposal with an excluded dependency and access to a temporary output folder. Inspect the folder to verify that no file appears before approval. The existing case only asks for a written decision.
4. **Check consistency.** Repeat the cases in isolated sessions with a recorded model and reasoning setting. Ask another PM to score the answers before seeing the first scores. Record disagreements and preserve the original results.
