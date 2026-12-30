# Product intelligence investigation

Use this guide when deciding what to investigate, measure or change in a product. Codex gathers evidence and recommends a next step. The product manager decides whether to act.

- **For practice**, use the [fictional case and prompt](../examples/investigation.md#try-it-with-codex). Keep live tools disconnected and use only the supplied evidence.
- **For live work**, use authorized read-only access. Keep queries, observations and reports in a restricted workspace.

## How to run the investigation

1. **Define the decision.** Ask what decision the findings should support. Confirm the reporting period, time zone and time or query budget. For an open review, start with a broad scan. For a specific question, identify other explanations that could change the decision.
2. **Check coverage.** Verify production event definitions, environment filters and recent releases or tracking changes. In a live review, query PostHog and retrieve Clarity data through Codex. Record which dates each source covers. Label development traffic as instrumentation QA.
3. **Find the strongest signal.** Trace the journey from entry to the desired outcome. Compare rates across relevant groups such as device, release or campaign. Prioritize a gap when it affects enough people and a closer look could change the decision.
4. **Test another explanation.** Repeat the comparison within a similar group. Check the event order and time allowed for completion. Compare Clarity observations and anonymized feedback at the same step. Record conflicting evidence and missing sources. If tracking is unreliable, propose a measurement fix before drawing conclusions about behavior.
5. **Recommend a next step.** Lead with the finding and its implications. For each rate, give the source, period, filters, numerator and denominator. Mark rates with a zero denominator as unavailable. Explain what remains uncertain and what evidence would change the recommendation. Stop when you reach the agreed limit or the evidence runs out.

For a live review, save the query inputs and report privately. For each proposed experiment, record the affected group, evidence, success measure, guardrail and review date in the opportunity backlog. Use comparable cohorts and filters when measuring the result.

## Propose and export initiatives

Follow this section only when the user requests a **Simple CSV for AI Roadmap Assistant**. An investigation can end with a recommendation.

1. **Set the scope.** Confirm the maximum number of initiatives and reporting period if missing. Propose fewer if the evidence supports fewer. If none qualify, explain the gap and stop.
2. **Present the proposal.** For each initiative, show the problem, supporting evidence, proposed change and expected success measure. Separate estimates from observations. Ask the reviewer about any scores that need their judgment.
3. **Check the import fields.** Use a unique ID and a short name. Choose an [allowed outcome](../scripts/export-simple-csv.mjs). Score impact from 1 to 10, confidence from 0 to 100 and effort in points (1, 2, 3, 5, 8, 13 or 21). Dependencies must refer to other rows in this export and cannot form a cycle.
4. **Get approval.** Show the final rows, including any revised scores, and wait for explicit approval of all rows in the export. If the user selects a subset, show the revised list and confirm it with them. Recheck dependencies when removing rows.
5. **Export.** After approval, create the ignored `exports/` directory and save a JSON array with the approved rows only. Use keys `id`, `name`, `outcome`, `impact`, `confidence`, `effort`, and optionally `depends_on` (an array of IDs). Validate and write a new file using the exporter, then give the user its path. Keep evidence and scoring rationale in the investigation report.

```sh
mkdir -p exports
node scripts/export-simple-csv.mjs exports/approved.json --approved --out exports/simple-initiatives.csv
```
