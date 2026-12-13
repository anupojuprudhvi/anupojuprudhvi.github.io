---
title: Team Workload Hub: a capacity view built from the spreadsheets people already fill in
date: 2026-12-13
updated: 2026-12-13
nav: Team Workload Hub
summary: A capacity and utilisation dashboard I built alone. It reads the Excel and CSV workbooks engineers already keep, so nothing is typed twice, and shows who is available, what is billable, and what needs attention for any month.
project: independent-products
motif: monitor
layer: Product engineering
order: 26
stack: [Python, FastAPI, SQLAlchemy, SQLite, React, Vite, Recharts, Docker Compose]
tags: [capacity-planning, utilisation, dashboards, excel-import, rbac]
problem: |
  Managers ask who is free next month and what is billable, and the answer sits in a dozen personal spreadsheets. Building the picture by hand is slow, goes stale, and the numbers rarely add up.
solution: |
  The hub imports the workbooks the team already fills in, by upload or by pasting from Excel, and turns them into one live view per month. It shows availability, bookings against capacity, billable share, and a list of what needs attention.
heroTitle: One view of who is free, and who is overbooked
intro: Team Workload Hub is a capacity dashboard for delivery teams. It starts from the spreadsheets people already keep, so adopting it costs nobody a new habit.
role: Solo Product Builder
scope: The API, the import and validation rules, the dashboard, the access roles, the report export, and the container packaging
closingText: Happy to go deeper on the import rules, the allocation checks, or how the numbers are kept consistent between the screen and the export.
outcomes:
  - value: 0
    label: Double entry. The data comes from the workbooks people already fill in
  - value: 1
    label: Response per page load, from a single dashboard endpoint
  - value: Checked
    label: Allocation findings flag overbooked people and unaccounted time
scaffold: false
---

## Problem · The answer lives in many spreadsheets

- **Capacity is guesswork.** Without a shared view, free time and overbooking are found late.
- **Numbers disagree.** The screen, the report, and the spreadsheet each add things up differently.
- **New tools get ignored.** A tool that asks people to retype their work does not last.

## Solution · Import what exists, show what matters

| Area | What it does |
| --- | --- |
| Import | Upload Excel or CSV, or paste from Excel with a preview that writes nothing. Columns are matched by alias, rows are validated, and names are matched to the roster |
| Overview and trends | Availability, billable split, and task status for a month, with trends and a people-by-month heatmap |
| Accounts and projects | One card per account with its projects, people, open tasks, and what needs attention |
| Allocation | Booked against capacity per person, unaccounted time, and the findings that need a decision |
| Access | Roles for admins and engineers, so people edit only their own numbers |
| Reports | A weekly report and an Excel export built from the same aggregations as the screen |

## Architecture · One response per page

```flow
title: From workbook to decision
Workbook | Excel or CSV
Import | validate and match
Store | SQLite
Services | monthly, trends, allocation
Dashboard | one response
Workbook -> Import
Import -> Store
Store -> Services
Services -> Dashboard
* Services
```

### Implementation notes

- **One query path.** The monthly summary, the analytics, and the export all read from the same service layer, so the report matches the screen.
- **Preview before write.** A paste is parsed and checked in full before anything is saved.
- **Packaged to run anywhere.** Docker Compose starts the dashboard, the API, a live log viewer that stays local, and an optional temporary public link.

## What is different · Rules from data, not opinion

- **Thresholds come from the data.** A tool measures a month against each candidate threshold, so the limits in the allocation checks are picked from real bookings.
- **Planning is first-class.** Leave and a person's own confirmation that the numbers are right feed the capacity maths.
- **Scope is stated.** The roadmap says what the hub is and what it is not: a capacity and utilisation view, and not a ticketing tool. Each item names how to know it is done.

## Process · How it was built

Work follows a written roadmap with a done condition for each item, a task ledger, and a handoff file so a new session starts from the repository, not from memory. A scripted check runs the stack and every sign-in rule before a change is called done.

## Trade-offs · Honest limits

- **SQLite.** It suits one team on one host, and a larger rollout would move to a server database.
- **Planned against booked.** Per-project planning and a quarter-view timeline are on the roadmap and not built.

## Next steps · Where it could go

- Planned against booked percentage per project.
- A quarter view and drag-to-reschedule on the timeline.
