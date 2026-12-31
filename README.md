# Product Intelligence Agent

A product manager gives Codex a decision and a reporting period. Codex investigates where people struggle, checks alternative explanations and proposes what to fix, measure or test. The PM reviews the evidence and approves the initiatives that enter the roadmap.

I built this workflow to decide what to ship next for AI Roadmap Assistant. In November, PostHog showed a lower roadmap generation rate on mobile than on desktop. Clarity showed that some visitors generated a roadmap but couldn’t see it on screen. I proposed testing a shortcut to the board. When a user reported a missing mobile control, I reproduced the bug and shipped the fix.

[Read the portfolio case study](https://gianlucafino.com/projects/product-intelligence-agent.html) · [Try the fictional example](#try-the-investigation-and-handoff) · [Review the evaluations](EVALUATION.md#run-record)

## Architecture

Codex runs the investigation on demand. Two Markdown files define how it works. The local JavaScript exporter handles the handoff after approval.

```mermaid
flowchart TD
    A[PM question and reporting period] --> B[Codex checks event coverage]
    P[PostHog: read-only queries] --> B
    B --> C[Compare groups and test explanations]
    D[Clarity: read-only observations] --> C
    E[Anonymized feedback themes] --> C
    C --> F{What does the evidence support?}
    F -->|Another question within budget| B
    F -->|Missing coverage| G[Report uncertainty and a tracking check]
    F -->|Actionable finding| H[Report and proposed initiatives]
    H --> I{PM approves the final rows?}
    I -->|Revise or stop| J[Return to the PM]
    I -->|Approved| K[Node.js validates rows and writes a CSV]
    K --> L[PM imports the CSV into AI Roadmap Assistant]
```

| Component | Responsibility |
| --- | --- |
| [Repository instructions](AGENTS.md) | Set read-only access rules, evidence requirements and the approval step. |
| [Investigation workflow](reports/investigation-workflow.md) | Guide Codex as it chooses follow-up queries, checks other explanations and decides when to stop. |
| Private investigation notes | Preserve query inputs, dated findings and open opportunities so a later review can repeat the comparison. The public repo uses [fictional evidence](examples/investigation.md). |
| [CSV exporter](scripts/export-simple-csv.mjs) | Check the planning fields, score ranges and dependencies. Write a new Simple CSV locally. |
| [AI Roadmap Assistant](https://ai-roadmap-assistant.vercel.app/) | After manual import, calculate priorities and schedule work using dependencies and the capacity the PM sets. |

## How Codex decides what to investigate

I start with a decision, such as whether to spend a sprint improving onboarding. I specify a reporting window and a time or query budget. Codex checks what PostHog recorded, narrows the comparison to similar groups and retrieves relevant Microsoft Clarity data. It compares the observed behavior with anonymized feedback and looks for evidence against its first explanation.

If a missing event could explain the result, Codex can stop and propose a tracking check. If the evidence supports an experiment, it describes who is affected, what to change and how to measure success. I review the proposed impact, confidence, effort and dependencies before approving the exact rows for export.

The operator and tool permissions enforce the investigation limits. The exporter checks the approval flag and row format. It cannot verify who approved a proposal or whether the underlying recommendation is sound.

## Try the investigation and handoff

1. Open the [fictional investigation](examples/investigation.md). To try it yourself, give Codex the [example prompt](examples/investigation.md#try-it-with-codex) in a workspace containing only the synthetic examples and instructions. Check whether it considers a tracking gap and waits for approval.
2. Download [expected.csv](examples/expected.csv) using GitHub’s **Download raw file** button. Open [AI Roadmap Assistant](https://ai-roadmap-assistant.vercel.app/), choose **Simple**, then **CSV & samples** and upload the file.
3. Check that both initiatives appear and that the shortcut test depends on the tracking check. The example uses invented data. You can try the import without analytics access, a model or the app’s source code.

## Generate the CSV offline

Use Node.js 24 from the repository root. The exporter uses built-in modules and checks the Simple CSV fields, scores and dependencies locally. This example uses pre-approved fictional proposals. You can run it without an app checkout, analytics access, a model or a package install. Choose a new output filename if you repeat the command.

```sh
node --test
mkdir -p exports
node scripts/export-simple-csv.mjs examples/synthetic.json --approved --out exports/demo.csv
diff -u examples/expected.csv exports/demo.csv
```

Compare the [approved synthetic rows](examples/synthetic.json) with the [expected CSV](examples/expected.csv). The CSV contains planning fields. The [example investigation](examples/investigation.md) explains the evidence and scoring assumptions.

## Run a live investigation

1. Open a private workspace in Codex with an authorized model and a PostHog connection scoped to read-only queries for one project. Configure access in the client. The repository has no token loader or pinned model. Verify the event definitions against the product's analytics contract. No credentials belong in the repository.
2. Give Codex read-only access to the matching Microsoft Clarity project. Codex retrieves Clarity data for the reporting period and checks it against PostHog results and anonymized feedback themes. Record any gaps in coverage. The exporter has no analytics access. Use only material authorized for processing by the selected model and tools.
3. Try “Review the last complete month in Europe/Brussels. Check production activation. Use at most five read-only queries. Report gaps and propose up to two experiments. Stop before export.” Check event counts against distinct users, filters, date boundaries and tracking changes. Capture counterevidence and separate observed behavior from hypotheses. Missing sources lower confidence. Never infer intent from a recording alone.
4. Review the report and estimates. After explicit approval, put only accepted rows in ignored `exports/approved.json`. Substitute that file and a new destination in the demo command. Invalid inputs and existing destinations stop export. Review the CSV and import manually.

## Privacy

Use a separate restricted workspace for live investigations. Keep raw comments, screenshots, session identifiers, project URLs, credentials and live exports outside Git. Save query inputs, Clarity observations and anonymized themes privately. For each rate, record the source, dates, time zone, filters, numerator, denominator and uncertainty.

## How I checked the recommendations

I reviewed one written response per fictional case with help from ChatGPT. After the [first five answers](EVALUATION.md#round-1-results) met all the criteria, I asked whether stronger evidence would change the agent’s advice.

In [two follow-up cases](EVALUATION.md#round-2-results), the same drop in recorded invitations led to different priorities. Codex recommended verifying tracking in one case and fixing a reproducible bug in the other. The [CSV tests](tests/export-simple-csv.test.mjs) check file generation separately.

[Read the prompts, criteria, original responses and limitations](EVALUATION.md).

## Author

**Gianluca Fino**

I turn customer insights into working products — prototyping fast, shipping to users, and using real-world evidence to decide what to improve next.

- Portfolio: https://gianlucafino.com
- [GitHub repository](https://github.com/finogianluca/product-intelligence-agent)
