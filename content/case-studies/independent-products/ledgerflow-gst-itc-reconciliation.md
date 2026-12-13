---
title: LedgerFlow GST: proving every rupee of input tax credit before it is claimed
date: 2026-12-13
updated: 2026-12-13
nav: LedgerFlow GST reconciliation
summary: An input-tax-credit reconciliation platform I built alone. It ingests purchase registers and government return data, reconciles them, and keeps each tenant's data isolated down to the database row. Matching against proof of receipt is the next phase.
project: independent-products
layer: Applications & integration
order: 23
stack: [FastAPI, Next.js, PostgreSQL, Redis, Docker]
tags: [gst, reconciliation, multi-tenant, rbac, ai-assisted-engineering]
problem: |
  A company can reduce its tax by the credit on what it buys, but only if each invoice is eligible, was actually received, was reported by the supplier, and is claimed on time. In a large organisation the evidence sits in six to ten different systems, and the rules are strict and invoice-level.
solution: |
  LedgerFlow ingests purchase registers and the government return data, reconciles them in several passes, and records a decision for each invoice. The design extends this to a three-way match against operational proof such as goods receipts, and builds a claim only from verified entries. Each tenant's data is separated at every layer.
heroTitle: Check the credit before the claim, not after the notice
intro: LedgerFlow is an enterprise workbench for verifying and settling input tax credit across several entities and ERPs. The design starts from the failure modes the rules create, then maps each one to a mechanism in the system.
role: Solo Product Builder
scope: The problem analysis, the data model, the reconciliation engine, tenant isolation and roles, the web workbench, and the documentation set
closingText: Happy to go deeper on the failure-mode matrix, the tenant isolation, or the reconciliation design.
outcomes:
  - value: Phase 1
    label: Complete: tenant onboarding, roles, ingestion, reconciliation, and the ledger interface. Phase 2 is planned
  - value: 4
    label: Layers of tenant isolation, including PostgreSQL row-level security
  - value: 12
    label: Backend and database isolation tests that run in Docker
scaffold: false
---

## Problem · The truth is in too many places

- **Many sources.** Several ERPs, goods receipts, expense apps, and emailed invoices all feed one purchase register.
- **Strict, time-bound rules.** Claiming more than the government record shows triggers automated notices, an unclaimed invoice can pass its deadline and be lost, and restricted expense types must never be claimed.
- **Evidence is hard to produce later.** An audit asks for the proof for each invoice, years after the work.

## Solution · A ledger of decisions with evidence

| Part | What it does |
| --- | --- |
| Multi-source feeds (built) | Bulk upload of purchase registers and government return data |
| Reconciliation (built, three-way planned) | Multi-pass matching of the register against the government feed today. Proof of receipt and payment feeds, for a full three-way match, are the next phase |
| Eligibility rules (designed) | Automatic routing of suspect items, such as restricted expense types and place-of-supply mismatches |
| Time-bar radar (planned) | A countdown on every unmatched invoice, with reminders at 90, 60, and 30 days |
| Claim gate (designed) | The claim is built only from verified entries, and a large difference blocks sign-off unless someone records a reason |
| Roles and audit | Analyst, approver, and admin roles with an audit trail |

## Architecture · A tenant boundary at every layer

```flow
title: How one invoice becomes a claim
Feeds | register, receipts, government data
-> ingest
FastAPI | validates and normalises into one canonical model
-> per-tenant rows
PostgreSQL | row-level security keeps each tenant apart
-> reconcile
* Reconciliation engine | matches, classifies, and records the decision
-> verified entries only
Workbench | review drawer, approvals, and the claim
```

### Implementation notes

- **Isolation is enforced in the database.** Row-level security means a bug in the application still cannot read another tenant's rows.
- **One versions file.** Every runtime version lives in one file and a script checks that the containers, packages, and environment agree.
- **The workbook is the source of truth.** A generated Excel workbook records the data model and samples, and demo data is seeded from it.

## What is different · Designed from the failure modes

- **A mitigation matrix comes first.** The documentation lists each major risk, its cause and impact, and the exact mechanism that contains it, before the code is written.
- **The system is designed to refuse to guess.** An invoice with no proof of receipt stays unverified, and it cannot enter a claim.
- **Roles are narrow.** An analyst can upload and view reconciliations but cannot run them or manage users.

## Process · How it was built

The work follows a document trail: problem statement, industry evaluation, solution proposals, the mitigation matrix, the architecture, the data model, service flows, and the technology rationale. Active context and a plan file carry state between sessions. Backend, integration, and database isolation tests run in Docker, and the diagrams and workbook are regenerated by scripts rather than drawn by hand.

## Trade-offs · Honest limits

- **Phase one is a working MVP.** Tenant onboarding, the four isolation layers, roles, bulk ingestion, the ledger interface, and the Excel source of truth are complete. Phase two covers receipt and payment feeds, the three-way match, the event-sourced ITC ledger, and the time-bar timers.
- **Rules need review.** Tax rules change, so the eligibility rules are data a specialist should review, not code to trust blindly.

## Next steps · Where it could go

- Phase two: receipt and payment feeds, the three-way match, the event-sourced ledger, and the section 16(4) timers.
- Connectors for specific ERPs.
