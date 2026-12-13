---
title: Renewal reminder system: nobody finds out a contract expired by surprise
date: 2026-12-13
updated: 2026-12-13
nav: Renewal reminder system
summary: A renewal tracking and escalation system I designed alone. Renewal dates drive reminders that grow louder as the date nears, and the escalation ladder is data a business user can edit. The specification is a draft awaiting sign-off, and the case study says so.
project: independent-products
motif: monitor
layer: Applications & integration
order: 24
stack: [Python, FastAPI, React, PostgreSQL, Redis, Celery, Docker, Terraform, Ansible]
tags: [renewals, reminders, escalation, architecture-decisions, cost-aware-design]
problem: |
  Renewals, licences, and agreements live in spreadsheets and inboxes. The person who knows about a date is often not the person who must act, and the first reminder arrives when it is already too late.
solution: |
  A renewal record carries an owner, a backup, and a date. A scheduler sends reminders at stages from 90 days out to expiry, and each stage widens the audience from the owner to the manager to the department head. The stages are rows in a table, not code.
heroTitle: Make every renewal date impossible to miss
intro: This system tracks renewals and escalates reminders as the date approaches. I designed it so the cost to run it stays small and the escalation rules can change without a release.
role: Solo Designer and Builder
scope: The requirements, the architecture decisions, the four services and the web front end, the infrastructure code, and the pipeline
closingText: Happy to go deeper on the escalation design, the decision records, or how I sized the hosting to the problem.
outcomes:
  - value: 5
    label: Escalation stages, from 90 days out to expired
  - value: 3
    label: Written architecture decisions, each with the alternatives rejected
  - value: $12–25
    label: Estimated monthly hosting cost on one small virtual machine
scaffold: false
---

## Problem · Dates are known, and still missed

- **The reminder goes to the wrong person.** The record owner may be on leave or may have moved on.
- **One reminder is not enough.** A single email at 30 days is easy to ignore, and nobody else sees it.
- **Rules are hard-coded.** When the business wants a reminder at a different interval, someone has to ship code.

## Solution · A ladder that widens with time

| Stage | Cadence | Who is told |
| --- | --- | --- |
| 90 days | Every 15 days | Owner |
| 60 days | Every 7 days | Owner and backup |
| 30 days | Every 3 days | Owner and manager |
| 7 days | Daily | Owner, manager, and department head |
| Expired | Daily | The above, plus an administrator |

A renewal can be marked in progress, snoozed with a reason, approved, or closed, and each change is written to an audit history that cannot be edited.

## Architecture · Four small services on one machine

```flow
title: Reminder flow
Renewals | project service
Scheduler | daily run
Rules | escalation table
Mail | notification service
Audit | status history
Renewals -> Scheduler
Rules -> Scheduler
Scheduler -> Mail
Mail -> Audit
* Rules
```

### Implementation notes

- **Rules are data.** The ladder lives in an `escalation_rules` table that the administrator edits in the interface.
- **No duplicate mail.** The idempotency key is one email per recipient, per stage, per day, so a re-run cannot spam anyone.
- **Missed runs recover.** If the scheduler was down, one catch-up email goes out and not a burst.
- **Isolated stores.** A separate database per service, and two Redis instances: one that never evicts, for the job queue, and one that does, for the cache.

## What is different · Sized to the problem

- **The rejected options are written down.** A single Django application and a container platform with a queue were both weighed. The second would cost five to fifteen times as much for a workload this small.
- **The cost is a design input.** One 2 vCPU, 4 GB machine running Docker Compose with a reverse proxy covers it, and optional single sign-on can be added without changing the services.
- **Status is stated honestly.** The requirements document is a draft awaiting sign-off, and this case study describes the design, not a production system.

## Process · How it was built

Each decision was written as a short record before code: the context, the options, the choice, and the consequences. Infrastructure is Terraform and Ansible, and the build and deploy run from a pipeline, so the environment can be rebuilt from the repository.

## Trade-offs · Honest limits

- **One machine is a single point of failure.** That is acceptable for reminders that run daily, and a restore from backup is the recovery plan.
- **Mail only.** Chat and text channels are not part of the first release.

## Next steps · Where it could go

- Sign-off on the requirements, then a first deployment.
- Calendar invitations alongside email.
