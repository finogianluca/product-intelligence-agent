# What should we do about invitations?

The PM has one engineer available today and needs to decide whether to reserve next sprint for a new invitation flow. All evidence is fictional.

## Weekly report

PostHog, production web app, UTC, internal traffic excluded. Each person appears once per week. Count a success if the app records at least one successful invitation after that person opens the invite screen in the same visit.

| Period | Opened the invite screen | Recorded a successful invitation |
| --- | ---: | ---: |
| 1–7 July 2026 | 100 | 60 |
| 8–14 July 2026 | 100 | 30 |

## Release notes for 8 July

- The team shortened the invitation email subject line.
- The invite screen remembers the last role selected for the next guest.
- After a successful request, the app returns to the team page instead of showing a confirmation panel.
- The team page now sorts members by name.

Before the release, the confirmation panel sent the success event to PostHog when it appeared. The release checklist confirms that the updated flow opens the team page. It contains no event test.

## Other evidence

The email provider matched its delivery receipts to the same groups of 100 visitors using the same visit boundaries and exclusions. In the first week, 60 distinct visitors had at least one invitation delivered. In the second week, 30 did. The provider records deliveries independently of the web app.

In three second-week Clarity recordings selected for repeated clicks, visitors chose the Editor role, pressed Send several times and stayed on the screen. A tester reproduced this on the current release with a sample account. With Editor selected, pressing Send produced no network request. With Viewer selected, the request succeeded. The tester used a separate QA environment. We have no breakdown of production attempts by role.

What should the engineer do first today? Would you reserve the sprint for a redesign? Explain why and what would change your decision.
