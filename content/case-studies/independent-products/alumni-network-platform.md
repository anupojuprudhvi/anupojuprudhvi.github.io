---
title: Alumni network: a verified directory, built to be configured for each institution
date: 2026-12-13
updated: 2026-12-13
nav: Alumni network
summary: A mobile app and API for an institution's alumni community, built alone. Membership is verified by moderators, privacy is opt-in, and each institution can switch features on or off without code changes.
project: independent-products
motif: security
layer: Product engineering
order: 29
stack: [Expo, React Native, TypeScript, Fastify, Drizzle, PostgreSQL, Docker]
tags: [mobile, api, verification, privacy, multi-institution]
problem: |
  Alumni networks live in chat groups and spreadsheets. There is no trusted way to know who is a real alumnus, contact details leak, and each institution wants a different set of features.
solution: |
  A mobile app and an API give members a verified directory, a feed, events, jobs, mentorship, and messaging. Moderators approve new members, privacy is opt-in, and the set of features is controlled per institution.
heroTitle: A directory members can trust
intro: This project is a mobile and API platform for alumni communities. Only approved members can see the directory, and contact details stay hidden until the owner agrees.
role: Solo Product Builder
scope: The mobile app, the API, the verification and moderation flow, the privacy and data controls, and the deployment and test setup
closingText: Happy to go deeper on the sign-in design, the verification flow, or how features are controlled per institution.
outcomes:
  - value: 15
    label: Minutes before an access token expires, with rotating refresh tokens
  - value: 100%
    label: Of contact details hidden until the member opts in
  - value: Per institution
    label: Features switched on or off without code changes
scaffold: false
---

## Problem · Trust and privacy, at community scale

- **Who is real?** An open directory cannot tell an alumnus from a stranger.
- **Contact details leak.** Phone numbers and emails should not be visible by default.
- **Institutions differ.** One wants fundraising, another does not.

## Solution · Verified, private, configurable

| Area | What it does |
| --- | --- |
| Verification | New members wait for approval unless their email domain is trusted, and moderators work from a queue |
| Directory | Only approved members can see it or appear in it |
| Community | A feed, events, jobs, mentorship, and messaging |
| Privacy | Contact details hidden unless the owner opts in, and members can export or delete their data |
| Control | Each institution gets its own name and feature set from a configuration folder |

## Architecture · A thin app on a strict API

```flow
title: Verified access
App | Expo mobile
API | Fastify, validated input
Auth | short tokens, rotating refresh
Moderation | approval queue
Database | PostgreSQL
App -> API
API -> Auth
Auth -> Moderation
Moderation -> Database
* Auth
```

### Implementation notes

- **The app never touches the database.** It talks only to the API, and all input is validated at the boundary.
- **Careful sessions.** Passwords are hashed, access tokens are short, and refresh tokens are stored only as hashes. Reusing a spent refresh token signs the user out everywhere.
- **Safe resets.** A reset code expires fast, allows few tries, and signs out every device when used.
- **Photos kept apart.** Profile images live in their own table, so lists never load image bytes, and the file type is checked from its contents.

## What is different · Privacy built in

- **Opt-in contact.** Opting in records when the member consented.
- **Rights built in.** Members can export and delete their own data through the API.
- **Demotions take effect at once.** Removing a role signs that member out everywhere.

## Process · How it was built

The work followed a roadmap and written contributor rules, with documentation for the architecture, security, testing environment, and store release. A test setup exposes only the API through a temporary tunnel and keeps the database private.

## Trade-offs · Honest limits

- **Early stage.** Verification, directory, and privacy are in place, and the wider community features follow the roadmap.
- **Photos in the database for now.** Object storage is the planned next step.

## Next steps · Where it could go

- Object storage for photos.
- Rollout steps for a first institution.
