---
title: ArchMap: architecture diagrams that are generated, not drawn
date: 2026-12-13
updated: 2026-12-13
nav: ArchMap diagrams
summary: A tool I built alone that turns a small JSON description, or Terraform code, into a clean architecture diagram in one HTML file. It runs on your own computer, makes no AWS calls, and refuses to draw a diagram it cannot justify.
project: independent-products
motif: network
layer: Product engineering
order: 25
stack: [JavaScript, Node.js, Terraform, HTML, SVG]
tags: [architecture-diagrams, terraform, documentation, deterministic-tooling]
problem: |
  Architecture diagrams are drawn by hand, drift from the real system within weeks, and look different for every author. Tools that guess the system from a scan can produce a confident picture that is wrong.
solution: |
  ArchMap takes a JSON description of the system, or Terraform code with no credentials, and draws it the same way every time. It supports eleven diagram types and writes one self-contained HTML file. If the description is incomplete or contradictory, it stops and says why.
heroTitle: Draw the system from a description, and trust the picture
intro: ArchMap makes the diagram a build output. The JSON is the source of truth, the drawing is deterministic, and nothing leaves your machine.
role: Solo Product Builder
scope: The diagram engine, the Terraform reader, the validation rules, the output format, and the rulebook and documentation
closingText: Happy to go deeper on the validation rules, the Terraform reader, or how the output stays the same from run to run.
outcomes:
  - value: 11
    label: Diagram types from one description format
  - value: 0
    label: AWS calls or credentials needed, including for Terraform input
  - value: 1
    label: Self-contained HTML file as the output
scaffold: false
---

## Problem · Pictures drift, and guesses mislead

- **Hand-drawn diagrams go stale.** Nobody updates the box when the system changes.
- **Every author draws differently.** A set of diagrams looks like it came from five teams.
- **Auto-discovery can be wrong.** A tool that infers the system may draw something plausible and false.

## Solution · A description in, a diagram out

| Input | Result |
| --- | --- |
| A JSON description | A diagram of the chosen type, laid out the same way each run |
| Terraform code | A first draft with no cloud credentials and no network calls |
| Code analysis | A starting description and a story mode that walks through the flow |

## Architecture · A deterministic pipeline

```flow
title: From description to diagram
Description | JSON or Terraform
Validate | refuse bad input
Layout | fixed rules
Render | one HTML file
Validate -> Layout
Description -> Validate
Layout -> Render
* Validate
```

### Implementation notes

- **Deterministic.** The same input always gives the same output, so a diagram can be reviewed in a pull request.
- **Local only.** There are no AWS calls, and the file stays on your computer.
- **Refuses a bad diagram.** A missing link, a duplicate name, or an impossible connection is an error and not a quiet fix.

## What is different · The system is never guessed

- **The description is the contract.** ArchMap draws what it is told. It does not infer hidden parts.
- **A rulebook for agents.** `RULEBOOK.md` and `AGENTS.md` tell an AI assistant how to write a valid description, so generated input follows the same rules as hand-written input.
- **One file to share.** The output opens in any browser, with no server or installer.

## Process · How it was built

The tool was built in small commits, around two dozen in total, with the validation rules written before the layouts. Each diagram type has examples that double as tests.

## Trade-offs · Honest limits

- **Terraform gives a draft.** Values known only at run time are not visible, so a person reviews it.
- **Fixed layout.** Predictable results come at the cost of fine manual positioning.

## Next steps · Where it could go

- More input formats beyond Terraform.
- Export to image and document formats.
