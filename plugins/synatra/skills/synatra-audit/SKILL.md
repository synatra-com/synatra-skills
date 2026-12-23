---
name: synatra-audit
description: "Review how well a company is actually using Synatra, function by function — marketing (forms, leads, campaigns, website), sales (pipelines, contact and company lifecycle stages, ownership, activity), operations (projects, tasks, team adoption, reporting) and finance (orders, invoices, budgets) — and whether the workspace still matches its onboarding plan. Rates each area in use, fading, set up but not used, or not set up, with evidence and telltale signs, then gives a short prioritised list of fixes. Read-only: it never changes the workspace. Use when someone asks 'how well are we using Synatra?', 'audit our Synatra workspace', 'what are we not getting out of Synatra?', 'are we using lifecycle stages properly?', or 'is our Synatra setup still right?'. Use synatra-onboarding to set a workspace up or to continue its setup plan."
---

# Synatra Audit

Answers one question with evidence: **is this team getting value out of Synatra, and
what is the fastest way to get more?** It looks at what the workspace has produced
across marketing, sales, operations and finance, not at how it is configured, and it
never changes anything. Fixes are carried out
afterwards by `synatra-onboarding` (setup gaps) or the skill that owns the area.

## Setup

<!-- mcp:omit -->
Run the shared preflight in `../shared/synatra-preflight.md` (repository layout) or
`../.shared/synatra-preflight.md` (installed plugin layout). Verify the workspace explicitly.
Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.
<!-- /mcp:omit -->
<!-- mcp:only
Verify the workspace explicitly with `synatra_workspaces_list`, and use the live tool schema.
-->
Read `synatra-operating-rules.md` beside the preflight first:
its evidence table and the four states (verified, configured but unproven, missing,
can't verify) are the rating vocabulary of this skill.

<!-- mcp:omit -->
For CLI access, check the selected workspace’s grants.

```bash
"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --json
```
<!-- /mcp:omit -->

A missing read is a "can't verify" line in the report, not a reason to stop.

## Composed skills

| Area | Owning skill |
| --- | --- |
| Onboarding plan page and saving the report | `synatra-notebook` |
| Members and pending invites | `synatra-directory` |
| Marketing: forms, leads, campaigns, website, social assets | `synatra-forms`, `synatra-leads`, `synatra-campaigns`, `synatra-cms`, `synatra-social` |
| Sales: pipelines, deals, contacts, companies, calls, meetings | `synatra-pipelines`, `synatra-deals`, `synatra-contacts`, `synatra-companies`, `synatra-calls`, `synatra-meetings` |
| Operations: projects, tasks, reports, the caller's own time | `synatra-projects`, `synatra-tasks`, `synatra-capabilities`, `synatra-time` |
| Finance: orders, invoices, budgets, products | `synatra-orders`, `synatra-budgets`, `synatra-products` |
| Caller's mailbox, calendar, briefing and Attention | `synatra-email`, `synatra-calendar`, `synatra-briefing`, `synatra-attention` |

Use each owning skill's operations and paging rules; do not reconstruct requests from
memory.

## Workflow

### 1. Scope

Default to the whole workspace, comparing the last 30 days with the 30 days before.
If the user names a function (marketing, sales, operations, finance), a team, a
person or a pipeline, audit only that. Note the windows in the report.

### 2. Plan check (only if a plan exists)

Look for the "Synatra onboarding — <Company>" page with `synatra-notebook`. If it
exists, re-run each row's success check and list rows that have **drifted** (were
verified, no longer true) or are still unproven. The plan also says which functions
the business runs in Synatra; mark the others "not relevant" rather than failing
them. If there is no plan page, say so, skip this lens, and ask before calling a
function irrelevant.

### 3. Usage check, by function

Work through **Marketing, Sales, Operations and Finance** using the signals in
[references/usage-signals.md](references/usage-signals.md). For every area, record:

- the rating (in use, fading, set up but not used, not set up, can't verify, not
  relevant), from activity in the two windows rather than from configuration;
- the evidence: counts, the date of the last activity, and how complete the read was;
- the telltale signs you found, e.g. nearly every contact in the first lifecycle
  stage, customers with won deals still in a prospect stage, published forms with no
  responses, won deals with no order, overdue invoices nobody is chasing.

Lifecycle stages deserve a specific look: count contacts and companies per stage
(and with no stage), cross-check companies that have won deals against a customer
stage, and note stages that currently hold no records. An empty stage is
only a sign of disuse when records pile up before it (everyone stops one step
earlier); the reads show current stages, not history, so never say a stage was
"never used". A pipeline that exists but
does not describe where records really are is "set up, not used", however many
stages it has.

Count with filters and `totalCount` instead of loading records; mailbox, calendar,
briefing, Attention and time reads show only the caller's own data, so label them as
theirs and never present them as the team's.

### 4. Report

Lead with a one-line verdict, then one section per function, each with a short table
(area, rating, evidence) and its telltale signs. End with up to seven fixes across
all functions, in priority order. Each fix names:

- what to change and who (the agent through which skill, or a named person in the
  app);
- the success check that will show it worked;
- the value, in plain terms (e.g. "the Monday pipeline review shows real numbers").

Rank fixes by the value being lost, not by how easy the setting is: a sales team
working outside its pipeline outranks an unused social library. Say plainly what
could not be checked and why.

Offer to save the report as a dated notebook page ("Synatra audit — <date>"), nested
under the onboarding plan page when one exists. Saving it is the only write this skill
makes, and only after the user agrees. A saved report makes the next audit's
"fading" comparison easier.

### 5. Hand over

Setup gaps and drift go to `synatra-onboarding`, which adds them to the plan and
carries them out. Data clean-up (owners, stages, lost reasons) goes to the owning skill
with the user's approval in that skill's own flow. UI-only fixes go to the admin with
the exact path.

## Guardrails

- **Read-only.** No workspace writes, no bulk clean-up "while you're there", no sending
  nudges. Drafting a message for the user to send is fine.
- **No mail or meeting content** in the report: counts, dates, record names and links
  only. Email visibility is binary; never work around a mailbox you cannot see.
- **Gaps, not grades of people.** Report per-person findings only where they lead to a
  fix (an unaccepted invite, unowned deals), and frame them as setup gaps, not
  performance.
- **Don't extrapolate.** One credential's mailbox, calendar or briefing says nothing
  about anyone else's; a sampled page says nothing about the rest.
- **No money totals across currencies,** and no rates, costs or margins beyond what
  the read returns to this caller.
- **Keep it short.** Seven fixes at most. If everything is in use, say so and stop.
