---
title: Managed or self-managed indexing for a document question-and-answer product
summary: |
  Two AWS designs for the same product differed in one decision: who splits, embeds, and indexes the documents. Holding everything else constant made the trade-off easy to see.
date: 2026-12-13
tags: [RAG, AWS, Amazon Bedrock, Architecture]
related: [partner-engagements/saas-document-ai-aws-map-assessment]
---

A product that answers questions from uploaded documents, with citations, lives or dies on how it indexes and retrieves them. When we compared hosting options for one such product, the interesting choice was not the hosting. It was who runs the indexing.

## Hold everything else still

Both options used the same front end, the same sign-in, the same Python API, and the same database with vector search. Only the indexing differed:

- **Managed indexing:** a managed knowledge-base service splits, embeds, and stores the documents.
- **Self-managed indexing:** a worker the company builds does the same job.

Changing one thing at a time turns a vague preference into a comparison you can read across a table.

## What managed indexing gives you

There is almost no indexing code to own. A small trigger starts each sync, and the service does the rest. The cost is less control. The service decides how documents are split and scored, citations come back in its format, and a new file is searchable only after a separate sync reports success.

## What self-managed indexing gives you

Full control of ranking and citations, because the company's own code saves the passage text, the vectors, and the citation locations. It can save all of them, plus the document status, in one database transaction, so a half-indexed document is never searchable. The cost is code to build, run, and test.

## Questions that decide it

- **Who is on call for it?** A small team may prefer to own less code.
- **How much do citations matter?** If exact citation locations are the product, control is worth the work.
- **How will you recover?** Restoring the database is the same in both. The managed option also needs the knowledge base re-pointed or re-created, and possibly re-synced.
- **What must be tested first?** Hybrid keyword-plus-meaning search on the managed path is documented, but the documentation is not fully consistent, so it needs a test on real sample documents.

## Keep customers apart in both

Each query is filtered to the owning organization in the API. The self-managed design adds row-level security inside the database as a second check, so one missed filter cannot expose another customer's passages.

## The result

No option was chosen in the assessment, and that was the point. The team received the comparison, the open questions, and the tests that would settle them. The deciding factors were effort and control, not features.

For the full assessment, see the [case study](../case-studies/partner-engagements/saas-document-ai-aws-map-assessment.html).
