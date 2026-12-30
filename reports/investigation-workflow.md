# Product intelligence investigation

Give Codex the reporting period and a decision to support. A specific hypothesis is optional. For an open review, start with a broad scan and follow the strongest evidence. For a targeted review, investigate the supplied question and check other explanations that could change the decision.

> Use only the [synthetic investigation](../examples/investigation.md). Why might fewer mobile visitors reach the board after generating a roadmap? Propose up to two initiatives. Explain what you would check first and stop for my approval. Do not query live services or export anything.

## How to run the investigation

1. **Establish coverage.** Verify the active PostHog project against the product’s event contract. Record the period, time zone, production environment, app filter, and any relevant release or tracking change. Inspect available Clarity and anonymized feedback for the same product and mark each source’s coverage.
2. **Scan the journey.** Check acquisition and traffic spikes, roadmap creation, AI use and export, errors, and relevant feedback themes. Check event coverage before interpreting conversion. Look at meaningful cohorts such as device, release, or campaign when the counts support comparison. See the [synthetic comparison](../examples/investigation.md) for a worked example.
3. **Choose the follow-up.** Investigate signals with the greatest observed reach or likely product impact and enough evidence to change a decision. Run a narrower query to see whether a signal persists within a comparable cohort. Look for corresponding Clarity behaviors and anonymized feedback at the same journey step. Capture counterevidence and distinguish observed behavior from possible causes. Make a measurement item when a tracking gap blocks a product conclusion.
4. **Report what matters.** Lead with the strongest finding and its recommended action. Include the period, source, filters, counts and confidence. If the evidence is thin, state what remains uncertain and what observation would change the decision. Save the exact query inputs and report, and update the private opportunity backlog with the affected group, proposed action, success measure and guardrail.
5. **Hand off approved opportunities.** For the AI Roadmap Assistant, carry over the problem, affected cohort, linked evidence, proposed experiment, primary metric, guardrail and review date. Keep the same query and comparable cohorts for follow-up measurement.

## Propose and export initiatives

1. **Set the scope.** Ask for the reporting period and the maximum number of initiatives if either is missing. Confirm the date boundaries and use the project's reporting time zone. The user can leave the investigation question open.
2. **Follow the evidence.** For live investigations, have Codex retrieve PostHog and Clarity data through authorized read-only tools. Compare what users did with anonymized feedback themes. Reuse verified evidence covering the requested period where possible. Record gaps and dates for each source, including unavailable recordings or undated feedback. Keep out-of-period evidence labeled as context. Propose fewer initiatives if the evidence supports fewer. If there are none, report the gap and stop without exporting.
3. **Present the proposal.** For each initiative show the problem, source evidence, proposed change, expected success measure, and the proposed import fields. Give each row a stable ID such as `PI-001`. Use the outcome choices in the product's Simple configuration, impact from 1 to 10, confidence from 0 to 100, effort of 1, 2, 3, 5, 8, 13, or 21, and dependencies only on IDs included in this import. Label scoring assumptions and ask the user together about values that need their judgment.
4. **Get approval.** Show the final rows, including any revised scores, and wait for explicit approval of all rows in the export. If the user selects a subset, show the revised list and confirm it with them. Recheck dependencies when removing rows.
5. **Export.** After approval, create the ignored `exports/` directory and save a JSON array with the approved rows only. Use keys `id`, `name`, `outcome`, `impact`, `confidence`, `effort`, and optionally `depends_on` (an array of IDs). Validate and write a new file using the exporter, then give the user its path. Keep evidence and scoring rationale in the investigation report.

```sh
node scripts/export-simple-csv.mjs exports/approved.json --approved --out exports/simple-initiatives.csv
```

## Activation follow-up

For the synthetic example, count distinct visitors who generated a roadmap and then reached the board in the same visit. Use the same dates, filters and device definition for both steps. If nobody generated a roadmap, mark the rate as unavailable.

For a real investigation, confirm the activation definition with the product team before querying. Check that events arrive in the expected order and allow enough time for each visitor to complete the journey. Compare mobile and desktop within a similar traffic source. If board views are missing from tracking, verify coverage before recommending a design change.
