---
title: PaisaPal: a money app that works offline and shares without a server
date: 2026-12-13
updated: 2026-12-13
nav: PaisaPal money app
summary: A personal-finance Android app I built alone. It keeps all data on the phone, plans spending by week, and lets a family share changes through a small file with no account and no server.
project: independent-products
motif: replication
layer: Product engineering
order: 28
stack: [React, TypeScript, Capacitor, IndexedDB, Dexie, Vitest, Android]
tags: [offline-first, privacy, personal-finance, sync, mobile]
problem: |
  Most money apps need an account and a cloud, and they read more of your phone than they should. A family that wants to track shared spending has to hand its data to a service, or fall back to a spreadsheet.
solution: |
  PaisaPal stores everything on the device and works without a network. Budgets, categories, wallets, goals, and reports all run locally. To share with family, a person exports a small change file, and the others review and accept it, with no server in between.
heroTitle: Your money data stays on your phone
intro: PaisaPal is an offline-first budgeting app for Android. It asks for no account, keeps data on the device, and syncs between people through reviewable files.
role: Solo Product Builder
scope: The app, the local data layer, the file-based sync and merge rules, the reports, the backup and restore, and the release checklist
closingText: Happy to go deeper on the merge rules, the backup design, or how the app does its reports with no server.
outcomes:
  - value: 0
    label: Servers and accounts needed
  - value: 528
    label: Commits across the build
  - value: 3
    label: Languages, English, Hindi, and Telugu
scaffold: false
---

## Problem · Privacy and sharing pull in opposite directions

- **Cloud by default.** Sharing usually means an account and a server holding the data.
- **Surprising permissions.** Some apps read messages to guess spending.
- **Families need to share.** Two people editing the same budget need a way to reconcile.

## Solution · Local first, share by file

| Area | What it does |
| --- | --- |
| Budgeting | Weekly targets, category groups with one cap, a safe daily spend, and an on-track status |
| Tracking | Custom categories and vehicles, search with amount expressions, wallets, pocket money, and cashback |
| Planning | Savings goals, loans and EMIs, subscriptions, and a net-worth view |
| Reports | Excel workbooks with charts, CSV, and one-page PDFs built on the device |
| Sharing | A change file sent by any messaging app, reviewed change by change before it is accepted |
| Safety | Automatic safety copies and full backup and restore |

## Architecture · Everything on the device

```flow
title: Local data, shared by file
App | React and Capacitor
Local store | IndexedDB
Change file | export
Review | accept or keep mine
Merge | newest change wins
App -> Local store
Local store -> Change file
Change file -> Review
Review -> Merge
* Review
```

### Implementation notes

- **Idempotent merges.** Importing the same file twice changes nothing, deletions travel with it, and every import can be undone.
- **Stable identities.** A hidden unique ID keeps two people with the same name apart.
- **Reports with no server.** The workbook, CSV, and PDF are generated in the phone's memory.

## What is different · Privacy is the design, not a setting

- **No server to trust.** There is no account, no cloud database, and no subscription.
- **No message reading.** Smart features such as category learning and bill scanning run on the device.
- **Review before merge.** A person decides, edit by edit, what an incoming file may change.

## Process · How it was built

Work followed a written roadmap and handoff notes, with unit tests on the data layer and a release checklist, plus security notes on keys, licensing, and copy protection.

## Trade-offs · Honest limits

- **Manual sync.** Sharing needs a person to send a file. That is the cost of having no server.
- **Android first.** The app is packaged for Android, and other platforms are not a target yet.

## Next steps · Where it could go

- A smoother guided sync screen for larger groups.
- More report types.
