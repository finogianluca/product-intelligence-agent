# Why do fewer mobile visitors reach the board?

All figures, observations and estimates below are fictional. This example uses no customer records.

## Try it with Codex

Copy this prompt into Codex to try the investigation. Compare its answer with the decision below.

> Use only the Evidence section of examples/investigation.md for 1–7 June 2026 UTC. Why might fewer mobile visitors reach the board after generating a roadmap? Propose up to two initiatives. Explain what you would check first and stop for my approval. Do not query live services or export anything.

## Decision

Check whether the app records mobile board views reliably before testing a shortcut. If the event is missing, a design experiment could appear to fail even when people reach the board.

## Evidence

In this synthetic PostHog funnel, count distinct visitors who generated a roadmap during 1–7 June 2026 UTC. Group them by device at generation. Exclude internal traffic and count a board view only if it follows generation in the same visit.

| Device | Generated a roadmap | Reached the board | Conversion |
| --- | ---: | ---: | ---: |
| Mobile | 20 | 8 | 40% |
| Desktop | 20 | 14 | 70% |

The mobile rate was 30 percentage points lower. One additional mobile visitor reaching the board would change the rate by five points. These small groups give us little confidence about the cause.

Two invented Clarity observations show the board appearing below the visible area after generation. They suggest a possible explanation. They cannot establish how common the problem is or what visitors intended. This example has no feedback evidence.

## How to verify the gap

Use the same dates, filters and device definition for both steps. If nobody generated a roadmap, mark conversion as unavailable. Confirm the event order and allow enough time to finish the journey. Compare mobile and desktop visitors from similar traffic sources. If board views are missing from tracking, fix coverage before testing a design change.

## What to check next

| Proposal | Reason and estimate | What would change the decision? |
| --- | --- | --- |
| DEMO-1 · Check mobile board tracking | Impact 3, confidence 60%, effort 1. A short check can reveal whether the funnel captures board visits. | Generate a roadmap on mobile and compare visible board visits with logged events. If coverage is incomplete, fix tracking and repeat the comparison. |
| DEMO-2 · Test a board shortcut | Impact 4, confidence 30%, effort 3. A shortcut could improve discovery, but the cause is uncertain. | Proceed only if tracking works and the gap persists. Compare same-visit board access with and without the shortcut. Watch for a decline in successful roadmap generation. |

## Approval and handoff

Both rows use the **Improve Activation** outcome. The estimates are example judgments. In a real investigation, present the exact rows and wait for approval before exporting. If the reviewer drops the first row, revisit the second row’s dependency and ask again.

Follow the [approval procedure](../reports/investigation-workflow.md#propose-and-export-initiatives). The [synthetic JSON](synthetic.json) and [expected CSV](expected.csv) show what an approved handoff would look like. After a test, compare equivalent cohorts over a full week and record whether to keep, revise or stop the experiment.
