---
title: Moving business email from Zoho Mail to Microsoft 365
date: 2026-11-29
nav: Zoho to Microsoft 365 mail
label: Email migration
project: partner-engagements
layer: Migration & strategy
order: 90
stack: [Microsoft 365, Exchange Online, Zoho Mail, IMAP, DNS, SPF/DKIM/DMARC]
tags: [migration, email, microsoft-365, exchange-online, dns]
summary: A phased move of a custom business domain to Exchange Online, with history synced before the DNS cutover and a rollback path at every stage.
scaffold: false
problem: Changing email providers risks lost history, bounced mail during the DNS change, and contacts, calendars, rules, and files that a mail sync does not carry over.
solution: Run the move in six gated phases, sync mail history over IMAP while the old service stays live, cut over DNS only once every mailbox is ready, then run a final delta sync.
---

## Problem · Switching providers without losing mail

A business needed to move its email on a custom domain from Zoho Mail to Microsoft 365. Mail had to keep arriving throughout, existing history had to come across, and data outside the mailbox needed its own path.

## Solution · Six phases, each with a go or no-go gate

| Phase | Work | Gate to continue |
| :--- | :--- | :--- |
| 1. Discovery and backup | Inventory, offline backup, IMAP access, lower DNS TTL | Backups stored and IMAP tested |
| 2. Microsoft 365 setup | Verify the domain by TXT record, create users and aliases, assign licences | Every mailbox provisioned |
| 3. Initial sync | IMAP migration batches in Exchange Admin Center | No failed mailboxes |
| 4. Non-email data | Contacts, calendars, rules, signatures, tasks | Users confirm their data is visible |
| 5. DNS cutover | MX, SPF, Autodiscover, DKIM, DMARC, with the old service kept running | MX resolves to Microsoft 365 |
| 6. Final sync and closure | Delta sync, reconciliation, removal of credential files | Counts match |

## Architecture · Sync first, switch mail flow last

```flow
title: Mail history moves before mail flow does
Zoho Mail | stays the live mail service until cutover
-> IMAP migration batches
* Exchange Online | history syncs while users keep working
-> every mailbox ready
DNS cutover | MX, SPF and Autodiscover point to Microsoft 365
-> after propagation
Final delta sync | collects late deliveries, then the batches are completed
```

### Implementation notes

- **Domain verification without moving mail:** A TXT record proves ownership, so users can be created while MX still points at the old service.
- **Small test batches first:** Sign-in and connection errors surface cheaply before the remaining users are queued.
- **Manual batch completion:** Batches stay open through DNS propagation so a final sync can collect mail that still reached the old service.
- **IMAP access errors:** An `ImapDisabledException` is fixed by enabling IMAP in both the admin policy and the user's own settings, then resuming the batch. Archived mail has its own opt-in.
- **Data IMAP does not carry:** Contacts, calendars, rules, signatures, and tasks are exported and imported separately.

## Security · Credentials and sender authentication

- **Migration credentials:** The batch upload files hold sign-in secrets, so they belong outside version control, are deleted at closure, and the app passwords are revoked.
- **Sender authentication:** The cutover plan covers a single SPF record, DKIM signing, and a DMARC policy.

## Delivery · Runbooks that others can follow

The work was documented as a phase roadmap, a data collection checklist, a step-by-step runbook, a short preparation guide for users, field-by-field batch and DNS guides, and a tracking workbook.

## Trade-offs · Safety over speed

- **Running both services:** Keeping the old subscription active for a while costs more, and gives a fallback and a source for late mail.
- **Gated phases:** Waiting for every mailbox to sync delays the cutover, and avoids users switching to incomplete mailboxes.
- **Rollback:** Before cutover, live mail is untouched. Afterwards, MX and SPF can point back while both sets of mailboxes are kept.

## Outcome · Migration completed successfully

The migration to Microsoft 365 was completed successfully, and the domain's email now runs on Exchange Online.

## Next steps · After the move

- Tighten the DMARC policy as reports confirm that legitimate senders pass.
- Retire the old subscription once the retention window for backups has passed.
- Move shared files to OneDrive and SharePoint where that is still outstanding.
