---
title: Tracewell: ticketing and delivery tracking that keeps its evidence
date: 2026-12-13
updated: 2026-12-13
nav: Tracewell delivery tracking
summary: A ticketing, planning, and delivery-tracking product I built alone in Go. Work moves from request to release with sprints, change control, delivery evidence, and an audit trail, and the product plan says plainly what is built and what is still planned.
project: independent-products
motif: monitor
layer: Product engineering
order: 22
stack: [Go, PostgreSQL, Docker, Playwright]
tags: [ticketing, delivery, sprints, rbac, ai-assisted-engineering]
problem: |
  Delivery work is tracked in one tool, the code in another, and the proof that something shipped in a third. When someone asks what changed, who approved it, and what was deployed, the answer takes a search through all three.
solution: |
  Tracewell follows work through the whole delivery life cycle: requests, bugs, incidents, sprints with burndown, releases, and change control. Tickets link to the repositories, pull requests, pipelines, and deployments that prove the work was done. It is not tied to cloud work, though it ships optional AWS planning templates.
heroTitle: Track the work, and keep the proof next to it
intro: Tracewell is a ticketing and delivery-tracking product for software and IT teams. It keeps the evidence of delivery attached to the ticket, so the history of a change can be read in one place.
role: Solo Product Builder
scope: The Go server, the plain browser front end, the planning and sprint features, access roles, delivery evidence, reports, and the documentation and task board
closingText: Happy to go deeper on the data model, the access roles, or how I keep a large product honest about what is built.
outcomes:
  - value: 900+
    label: Commits since September 2026, each a small, complete change
  - value: Opt-in
    label: AI sharing needs workspace approval plus a per-project choice, and shows what is shared
  - value: Planned
    label: Multi-client isolation is on the roadmap and is labelled as not built
scaffold: false
---

## Problem · The proof of delivery is scattered

- **Tickets, code, and deployments live apart.** Answering "what shipped and who approved it" means joining three systems by hand.
- **Plans drift from reality.** A baselined plan, its changes, and the sprint board rarely agree.
- **Tools overclaim.** A product page may promise features that are only on a roadmap.

## Solution · One workflow from request to evidence

| Area | What it does |
| --- | --- |
| Tickets | Requests, bugs, incidents, and tasks with owners, due dates, subtasks, comments, and attachments |
| Planning | A baselined work breakdown with change control, sprints with burndown, a portfolio view, and per-person workload |
| Delivery evidence | Links to repositories, pull requests, pipelines, and deployment records, with approval for deployment requests |
| Access | Workspace and project administrators, editors, and viewers, plus teams, departments, and reporting managers |
| Reports | A dashboard, a needs-attention panel, and a downloadable management workbook |
| Workflows | Administrator-defined statuses, types, transitions, and custom fields with version review and recovery |

## Architecture · A plain server and plain assets

```flow
title: Work to evidence
Request | ticket
Plan | sprint, baseline
Change | approval
Release | deploy record
Evidence | linked proof
Request -> Plan
Plan -> Change
Change -> Release
Release -> Evidence
* Evidence
```

### Implementation notes

- **One Go server.** It serves plain browser assets and stores data in a JSON file or in PostgreSQL. Node is used only to build and verify the front-end assets.
- **The server decides who you are.** Session identity, not what the browser sends, sets the audit trail.
- **Conflicts are visible.** When two people edit one ticket, a draft is preserved for an explicit review instead of being overwritten.
- **Snapshots with a safety copy.** Workspace snapshots are validated before restore, and a safety copy is taken first.

## What is different · It says what it does not do

- **Status is stated honestly.** The README separates what is delivered from what is planned. Multi-client isolation, delegated document permissions, and ticket search over documents are described as planned, not current.
- **AI is opt-in and previewed.** AI assistance stays off until an operator configures it, needs workspace approval and a per-project opt-in, and shows exactly what would be shared. The built-in provider is simulated, and no real provider is connected yet.
- **Estimates are labelled.** Estimated effort and savings are marked as estimates, and a missing value stays "unknown" instead of becoming a guess.

## Process · How it was built

Work is claimed from a written task board, and a handoff file carries the state from one session to the next, so no chat history is needed. The repository has one set of agent instructions, and a rule from the owner that changes are committed locally and tested on a schedule. Each change ships with its own focused tests, and the documentation records the decisions and the release-readiness checks.

## Trade-offs · Honest limits

- **Single workspace today.** The product runs one workspace. Running several clients on one installation is planned and not available.
- **Plain assets, not a framework.** The front end is hand-built, which keeps it light, and asks for more care as it grows.

## Next steps · Where it could go

- Multi-client isolation from the written roadmap.
- A real AI provider behind the existing approval and preview controls.
