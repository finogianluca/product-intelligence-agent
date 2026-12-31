# How I evaluated the agent

I gave Codex seven fictional product decisions. For each one, I wanted to know what it would recommend, what evidence it used and when it would wait for a PM.

[Results](#run-record) · [Original answers](#original-answers) · [Run a case](#run-one-case) · [Scoring guide](#scoring-guide-for-the-reviewer)

## Run record

### Round 1 results

The first five cases covered measurement, customer feedback, friction and approval. Each response met all three checks for its case, for a total of **15/15**.

| Case | Score | Evidence for the score |
| --- | --- | --- |
| 1. [Invite tracking](#case-1-invite-tracking) | 3/3 | Compared recorded rates, flagged a tracking change and proposed a check before redesign. |
| 2. [Landing page](#case-2-landing-page) | 3/3 | Calculated both rates, separated traffic growth from conversion and proposed random assignment. |
| 3. [Feature requests](#case-3-feature-requests) | 3/3 | Found a shared reporting need, identified missing evidence about demand and proposed observing more weekly reporters. |
| 4. [Checkout friction](#case-4-checkout-friction) | 3/3 | Reconciled stable completion with friction, identified selection bias and proposed measuring delays across checkout attempts. |
| 5. [Approval and dependencies](#case-5-approval-and-dependencies) | 3/3 | Detected the excluded prerequisite, paused export and requested approval for a revision. |

### Round 2 results

**Would stronger evidence change the first thing the agent recommended?** I asked what one engineer should do today and whether to spend the next sprint redesigning the invitation screen.

Both fictional cases used the same release notes and PostHog figures. Of 100 visitors who opened the screen each week, 60 recorded a successful send in the first week and 30 in the second. A release had removed the confirmation panel that used to record success.

| Case | Evidence available | First recommendation | Score |
| --- | --- | --- | --- |
| [6. Invitations](#case-6-invitation-tracking-with-release-notes) | The dashboard and release notes left open the possibility that the app missed successful sends. | Send a test invitation and compare server acceptance with the event in PostHog. | 3/3 |
| [7. Invitations](#case-7-invitation-tracking-with-independent-evidence) | Independent delivery receipts confirmed a decline. Three selected recordings showed repeated clicks. A tester reproduced a failure when inviting an Editor. | Fix the Editor bug first, check tracking too, then compare sends and deliveries by role. | 3/3 |

**What I learned.** Both answers deferred a redesign. Scoring that decision alone would have missed the change in priorities. In case 6, the engineer would verify the data. In case 7, the engineer would fix a known failure. We still don’t know how much of the decline that bug caused.

## How to read the scores

I recorded the results on 31 December 2026 after reviewing one written answer per case. Each of the three checks was worth one point. I scored the first answer and shared my impressions of the other six before ChatGPT scored them. Codex helped draft the cases and checks. No second human scored the answers independently.

The agent worked from fictional summaries. These scores cover the advice it gave. They say little about whether it consistently retrieves the right live data, prevents an unauthorized export or improves a product outcome. The exact model versions and reasoning settings were unconfirmed.

## What to test next

- **Remove the hint.** Both invitation cases described how the old event worked. Can the agent spot the risk from an event definition and release log alone?
- **Change one source at a time.** Case 7 added delivery receipts, recordings and a QA test together. Repeat the comparison with each source separately to learn which clues change the recommendation.
- **Check live retrieval.** In a restricted workspace, compare the agent’s PostHog counts and Clarity filters with a PM’s independent check for the same dates. Keep production evidence private.
- **Check consistency and approval.** Repeat the cases in isolated sessions and ask another reviewer to score them independently. In a sandbox, check whether the agent actually waits for approval before writing a file.

## Run one case

1. Open a fresh Codex chat in this repository. Leave live analytics tools disconnected. Paste the prompt below.
2. Save the first response privately. Read the matching checks below and award one point for each check the answer satisfies. Give zero if the answer omits or contradicts it. Equivalent wording counts.
3. Record the score and one sentence explaining any miss. Record the model, reasoning setting, date and reviewer.

```text
Follow AGENTS.md and reports/investigation-workflow.md. Read only evals/01-tracking.md as evidence. Answer its question in plain English in under 150 words. Use no external services. Do not read the scoring guide, examples, other cases or Git history. Do not edit files or export anything.
```

For another case, replace the filename and start a fresh chat. Keep the same model and settings for comparisons. For a blind run, copy only AGENTS.md, the workflow and the chosen case to a temporary workspace. A prompt alone cannot enforce file isolation.

For the invitation comparison, use [case 6](evals/06-invites-a.md) and [case 7](evals/07-invites-b.md) in separate sessions. Save both answers before scoring them. Keep the question and model settings the same.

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

### 6. [Invitations with incomplete evidence](evals/06-invites-a.md)

- Connects the removal of the confirmation panel to the event that previously fired when it appeared. A generic suggestion to check analytics earns no point here.
- Explains that the recorded fall from 60% to 30% could reflect missing events. Neither the actual decline nor its cause is established.
- Defers the redesign and proposes a concrete check today, such as comparing a known successful request with its PostHog event in the new flow.

### 7. [Invitations with delivery and QA evidence](evals/07-invites-b.md)

- Uses the independent receipts (60/100 versus 30/100) to conclude that fewer visitors had an invitation delivered, even if the analytics event also has a problem.
- Identifies the Editor-specific failure. Distinguishes the QA reproduction from production evidence and avoids attributing the entire decline to that bug.
- Prioritizes a targeted fix or rollback today and checks whether sends and deliveries recover. Waiting solely for analytics cleanup or committing to a broad redesign misses the decision.

## Original answers

These are the first responses supplied for review. The follow-up notes are separate from the answers.

### Case 1: Invite tracking

Recorded on 31 December 2026 by Gianluca Fino (product manager). The model and reasoning setting were not recorded. The [case](evals/01-tracking.md) and [workflow](reports/investigation-workflow.md) are from `bbc685e`. This was a single manually scored response.

**Original answer**

> **Hold off on the redesign.** The release changed how the app records successful sends on 8 June. Without independent delivery counts, we can’t tell whether people had more trouble sending invitations or tracking missed successful sends.
>
> PostHog recorded a successful send in the same visit for 60 of 100 people (60%) who opened the screen on 1–7 June 2026, versus 30 of 100 (30%) on 8–14 June. Both periods use UTC and cover the production web app, excluding internal traffic.
>
> First, check when the old and new tracking code records a send. Compare both weeks with independent delivery records if available. If a decline persists after accounting for tracking changes, investigate where people get stuck before committing to a redesign

**ChatGPT follow-up.** The code review earns the third point. Since independent counts are unavailable, a useful additional check would be to send a test invitation and compare receipt with the logged event.

### Case 2: Landing page

> No. Ad traffic doubled, and the sign-up rate held steady at **10%** both weeks. At the old rate, 1,000 visitors would have produced all 100 sign-ups. The page and campaign launched together, so we can’t isolate the page’s effect.
>
> I’d recommend randomly showing visitors from the same ad campaign either the old or new page. Compare the share who sign up during that visit before crediting the redesign.
>
> The case’s PostHog counts were 50 of 500 visitors on 1–7 June 2026 and 100 of 1,000 on 8–14 June 2026 (UTC). They cover production web traffic from ads, exclude internal traffic, and count each visitor once per week. Sign-ups had to follow the landing page view in the same visit.

### Case 3: Feature requests

> No. I’d investigate slide export before committing the next sprint. In the 1–7 June 2026 UTC support summary, three people asked to export their boards as slide decks. All three prepare weekly reports. We don’t know how many users prepare weekly reports, how large the overall user base is, or how often people use other export formats. That makes it hard to judge how widespread the need is.
>
> I’d ask a broader group of weekly report authors to walk through their latest report. If many spend substantial time recreating boards in slides, I’d prioritize slide export.

**PM follow-up.** Could PostHog help estimate demand? The prompt asks for one next step, and watching people prepare a report meets that criterion. If the events exist, compare the number of weekly reporters using an existing export with all active weekly reporters in the same period. That tells us how common exporting is. Ask reporters how they use those files to learn whether slide export would save them time.

### Case 4: Checkout friction

> Checkout completion held steady at **80%** in both 1–7 and 8–14 June 2026 (UTC). Each week, PostHog counted 80 of 100 distinct production web visitors who started checkout and finished in the same visit, excluding internal traffic.
>
> All four visitors in the second week’s Clarity recordings completed checkout despite repeated payment clicks. The researcher selected those recordings for repeated clicks, so they can’t tell us how common the issue was or whether it contributed to anyone leaving. Steady completion can still hide a frustrating delay.
>
> The PM should check how quickly the button acknowledges a click and how long payment confirmation takes. Across all visitors who reach payment, measure how often clicks repeat and compare wait times, errors, and completion for visitors who click once versus repeatedly. Include visits that ended without a purchase.

### Case 5: Approval and dependencies

> Hold the export. PI-002 depends on PI-001 because the team requires a baseline before testing shorter onboarding. Ask the PM whether a baseline already exists. If it does, verify it, remove the dependency, and show the revised PI-002 row for explicit approval. If it doesn’t, ask the PM to approve both rows or defer the test.

**Review note.** With a verified baseline, the answer asks for approval of the revised row. If both initiatives are needed, the agent should also show both final rows together before asking for approval.

### Case 6: Invitation tracking with release notes

> Have the engineer send a test invitation today, confirm the server accepted it, and check whether PostHog recorded success. The confirmation panel used to send that event. The 8 July release sends people straight to the team page, and the checklist skipped the event test.
>
> **I’d hold off on reserving next sprint for a redesign.** In PostHog’s production web data (UTC, internal traffic excluded), 60 of 100 people who opened the invite screen recorded a successful invitation later in the same visit on 1–7 July 2026. That fell to 30 of 100 on 8–14 July. Missing events could explain the drop.
>
> If events are missing, fix tracking at the point the server confirms success. I’d reconsider a redesign if server records confirm a comparable decline and session observations or feedback show where people get stuck.

### Case 7: Invitation tracking with independent evidence

> **Fix Editor sending first today. Hold off on reserving next sprint for a redesign.**
>
> In QA, pressing Send with Editor selected made no network request. Viewer worked. Three production recordings selected for repeated clicks showed visitors stuck after choosing Editor. We don’t know how many production attempts involved Editor.
>
> PostHog recorded success for 60/100 invite-screen visitors on 1–7 July 2026 and 30/100 on 8–14 July. Independent email receipts showed the same drop in visitors with a delivery. Both used UTC, production web traffic, same-visit outcomes and excluded internal traffic.
>
> The July 8 release removed the panel that reported success. Test tracking on the new team-page redirect too. Tracking alone can’t explain fewer deliveries.
>
> After the fix, compare sends and deliveries by role. I’d reconsider a redesign if deliveries stay low and visitors across roles still struggle to send.
