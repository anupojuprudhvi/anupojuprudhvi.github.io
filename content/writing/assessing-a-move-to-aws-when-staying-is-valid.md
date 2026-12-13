---
title: Assessing a move to AWS when staying put is a valid answer
summary: |
  A migration assessment should help a team decide, not sell the move. Marking every claim as a fact, an assumption, or something to prove keeps the recommendation honest.
date: 2026-12-13
tags: [Cloud migration, AWS, Migration assessment, Architecture]
related: [partner-engagements/consumer-app-supabase-to-aws-map-assessment]
---

A small product team asked a fair question: should the app leave its current backend platform and move to AWS? Staying was a real option. The assessment's job was to give them enough to decide, not to argue for the move.

Three habits made that work.

## Count the system before you design for it

Before any option was drawn, the apps, the functions, the database rules, the sign-in methods, and the outside services were inventoried from the code and configuration. A design that rests on the system as it is can be checked later. A design that rests on how the team remembers the system cannot.

## Label every statement

Each claim in the design carried one of three marks:

- **A fact**, taken from the inventory or a document.
- **An assumption**, a design choice the team should confirm.
- **To prove**, something that needs a technical test before anyone relies on it.

This changes what a go or no-go meeting talks about. The risky items are on the page, with the test that would settle each one, instead of buried in a confident diagram.

## Keep losing options on record

Several designs were compared, from staying put to a hybrid to a full move. The ones that lost were marked superseded and kept, with the reason. Months later, someone who asks "why not the hybrid?" finds the answer in the folder.

## Separate running cost from migration cost

A comparison of monthly running cost is useful, and it is not the whole cost. One-time migration effort, a period of running both systems, and professional services are real, and leaving them blank on purpose is better than guessing. An empty cell is an honest "not yet estimated". A made-up number is not.

## Look for the switch-over trap

The risk that is easiest to miss is not in the cloud design. Installed mobile apps keep calling the old system until people update, and an update cannot be forced on old copies. A release that can require an update has to ship well before any switch, and the plan needs a notice period.

## What the team got

A lean, managed target design with the weak spots named, a list of what must be tested first, and a clear request for the information still missing. Whether they move is still their decision, and now it rests on evidence.

For the full write-up of this assessment, see the [case study](../case-studies/partner-engagements/consumer-app-supabase-to-aws-map-assessment.html).
