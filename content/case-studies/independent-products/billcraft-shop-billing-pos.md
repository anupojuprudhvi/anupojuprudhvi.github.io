---
title: BillCraft: billing that the shop owner shapes, on web and phone
date: 2026-12-13
updated: 2026-12-13
nav: BillCraft billing
summary: A configurable shop billing and point-of-sale app I built alone. The owner sets the tax rules, custom fields, and receipt layout, and the web app and the phone app stay in sync through one API and one database.
project: independent-products
motif: stream
layer: Applications & integration
order: 27
stack: [Next.js, TypeScript, PostgreSQL, Prisma, Expo, React Native, Docker Compose]
tags: [billing, pos, multi-tenant, row-level-security, mobile, pwa]
problem: |
  Small shops need billing that fits how they trade: different tax rules, their own item and customer fields, and receipts for different printers. Off-the-shelf tools force the shop to fit the tool, and a phone app and a desktop app often disagree about the stock and the dues.
solution: |
  BillCraft lets the owner choose a business preset and then customise the tax engine, custom fields, and invoice layout. Billing, invoices, and stock sit behind one REST API and one PostgreSQL database that the web app and the phone app share.
heroTitle: Billing that fits the shop, not the other way round
intro: BillCraft is a configurable billing and point-of-sale app for small shops. The owner shapes it in a settings studio, and every screen on web and phone reads from the same source of truth.
role: Solo Product Builder
scope: The web app, the phone app, the shared API, the tax and billing engine, the tenant isolation, and the container packaging
closingText: Happy to go deeper on the tax engine, the tenant isolation, or how the web and phone apps share one billing core.
outcomes:
  - value: 3
    label: Tax models, from split GST to single VAT to none, with inclusive or exclusive pricing
  - value: 3
    label: Receipt layouts, from A4 to two thermal widths
  - value: 2
    label: Layers keeping shops apart, a query filter and database row-level security
scaffold: false
---

## Problem · One size does not fit a shop

- **Tax rules differ.** A split tax, a single tax, or none, and prices that include it or exclude it.
- **Every shop tracks different things.** Items, customers, and invoices need their own fields.
- **Two apps drift.** A phone and a desktop that keep separate copies disagree about stock and dues.

## Solution · A studio for the owner, one core for every screen

| Area | What it does |
| --- | --- |
| Customisation studio | Business presets, shop identity, a flexible tax engine, custom fields for items, customers, and invoices, and receipt layout |
| Fast billing | A live cart, tax calculation with the bill discount applied first, sequential invoice numbers, and print-ready receipts with a payment QR code |
| Stock and dues | Cancelling an invoice returns the stock and removes the unpaid due |
| Staff | Staff can bill, and only the owner can change settings or cancel invoices |
| Mobile | A phone app that syncs through the same API |

## Architecture · One API, one database

```flow
title: Web and phone share one core
Web | PWA
Phone | Expo app
API | REST and sync
Billing core | tax and totals
Database | PostgreSQL
Web -> API
Phone -> API
API -> Billing core
Billing core -> Database
* Billing core
```

### Implementation notes

- **One billing core.** The tax and totals code is shared by the web and phone apps, so a bill adds up the same way on both.
- **Sync endpoint.** A single call returns the latest shop configuration, catalogue, customers, and invoices, with an optional "since" time.
- **Custom fields as data.** Owner-defined fields are stored as structured data, so a new field needs no migration.

## What is different · Safe by default

- **Tenant isolation in two layers.** Every query filters by the signed-in shop, and the same queries run under a restricted database role with row-level security, so a missed filter cannot leak another shop's rows.
- **Closed sign-up.** Registration closes after the first owner, and repeated failed logins lock the account.
- **Public access is off by default.** The remote tunnel is a deliberate opt-in, and the docs warn against exposing demo data.

## Process · How it was built

The schema and the row-level security policies are versioned migrations, and a new tenant table must come with its own grant and policy. The architecture and a user manual live next to the code.

## Trade-offs · Honest limits

- **Phase one scope.** Billing, stock, dues, staff, and sync are built, and wider reporting is later work.
- **Shared database.** All shops share one database with strong row-level isolation, and a customer that needs a separate database is not drawn.

## Next steps · Where it could go

- Reports for sales and dues.
- Offline billing on the phone with sync on reconnect.
