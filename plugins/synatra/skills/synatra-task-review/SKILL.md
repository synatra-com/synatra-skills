---
name: synatra-task-review
description: "Assess a Synatra project backlog for task clarity and implementation readiness, then generate a filterable HTML collaboration report with persistent shortlisting and copyable agent briefs. Use when asked to review open tasks, analyse Development/Bugs/User Feedback or another backlog, identify ready work, or turn task analysis into a shared review page. Supports separately authorized code investigations, optional Synatra Share publication and explicit per-task T3 Code launches."
---

# Task Review

Use the bundled template to turn a backlog into a decision surface: a reasoned
assessment for every record, the smallest next step, and a shortlist the user can
bring back to the conversation. This is a workflow skill; API operations belong
to the composed skills, and implementation remains a separate instruction.

## 1. Resolve the scope and read the records

Load `synatra-projects`, `synatra-tasks`, and `synatra-entity-comments` for their
operations and shared preflight (`../shared/synatra-preflight.md` in the repo,
`../.shared/synatra-preflight.md` in the installed plugin). Resolve named projects
and their actual workspaces; different projects may live in different workspaces.
Use the user's scope rather than hardcoded workspace IDs or default aliases.

- List open records by canonical closure state (`isClosed: false` where supported),
  not by guesses from stage names. Include subtasks and milestone/container records.
- Follow pagination until the cursor is exhausted, even across empty pages. If
  project filtering cannot combine with `includeSubtasks`, list open records at
  workspace scope with `includeSubtasks:true`, exhaust every cursor, then select
  the resolved project IDs. This includes open children of closed parents;
  traversing only open parents is incomplete. Deduplicate by
  workspace plus canonical record ID, retaining display references and parents.
- Read detailed descriptions, acceptance criteria, dependencies and comments
  before assessing each task. Later comments may supersede stale descriptions.
  Check linked plans or settled decisions when they govern the task.
- Preserve exact source URLs and IDs. Do not guess task links. If reads fail or
  remain truncated, state partial coverage and list the affected scope; don't
  present unread tasks as assessed. Keep raw records in private scratch storage.

## 2. Assess brief readiness

Apply the categories in [references/report-format.md](references/report-format.md).
Give each record one rating, a short evidence-based reason, and a concrete next
step. Ready requires a bounded outcome and testable acceptance criteria; inferred
criteria must be identified as a proposal, not represented as the user's decision.
Flag ambiguous behavior, missing reproduction, dependencies, duplicates, overlap,
likely completed work, other repositories, and parent records with actionable children.

**Ready means the brief is actionable.** It does not establish that a defect still
exists, the feature is unbuilt, the repository is ready, or implementation is
approved. Keep current-code findings in a separate investigation field. Record
cross-task findings and suggest a small first batch with disjoint ownership.

### Functional areas

Use each task's canonical `labels` to show functional areas. Reuse an existing
`area:<lowercase-slug>` label; keep one primary area per task so groups remain
unambiguous. Classify by the affected function (for example email, calendar,
Aria or printing), rather than priority, readiness or implementation technology.
Review descriptions/comments and use the same vocabulary across projects.
Use `area:needs-triage` for broad or unclear records; a child may have a different
area from its parent. Reports without area labels show **Unassigned**.

A review reads labels; it does not implicitly write classifications. When the
user explicitly requests label backfill, use `synatra-tasks` to update only
labels on the agreed records: re-read each task, preserve its existing labels,
prepare the exact additive payload and private receipt, then verify readback.
Keep an existing area label unless replacing it is within the user's instruction.
Stop on an approval challenge or conflicting labels. Never replace unrelated
labels, tags, categories, ownership or status to perform area classification.
The HTML Area filter, Group by area toggle, task cards and copied briefs all
read those same labels; do not maintain a separate report-only area field.

## 3. Investigate selected tasks when requested

If authorized, inspect current code/PRs for the requested records without editing
product code or task state. Follow the repository's context retrieval and planning
instructions. Return concrete scopes with exact files/symbols, acceptance checks,
blockers, dependencies, and provenance (checkout, time, source-only versus reproduced).
A discovery that work is already complete must be surfaced without silently
rewriting the original brief-readiness assessment.

Use sub-agents when the user asks for parallel investigations or applicable repo
instructions authorize them. State each agent's task group and ownership up front;
all investigations are read-only, with separate scratch outputs. Consolidate results
and resolve overlaps before suggesting concurrent implementation. Do not dispatch
LaForge runs, create branches, start implementation, assign tasks or change statuses
from report selections alone. Existing session authorization still applies.

## 4. Generate the collaboration page

Write reviewed JSON using [references/report-format.md](references/report-format.md),
then run the bundled renderer with Python 3 (stdlib only):

```bash
python3 <skill-dir>/scripts/render-review.py /absolute/review.json /absolute/review.html
```

`<skill-dir>` is this skill's installed directory. Do not edit real app components
or rebuild the page from scratch. The renderer uses `assets/review.html`: search,
project/area/readiness filters, category counts, source links, optional investigation
foldouts, persistent shortlist, Copy task IDs, Copy agent briefing, and manual
clipboard fallback. The page is standalone. Ordinary reviews make no network requests; optional T3 launches use the selected server’s authenticated API only after explicit user interaction.

Check record/category totals, partial-coverage notice, source links, filters,
selection/copy, optional scopes and narrow-screen layout. Use the host's native
collaborative browser when available. Never claim browser verification if only
static checks ran. For renderer/template edits, run:

```bash
python3 <skill-dir>/scripts/test-render-review.py
node <skill-dir>/scripts/test-review-ui.cjs
node <skill-dir>/scripts/test-t3-launch.cjs
```

## 5. Share and collaborate

When the user requests Synatra Share, load the available `synatra-share` skill or
plugin and upload the HTML through its helper. It is optional and distributed
separately from the public Synatra skills bundle. If unavailable, return the local
artifact and explain the sharing limitation. A public share publishes task titles,
assessments, source links and any investigation details: exclude secrets and raw
private transcripts, and minimize personal/customer data. Authorization for an
HTML review alone does not imply public publication.

Use a random-suffixed slug for a new report; reuse that report's slug for revisions
when supported. Return the link and tell the user to filter, select, and paste
**Copy agent briefing** into the conversation. Clarify what evidence was checked
and any material coverage limits. Selection and copying alone launch nothing.
Optional T3 controls require an explicit Start action; implementation and operator
actions follow the selected instruction and the owning skills' normal rules.

## Optional T3 Code launch controls

When the user requests direct task launches, read their notebook/runbook about
creating T3 threads and verify it against the running server. Reuse an installed
launcher if it supplies the requested integration; otherwise use T3's canonical
HTTP/RPC contracts. Read [references/t3-launch.md](references/t3-launch.md) for
connection setup, report configuration, dispatch sequencing and verification.

Configure only user-selected server origins in `launch.targets`; do not put
tokens or private server configuration in the report. Connect loads live projects
and model names (preferring Opus 5.5 when offered, then GPT-6.1-Sol). It stores
credentials only in memory. Explicit Start creates one separate worktree and
thread per task, then sends that task's briefing. Readiness alone never grants
implementation: the opening instruction rechecks task state, decisions and
overlap before proceeding. Investigation mode stays read-only.

Verify model/project discovery with read-only requests. Test create/start effects
and partial failures against a fictional server; do not kick off real backlog
work as a smoke test. A response lost after dispatch is uncertain: inspect the
recorded thread/worktree rather than retrying with new IDs. Browser-wide locks
and refreshed stored receipts prevent duplicate launches across open report tabs. Merging, deployment
and staging/production mutations are separate operator actions.
