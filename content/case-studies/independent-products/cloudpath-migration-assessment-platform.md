---
title: CloudPath: turning raw VMware discovery exports into an AWS migration business case
date: 2026-12-13
updated: 2026-12-13
nav: CloudPath assessment platform
summary: A migration-assessment platform I built alone. It reads discovery exports, classifies every server with fixed rules, prices it against live AWS catalogs, and produces the report, wave plan, Terraform, and executive deck, with no AI guessing in the numbers.
project: independent-products
layer: Migration & strategy
order: 20
stack: [Node.js, SQLite, Terraform, AWS Pricing, AWS MAP]
tags: [migration, map-assessment, tco, terraform, deterministic, ai-assisted-engineering]
problem: |
  A migration assessment starts from a spreadsheet export of someone else's data centre. It has to be read, cleaned, classified, priced, and turned into a plan, and each of those steps is usually manual, slow, and hard to audit. If the export is incomplete, every number built on it is quietly wrong.
solution: |
  CloudPath reads RVTools, Migration Evaluator, and Transform Discovery exports directly. Every server is classified by a fixed, readable rule set, sized and priced against live AWS price catalogs, and rolled up into a TCO, a migration wave plan, a target network design, modular Terraform, and a client-ready PowerPoint deck. The same file always produces the same result.
heroTitle: From a discovery export to a migration plan, with numbers you can trace
intro: CloudPath turns the raw inventory of an on-premises estate into an AWS migration business case. There is no AI model in the calculations: every figure traces back to a spreadsheet column and a rule written in the source, so the output can be audited and repeated.
role: Solo Product Builder
scope: Discovery ingestion, the classification and sizing rules, live pricing, wave planning, the Terraform generator, the executive deck, and the RFP-response module
closingText: Happy to go deeper on the classification rules, how the export gaps were caught, or how I keep a rules-based tool honest.
outcomes:
  - value: None
    label: AI or ML calls in the calculations, so the same file always gives the same answer
  - value: 100+
    label: Written architecture decision records behind the design
  - value: 166
    label: Automated checks across the assessment engine, the RFP module, and the running platform
scaffold: false
---

## Problem · The numbers are only as good as the export

An assessment turns a spreadsheet of virtual machines into a business case. Three things go wrong in practice:

- **Reading the files is slow and brittle.** The usual spreadsheet libraries take tens of seconds on a large export and add fragile dependencies.
- **The inventory can be incomplete without any warning.** In one real export the raw scan listed 245 machines, but the summary file the assessment was built from held 147. About 40% of the estate had been dropped silently, and every cost figure undercounted to match.
- **The reasoning is hard to defend.** A client asks why a server is classed as "replatform", and nobody can point to the rule.

## Solution · One tool from export to deliverables

The platform reads native RVTools workbooks as well as Migration Evaluator and Transform Discovery sets, and produces:

| Output | What it contains |
| --- | --- |
| Assessment report | Per-server classification, sizing, and cost, split by environment |
| TCO | Priced from live AWS catalogs, including real database instance classes and per-engine rates |
| Migration waves | A candidate wave plan, with overrides an analyst can apply and keep |
| Target design | A landing-zone network layout and modular Terraform |
| Executive deck | A real, downloadable PowerPoint for the client meeting |

A second module drafts responses to tender documents with an AI agent, held to written evidence rules and a fixed eight-phase workflow.

## Architecture · A small server and a rules engine

```flow
title: How an export becomes a plan
Browser | analyst uploads the export
-> HTTPS
Node server | validates the file, keeps the source for re-analysis
-> streams the file
Streaming parser | reads the spreadsheet's XML directly, no spreadsheet library
-> clean inventory
* Rules engine | classifies, sizes, and prices every server
-> results
Generators | report, Terraform, wave plan, PowerPoint
```

### Implementation notes

- **No runtime dependencies.** The web server and the parser use only what ships with Node and the operating system, so it runs the same on Windows, Linux, and macOS.
- **Fixed rules, readable in the source.** The classification covers four of the seven migration strategies today. A power-state, an operating-system, or a database-engine match decides the class, and the rule is named.
- **The source file is kept.** Because the original export is retained, an engine fix or a corrected rule can be re-run on an existing assessment instead of asking for the file again.

## What is different · Reconciling instead of trusting one file

- **The export is checked against the raw scan.** After the missing-machines case, the raw discovery data is loaded and reconciled with the summary file, so a silent gap becomes a visible warning.
- **A self-check on every run.** Each assessment validates its own totals and sizing for sanity before anything is written.
- **Overrides are a first-class feature.** Analysts can reclassify a server, a domain controller, a firewall, a load balancer, or a wave, and those decisions survive re-analysis.

## Process · How it was built

The project keeps its decisions in writing: more than a hundred architecture decision records, each with the problem, the decision, and the consequences. Work with AI coding tools follows a written AGENTS.md. Each change ends with the automated checks, and the testing guide lists what each suite covers.

## Trade-offs · Rules, not machine learning

- **Four of seven strategies.** Retain, relocate, and repurchase are not classified by the engine yet, and the documentation says so.
- **Rules need care.** A fixed rule set is only as good as the rules, which is why overrides and the reconciliation check exist.

## Next steps · Where it could go

- Classify the remaining three strategies.
- Add more discovery formats as new export types appear.
