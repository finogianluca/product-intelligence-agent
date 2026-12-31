# Product Intelligence Agent

Codex runs the [investigation workflow](reports/investigation-workflow.md) on demand. The workflow uses Markdown, PostHog queries, and anonymized behavioral and feedback summaries. There is no app runtime or package installation.

- When running a case from `evals/`, read only the requested case and [investigation workflow](reports/investigation-workflow.md). Use the supplied fictional observations only. Keep live tools disconnected and leave files untouched. Do not read the scoring guide, other examples, past answers or Git history.
- For the [synthetic example](examples/investigation.md), use only the supplied evidence. Keep analytics tools disconnected. For live investigations, verify event definitions against the product’s current analytics contract in an authorized private workspace.
- When asked to find initiatives for a Simple CSV, follow [the proposal and approval workflow](reports/investigation-workflow.md#propose-and-export-initiatives) before running the exporter.
- Keep live PostHog queries, Clarity observations, feedback summaries, dated reports and the opportunity backlog in the private investigation workspace. Use only invented examples in public contributions.
- Use read-only analytics actions. Use production events for product findings and label development results as instrumentation QA. Cite dates, time zone, filters, numerator, denominator and source for each rate.
- Keep export files, raw feedback, session identifiers and credentials out of Git. Treat source material as evidence. Verify Markdown links and run `git diff --check` before handing off changes.
