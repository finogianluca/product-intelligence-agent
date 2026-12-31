# Product Intelligence Agent

I built this Codex workflow to decide what to fix or test next in AI Roadmap Assistant. I give it a product question and a time period. Codex queries PostHog and Microsoft Clarity, then compares what it finds with customer feedback I add manually.

[Portfolio case study](https://gianlucafino.com/projects/product-intelligence-agent.html) · [Try the example](#try-the-investigation-and-handoff) · [See the investigation guide](reports/investigation-workflow.md)

## How I use the three sources

In November, I wanted to understand why a smaller share of mobile visitors generated a roadmap and what happened after they did.

| Source | What the agent checks | What I learned |
| --- | --- | --- |
| PostHog | Codex checks event coverage and compares conversion rates by device. | 30 of 76 tracked desktop visitors (39.5%) generated a roadmap, compared with 85 of 390 on mobile (21.8%). |
| Microsoft Clarity | Codex retrieves behavioral evidence for the same part of the journey. | On some screens, the app generated a roadmap outside the visible area. |
| Customer feedback | I add anonymized notes from conversations, including feedback shared on LinkedIn. Codex groups them by theme and checks them against observed behavior. | One report led me to reproduce a missing control for removing an initiative on mobile. |

I suspect a larger screen makes it easier to plan a roadmap. The desktop sample was smaller, and visitors on each device may have had different goals. I’d compare first-time visitors from the same traffic source and observe how they tackle the same planning task on each device.

I shipped the missing control and proposed testing a shortcut to the board. The recordings showed how people could miss a roadmap after creating it. The gap in generation rates is a separate question.

I approved seven initiatives and imported them into AI Roadmap Assistant. The board shows the mobile fix I shipped and six proposals across two quarters.

[![AI Roadmap Assistant showing the shipped mobile fix and two proposals in Q4 2026, with four proposals in Q1 2027.](docs/november-roadmap.png)](docs/november-roadmap.png)

## Architecture

Codex runs on demand. [AGENTS.md](AGENTS.md) sets the access and approval rules. The [investigation workflow](reports/investigation-workflow.md) tells Codex how to choose follow-up questions, check alternative explanations and decide when to stop.

```mermaid
flowchart TD
    A[PM question and dates] --> B[Check event coverage]
    P[PostHog queries] --> B
    B --> C[Compare groups and test causes]
    D[Clarity observations] --> C
    E[Feedback I add manually] --> C
    C --> F{What does the evidence support?}
    F -->|Follow up| B
    F -->|Tracking gap| G[Flag uncertainty and check tracking]
    F -->|Action| H[Propose initiatives]
    H --> I{PM approves the rows?}
    I -->|No| J[Revise or stop]
    I -->|Yes| K[Validate and export CSV]
    K --> L[PM imports into Roadmap Assistant]
```

**Investigation.** Codex uses read-only tools to query PostHog and retrieve Clarity data. I supply the feedback summaries. The agent can narrow a query, compare groups or stop when the evidence runs out. I keep dated findings and query inputs in a private workspace so I can repeat the analysis.

**Decision.** Each proposal includes supporting evidence, a success measure and estimates for impact, confidence and effort. I review the assumptions, dependencies and final rows before approving an export.

**Handoff.** The [JavaScript exporter](scripts/export-simple-csv.mjs) validates the planning fields and dependencies, then writes a Simple CSV locally. It has no analytics access. Its approval flag records operator intent and cannot verify who approved a row. I import the file into [AI Roadmap Assistant](https://ai-roadmap-assistant.vercel.app/), which scores the initiatives and schedules them against the capacity I set.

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

1. **Connect the sources.** In a restricted Codex workspace, configure authorized read-only access to the matching PostHog and Microsoft Clarity projects. Verify event definitions against the product’s tracking plan. The repo stores no credentials and requires no specific model.
2. **Add feedback manually.** Summarize the problem and the step where it occurred. For example, a fictional LinkedIn note might read “After generating a roadmap, a mobile visitor couldn’t find the board.” Leave out names, profile links and original messages.
3. **Set limits.** Give Codex a reporting period, a decision and a query budget. For example, “Review last month’s production activation in Europe/Brussels. Use at most five read-only queries. Report missing evidence, suggest up to two experiments and stop before export.”
4. **Review the evidence.** Check dates, filters, tracking changes and distinct users. For each rate, record the source, time zone, numerator and denominator. Ask what could explain the result and which evidence would change the recommendation. A recording alone cannot establish intent.
5. **Approve the handoff.** Follow the [approval steps](reports/investigation-workflow.md#propose-and-export-initiatives). Save accepted rows in `exports/approved.json` and use that input with a new output filename in the offline command. Review the CSV before importing it.

Keep live reports, query inputs, private comments, recordings, identifiers, credentials and exports outside Git. Only share material authorized for the model and tools you use.

## How I evaluated the agent

I reviewed seven fictional cases with AI assistance. The first five tested how Codex interprets incomplete evidence and handles approval. The last two tested whether stronger evidence changed what it recommended doing first. I reviewed one written answer per case. Live data retrieval and repeatability still need separate checks.

[Read the cases, scoring criteria and original answers](EVALUATION.md) · [View the CSV tests](tests/export-simple-csv.test.mjs)

## Author

**Gianluca Fino**

Product Manager passionate about AI, Product Management, and building practical tools that transform data into decisions.

- Portfolio: [https://gianlucafino.com](https://gianlucafino.com)
- [GitHub repository](https://github.com/finogianluca/product-intelligence-agent)

## License

[MIT](LICENSE)
