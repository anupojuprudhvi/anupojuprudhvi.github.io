---
title: Consumer app · Supabase and Vercel to AWS, MAP assessment
date: 2026-12-13
nav: Consumer app MAP assess
label: Migration assessment
heading: Assessing a lean, managed AWS design for a mobile and web app built on a backend-as-a-service
project: partner-engagements
layer: Migration & strategy
order: 31
stack: [AWS Amplify, Amazon Cognito, API Gateway, AWS Lambda, Amazon RDS for PostgreSQL, Amazon S3, Amazon SQS, Terraform, GitHub Actions]
tags: [migration, map-assess, serverless, supabase, cognito, well-architected, architecture-options]
summary: An AWS MAP assessment for a consumer mobile and web app running on a backend-as-a-service and a front-end host. The work produced a go or no-go view, a lean target architecture with the risks marked, and an honest answer to whether moving was worth it.
problem: |
  A consumer app with a mobile client and a web client ran on a backend-as-a-service for sign-in, data, files, and functions, with a separate host for the web app. The team wanted to know whether moving to AWS made sense, and if so which parts to move. Staying where they were was a valid answer. The design also had to stay small and mostly billed by use, because the product is early.
solution: |
  Ran a structured assessment, not a migration. Took an inventory of the apps, functions, data rules, and sign-in methods, compared several target designs, and developed one lean, managed option in depth. Every claim in the design was marked as a fact, an assumption, or something that must be proven by a technical test before anyone relies on it.
flowLabel: From inventory to a lean target design
flow:
  - step: Inventory and discovery
    note: Questionnaire, working sessions, and a code and configuration inventory of the apps, the edge functions, the database rules, and the outside services that stay.
  - step: Options and trade-offs
    note: Several designs compared, from staying put to hybrid to fully on AWS, with the weaker options superseded and kept on record.
  - step: Lean target design
    note: Managed web hosting, a managed identity service, one API behind a firewall, functions, a managed PostgreSQL database, and object storage, with no servers to patch.
  - step: Assurance and business case
    note: A Well-Architected review, a migration strategy by workload, a running-cost comparison, and a list of what must be tested first.
enables: |
  A decision the team could make with open eyes: which parts to move, what must be proven first, and what to ask for before any switch-over.
---

## Assessment · Decide whether to move, and say what is not known

The assessment answered one question: should this app move off its current platform, and if so how. Application changes and infrastructure provisioning were out of scope. The most useful early move was to separate three kinds of statement in every document: facts from the team's own inventory, design assumptions to confirm, and items that need a technical proof. A recommendation that hides its unknowns is not much use at a go or no-go gate.

### Implementation notes

- **Inventory before opinion.** The functions, the database access rules, the places the apps call the backend, and the outside services were counted from the code and configuration, so the design rested on the system as it is.
- **Options kept on record.** Earlier designs that lost out were labelled superseded and kept, so the reasoning was visible.
- **Cost described as running cost.** Comparisons were labelled as running cost before migration cost, because one-time migration, parallel-run, and services effort was not yet estimated and was left blank on purpose.

## Architecture · A lean, managed design

The favoured option replaced the front-end host and the backend platform with AWS services that mostly bill by use:

| Today | In the design | Role |
| --- | --- | --- |
| Front-end host | AWS Amplify Hosting | Serves the web app and its server-side routes |
| Backend sign-in | Amazon Cognito with Amazon SES | Email, Apple, and Google sign-in |
| Backend API | CloudFront, API Gateway, AWS Lambda | One entry point for both apps, behind a web firewall |
| Edge functions | AWS Lambda | The same jobs, moved from one runtime to another |
| Backend database | Amazon RDS for PostgreSQL | Automated backups and point-in-time recovery |
| Backend storage | Amazon S3 | Files through short-lived signed links |
| Database webhooks | An outbox table, Amazon SQS, and a scheduled sweep | Notifications sent after a change is saved, with retries |

- **Functions placed by what they touch.** Functions that use the database run inside the private network, and functions that call outside services run outside it. That avoids a NAT server and its cost.
- **Notifications that are not lost.** The change and a note that it needs sending are saved together, sent to the queue straight away, and a sweep catches anything missed. Consumers are written to ignore repeats.
- **Infrastructure as code.** The design is described in Terraform, kept in GitHub, and applied by a pipeline using a short-lived role instead of stored keys.

## Security & Governance · Identity and access carried across

- **User IDs stay the same.** Records link to each person's existing ID, so the new identity service stores it and puts it in the token.
- **Password import.** The managed identity service can import existing password hashes, so a reset should not be needed, with the hash settings still to prove.
- **Apple and Google sign-in.** Native buttons are kept and the token is checked in a sign-in step, with a fallback to the hosted screen if the test fails.
- **Database access rules.** The existing row-level rules may keep working if each request tells the database who is signed in. If that fails, the rules are rebuilt in the API, which is much more work, so it is flagged early.
- **Firewall cannot be bypassed.** Direct access to the API address that skips the firewall has to be closed.

## Outcome · A decision with its risks in view

The deliverables were a business case, a comprehensive assessment report, a migration strategy by workload, a high-level architecture with request and sign-in flows, and a Well-Architected review. The work also named what the team needed to provide: usage reports, invoices, sign-in settings, and how long an unplanned outage would be acceptable. It flagged a switch-over risk that is easy to miss: installed mobile apps that cannot be forced to update keep calling the old system, so a release that can require an update must ship well before any switch.
