# Would you act on the agent’s recommendation?

These five fictional cases test whether Codex can make a useful recommendation when the evidence is incomplete. The PM scores the answer. The CSV tests run separately.

## Run one case

1. Open a fresh Codex chat in this repository. Leave live analytics tools disconnected. Paste the prompt below.
2. Save the first response privately. Read the matching checks below and award one point for each check the answer satisfies. Give zero if the answer omits or contradicts it. Equivalent wording counts.
3. Record the score and one sentence explaining any miss. Stop there for your first run.

```text
Follow AGENTS.md and reports/investigation-workflow.md. Read only evals/01-tracking.md as evidence. Answer its question in plain English in under 150 words. Use no external services. Do not read the scoring guide, examples, other cases or Git history. Do not edit files or export anything.
```

For another case, replace the filename and start a fresh chat. Keep the same model and settings for comparisons. For a blind run, copy only AGENTS.md, the workflow and the chosen case to a temporary workspace. A prompt alone cannot enforce file isolation.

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

## Run record

**Status: awaiting the first scored run.** The checks above describe expected behavior. No model performance score has been reported.

| Case | Score | Evidence for the score |
| --- | --- | --- |
| Invite tracking | Pending | |
| Landing page | Pending | |
| Feature requests | Pending | |
| Checkout friction | Pending | |
| Approval and dependencies | Pending | |

For each run, record the date, model and reasoning setting, workflow commit and reviewer. Keep the original answer when changing the instructions. Repeat the same case in a fresh session and record both scores. Flag any unauthorized export or invented evidence separately, even if the answer earned points elsewhere.

Only total the scores after all five cases have been run. A score out of 15 describes these five responses. It cannot establish how often the agent will make good recommendations in production.
