# Product Intelligence Agent

A product manager gives Codex a reporting period and a decision to investigate. Codex follows the evidence across the product journey and proposes experiments for human review.

A drop in activation can mean a broken interaction, a missing event or a different mix of visitors. This workspace helps PMs and engineers decide which explanation to test before committing roadmap capacity. The original case study is [Product Intelligence Agent](https://gianlucafino.com/projects/product-intelligence-agent.html).

## What I learned from evaluating the agent

In two fictional cases, PostHog showed a drop in invitation sends among visitors who opened the invite screen, from 60% to 30%. I asked Codex what our one available engineer should do first.

- **With only the dashboard and release notes**, Codex recommended sending a test invitation and checking whether the app logged the success.
- **With independent delivery receipts and a reproducible bug**, Codex recommended fixing invitation sending for the Editor role first and checking deliveries after the fix.

Both answers held off on a full redesign. The first action changed because the evidence changed. That is the distinction I want the agent to make before I commit a sprint.

[Read the results and original answers](EVALUATION.md#run-record) · [Run the five initial cases and two follow-ups](EVALUATION.md#run-one-case)

## How an investigation works

```mermaid
flowchart TD
    A[Period and decision] --> B[Check event coverage and production filters]
    B --> C[Scan the journey in PostHog]
    C --> D{Enough evidence?}
    D -->|Investigate| E[Retrieve Clarity data and compare cohorts and feedback]
    E --> D
    D -->|Tracking gap or weak signal| F[Record uncertainty and a measurement task]
    D -->|Supported| G[Report and opportunity backlog]
    G --> H{Human approves exact rows?}
    H -->|Yes| I[Validate Simple CSV locally]
    I --> J[Manual import into AI Roadmap Assistant]
    H -->|No| K[Revise or stop]
```

[AGENTS.md](AGENTS.md) and the [investigation workflow](reports/investigation-workflow.md) guide Codex. The agent chooses follow-up queries and compares alternative explanations. Dated notes and the backlog carry state between runs. Stop when evidence supports a decision, coverage blocks inference or the agreed scope is reached. Set a query and time budget in the prompt. The instructions rely on the operator and tool permissions to enforce those limits.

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

## Investigate a real question

1. Open a private workspace in Codex with an authorized model and a PostHog connection scoped to read-only queries for one project. Configure access in the client. The repository has no token loader or pinned model. Verify the event definitions against the product's analytics contract. No credentials belong in the repository.
2. Give Codex read-only access to the matching Microsoft Clarity project. Codex retrieves Clarity data for the reporting period and checks it against PostHog results and anonymized feedback themes. Record any gaps in coverage. The exporter has no analytics access. Use only material authorized for processing by the selected model and tools.
3. Try “Review the last complete month in Europe/Brussels. Check production activation. Use at most five read-only queries. Report gaps and propose up to two experiments. Stop before export.” Check event counts against distinct users, filters, date boundaries and tracking changes. Capture counterevidence and separate observed behavior from hypotheses. Missing sources lower confidence. Never infer intent from a recording alone.
4. Review the report and estimates. After explicit approval, put only accepted rows in ignored `exports/approved.json`. Substitute that file and a new destination in the demo command. The approval flag records operator intent. It cannot authenticate approval. Invalid inputs and existing destinations stop export. Review the CSV and import manually.

## Evidence and privacy

- Keep query inputs, Clarity checks, feedback themes, reports and the opportunity backlog in a private workspace. Record the reporting period, source, filters, numerator, denominator and uncertainty for each finding.
- `scripts/` and `tests/` contain the exporter and its checks for quoting, dependencies, scores, approval and overwrite protection. The tests check the exported file against the expected CSV. The [manual evaluation](EVALUATION.md) checks the reasoning behind the proposals.

This repository contains a fictional example. For a live investigation, use a separate restricted workspace. Keep raw comments, screenshots, session identifiers, project URLs, credentials and live exports outside Git. Review staged files before committing, check Markdown links and run `git diff --check`.

## Next steps

Have a second reviewer score the same answers independently and record where judgments differ. Check the example CSV in AI Roadmap Assistant whenever its Simple import format changes.

## Author

**Gianluca Fino**

I turn customer insights into working products — prototyping fast, shipping to users, and using real-world evidence to decide what to improve next.

- Portfolio: https://gianlucafino.com
- [GitHub repository](https://github.com/finogianluca/product-intelligence-agent)
