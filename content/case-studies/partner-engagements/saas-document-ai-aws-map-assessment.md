---
title: Document AI SaaS · Azure to AWS, MAP assessment
date: 2026-12-13
nav: Document AI SaaS MAP assess
label: Migration assessment
heading: Assessing a multi-tenant AWS platform for a retrieval-augmented document product
project: partner-engagements
layer: Migration & strategy
order: 32
stack: [AWS Amplify, Amazon Cognito, Amazon ECS Fargate, Amazon Bedrock Knowledge Bases, Amazon Aurora PostgreSQL, pgvector, Amazon S3]
tags: [migration, map-assess, rag, multi-tenant, bedrock, aurora, tenant-isolation]
summary: An AWS MAP assessment for an early document question-and-answer product running as a single-tenant MVP on another cloud. The work compared two AWS designs for indexing and search, set out how customers are kept apart, and kept every unproven claim labelled.
problem: |
  A young software company had a working MVP that lets organizations upload documents, ask cited questions against them, and draft new documents from templates. It ran on a basic setup on another cloud and called an outside AI provider. The question was whether to move it to a multi-tenant software-as-a-service platform on AWS, and how, without committing before the facts were in.
solution: |
  Ran an assessment, not a migration. Documented how the current retrieval pipeline works, then designed two AWS options that share the same front end, sign-in, and Python application logic and differ only in how documents are indexed and searched. Compared them on the work the company would own, search quality, consistency, customer separation, citations, and recovery.
flowLabel: How the two options differ
flow:
  - step: Sign-in and front end
    note: A web front end on managed hosting with a managed identity service. The browser talks only to the front end, which passes the user's token to the API.
  - step: Python API on containers
    note: The API stores uploads in object storage with the owning organization recorded, and checks every result before it reaches the AI model.
  - step: Indexing, two ways
    note: Option 1 hands splitting and embedding to a managed knowledge-base service. Option 2 uses a worker the company builds, saving passages, vectors, and status in one database transaction.
  - step: Search and answer
    note: The API retrieves the best passages for that organization only, and sends just those to the AI model with citations.
enables: |
  A like-for-like comparison of managed and self-managed indexing, so the choice rests on control, effort, and risk and not on a brochure.
---

## Assessment · Choose the design that fits the team that has to run it

The product's value is in cited answers, so indexing, ranking, and citations mattered more than hosting details. The assessment started by writing down how the current pipeline works, so that each AWS option could be checked against the behaviour users already rely on. It then treated the choice as a trade between less to build and run, and more control.

### Implementation notes

- **Same everything except indexing.** Front end, identity, API, and database were held constant so the comparison isolated one decision.
- **Pooled tenancy as the baseline.** The diagrams show one deployment shared by all customers. A large customer that needs its own database or key is an add-on, described and not drawn.
- **Status stated on every page.** Both options were marked as drafts for review, with nothing selected and costs given as planning estimates and not a quote.

## Architecture · Managed against self-managed indexing

| | Option 1: Managed indexing | Option 2: Self-managed indexing |
| --- | --- | --- |
| Who indexes | A managed knowledge-base service | A worker the company builds and runs |
| Code the company owns | A small trigger | Parse, split, embed, and save |
| Search | Text and vector search in the database, with hybrid support that has to be tested | Keyword and meaning combined in one query, with full control of ranking |
| Consistency | Searchable after a separate sync reports success, so there is a short delay | One transaction, so a half-indexed document is never searchable |
| Citations | Source references from the service, which may differ from the current product | Locations saved by the company's own code |
| Recovery | Database point-in-time restore, plus re-pointing the knowledge base and storage recovery | Database restore, storage recovery, and a redeployed worker |
| Maturity | Newer path, with quotas, sync delay, and deletes to test | Established pattern, more to build and test |

## Security & Governance · Keeping customers apart

- **A filter on every query.** The API sets the owning organization on each retrieval, so one customer never sees another's passages.
- **A second check in the database.** Option 2 adds row-level security inside PostgreSQL as a second line of defence.
- **Safe by default.** Documents are saved with a small file naming the owner, and an answer is built only from passages the API has already checked.

## Outcome · A defensible recommendation path

The deliverables were a business case and a comprehensive assessment with a migration strategy, a target architecture with both options and their pipelines, a tenant-isolation design, and a reference cost view. It also left a clear list of open questions, such as testing hybrid search on sample documents and confirming recovery steps for the managed option, so the decision would be made with its risks visible. The assessment itself made no code changes.
