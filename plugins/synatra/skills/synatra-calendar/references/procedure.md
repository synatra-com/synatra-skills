---
description: "Rules for Synatra calendar reads, availability checks, and event writes: all-day exclusive end dates and showAs free, Europe/London civil dates, attendee free/busy checks before team invites, and propose-before-move safety."
---

# Working with Synatra calendar

These rules hold across every runtime (native tool-calling, MCP, and CLI). Operation keys are canonical; read an operation's exact input schema before your first call.

## All-day events, timezones, and read-back verification

- **[INV-CAL-01] All-day exclusive end date and mandatory read-back:** For a single-day all-day event (for example Monday `2026-11-30`), send `isAllDay: true` with exclusive next-day end (`startDateTime` on `2026-11-30`, `endDateTime` on `2026-12-01`). `calendar.events.create` accepts `showAs`; an all-day event without it defaults to `free`, so pass `busy` or `oof` when it must block availability. Always read back with `calendar.events.list` after `calendar.events.create` to verify the resulting duration (24 h for one day) and actual `showAs` status — report the verified `showAs` truthfully and warn the user if it needs toggling in Outlook/Google rather than claiming success from HTTP `201` alone.
- **[INV-CAL-04] Respect local timezone civil dates:** Anchor relative windows (*"rest of today"*, *"next Monday"*, *"next three weeks"*) to the user's local IANA timezone (e.g. `Europe/London`, accounting for GMT/BST transitions) rather than slicing UTC timestamps blindly.

## Team scheduling and approval safety

- **[INV-CAL-02] Check availability before proposing or inviting teammates:** Before creating, proposing, or sending a calendar invitation that includes teammates or external attendees, call `calendar.availability.get` (or `calendar.events.list`) across the requested window — even if teammate email addresses are not yet given, inspect your own diary first so you can propose concrete candidate slots while disclosing any attendee whose free/busy is inaccessible or still needs checking. Never stop after `calendar.targets.list` alone without checking availability/events, never book over known leave or non-working days, and never treat a solo event on the requester's diary as holding teammate time.
- **[INV-CAL-03] Propose slots before booking or moving recurring events:** Calendar invitations notify other people, and requests like *"find me some half-day blocks — some repeat appointments can probably move, come back with suggestions"* or *"make sure we have times across the team"* are **propose-first**. Inspect availability, present concrete candidate slots and any meetings that would need to move, and wait for explicit approval before calling `calendar.events.create`, `calendar.events.update`, or `calendar.events.delete`.
