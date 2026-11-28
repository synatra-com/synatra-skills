# Inbox SLA, business hours and email signatures

Workflow guidance for the inbox area. Take exact operations, inputs and required
permissions from the live capability list and `operations.generated.md`, not from
this page.

## Inbox SLA

The workspace has one SLA setup, the same one Settings → Inbox response times shows:

- an **on/off toggle** — while off, nothing is tracked, however the rest is set up;
- **default targets** — first response and next response, in whole minutes, each with
  the unit it was entered in (`minutes`, `hours` or `days`; null means minutes). A day
  is stored as 1,440 minutes but means one working day: with the business-hours clock
  it counts one average open day of the business hours, not 24 hours. Rules and
  mailbox settings carry units the same way;
- **override rules** — each has its own targets and applies to threads that match
  all of its conditions; rules are tried in order and the first match wins;
- **the clock** — what the targets count: the workspace business hours
  (`business_hours`) or every hour (`all_hours`). Set it with `clock` on
  `inbox_sla.policy.update`; business hours need at least one open day first.
- **business hours** — a workspace setting (Settings → General → Business hours): the
  weekly schedule, time zone and closed days. Saving them never changes the clock.
  People's own working hours are a separate setting and do not affect response times.
- **breach alerts** — who is told when an email waits for a reply past its target:
  `notifyAssignee` (the assigned person; on unless set off) and `escalationUserIds`
  (up to 20 active workspace members, alerted for every overdue reply). Each person
  is alerted once per overdue reply, and only if they can open that conversation.
  Late-reply alerts use the default targets and business hours, not override rules.
  Set them with `inbox_sla.settings.update`, which keeps any field you leave out.

Only workspace admins can read or change any of it, including the read. If the
credential is refused, say that the SLA settings need a workspace admin — do not
report them as empty.

### Workflow

1. Read the whole setup with `inbox_sla.get` before changing anything. Describe it
   back in plain terms: toggle state, default targets, each rule's conditions and
   targets in order, the clock, and the business-hours schedule.
2. Agree the change with the admin. Convert what they say ("reply within 4 working
   hours") into minutes and say which figure you will write. Send the unit with
   every target you write: a target sent without one becomes plain minutes, so
   writing back `1440` for a one-day target without `days` changes its meaning.
3. Prefer editing an existing rule over adding a near-duplicate. New rules go to the
   end of the order; reordering stays in the app.
4. A rule create needs a stable `clientOperationId` built from what the rule means,
   for example `sla-rule:<channel-or-tier>:<first>-<next>`. Reuse it on a retry; a
   409 means that id was already used for a different rule — stop and report it.
5. Turn the toggle on last, after targets, rules and business hours are right. Turning
   it on starts the clock from that moment.
6. While SLA is on, changing the **default targets** or the **business hours**
   recalculates the deadlines of threads that are already open. Rule changes do not:
   a new, edited or deleted rule only affects deadlines set after the change. Tell the
   admin this when they expect a rule change to move existing deadlines.
7. Re-read with `inbox_sla.get` and confirm the result matches what was agreed.

### Rule conditions

A condition is a field, `eq` or `in`, and a value (or list of values). The fields are
the thread's channel, source, customer tier or tags, the contact's vibe or a contact
custom field, and the company's industry or a company custom field. Use the exact
values the workspace stores (for example a tier or tag id from the thread or record),
not a display label; read an existing thread or record when unsure. `eq` takes one
value and `in` takes a list; `eq` against tags means "has this tag".

### Business hours

Setting business hours replaces the whole schedule: send every interval and every
closed day (`holidays`, `YYYY-MM-DD`) you want to keep. At least one day must be open. Days run 0 (Sunday) to 6 (Saturday), times are minutes from
midnight in the schedule's time zone, and the time zone is an IANA name such as
`Europe/London`. Intervals on the same day must not overlap — merge them (a split
day such as 9:00–12:00 and 13:00–17:00 is two intervals). Saving business hours does not make the targets count them: also send `clock:
"business_hours"` with `inbox_sla.policy.update` when the admin wants that.
Removing business hours sets the clock to all hours — confirm that is intended.

## Email signatures

These are the **caller's own** signatures in this workspace, never another
member's. A signature is added to every email the person sends, so treat a change as
a change to their outgoing mail and confirm the exact wording first. Each person manages their own; an admin cannot set a colleague's signature
through this skill — send them to Settings → Email → Signatures instead.

- List first, then update the existing signature rather than creating another. A
  person can have up to 32.
- A create needs a stable `clientOperationId`, for example
  `signature:<slug-of-name>`.
- The first signature becomes the default automatically. Making another one the
  default moves the default to it; a person always keeps a default while they have
  any signature, so un-defaulting the only one leaves it the default.
- Deleting the default passes the default to the most recently updated remaining one.
  Say which one that will be before deleting.
- Fonts come from the same list the signature editor offers; `system` means the
  default font.
- Content is HTML (plain text is fine). Variables such as `{{name}}`, `{{title}}`,
  `{{email}}`, `{{phone}}`, `{{company}}` and `{{website}}` are filled from the
  person's profile when a draft is signed.
- Binding a signature to one mailbox stays in the app. Signatures created here are
  workspace-wide, and editing a signature that is already bound to a mailbox keeps
  that binding.
