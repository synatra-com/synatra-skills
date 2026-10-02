# Reviewed JSON format

The renderer consumes an assessment, not raw API responses. Write plain text in
all fields; HTML/Markdown is escaped. It supplies counts and project options.
Use a stable `reviewId` for revisions so browser selection persists; use a new ID
for unrelated reviews. Dates are human-readable text chosen for the user's locale.

Required report fields: `reviewId`, `title`, `reviewedAt`, `subtitle`, `limits`
(nonempty strings), `coverage` (`complete` boolean and nonempty `summary`),
`findings` (list of strings, possibly empty), `tasks` (list, possibly empty).
Coverage must say which workspaces/projects, closure rule, children, detailed
records and comments were read. Set `complete: false` for any missing pages,
unread records/comments or unavailable project. “Complete” is only for the stated
scope; it does not establish current-code or live behavior verification.

Each task requires `id`, `url`, `project`, `title`, `rating`, `assessment`, `next`.
All are nonempty strings. `id` is the display reference and must be unique in the
report; prefix a workspace name when references collide. Keep the original UUID
in optional `recordId`. `project` should include the workspace when project names
collide. `url` is the exact HTTPS source link; credentials are forbidden. Optional
`parent` is a display reference. `assessment` explains the rating with record
evidence; `next` states the decision, investigation or bounded implementation
that can move it forward.

Optional `labels` is the canonical task label list (unique nonempty strings).
At most one label may be `area:<lowercase-slug>`, such as `area:email` or
`area:tasks-projects`. Preserve all existing unrelated labels. The renderer
extracts the area from this label for filtering, grouping, cards and briefings;
it shows **Unassigned** when absent, including older report inputs.
`area:needs-triage` explicitly records uncertain classification. No separate
`area` field is used. Label writes require a user instruction through the owning
task skill; generating HTML never changes task records.

| Rating | Use when |
| --- | --- |
| Ready | Bounded outcome and verifiable acceptance criteria are present. |
| Investigate | Reproduction or research is needed to establish a scope. |
| Clarify | A missing requirement or product decision prevents a safe scope. |
| Audit | Existing code, PRs or previous work may already satisfy it. |
| Split | Multiple deliverables need separation or sequencing. |
| Wait | A specific dependency or gate blocks progress. |
| Container | Parent, milestone or grouping record; actionable work is in children. |
| Other repo | Another repository/product owns the implementation. |
| Admin | An operator or administrative action, rather than code. |

Optional `investigation` is an object requiring nonempty strings: `status`,
`summary`, `scope`, `files`, `checks`, `blockers`, `checkedAt`, `checkout`,
`verification`. Use “None identified” for no known blockers. Status can distinguish
scopable, already implemented, overlapping, or needs a decision. Cite exact source
paths/symbols in `files`; distinguish source review from executed checks in
`verification`. Keep the original rating intact. Example: `checkedAt` = date/time,
`checkout` = repository and commit SHA, `verification` = “Source review only;
reported defect not reproduced; live deployments not checked.”

Minimal fictional report (replace the example link with the real source):

```json
{
  "reviewId": "example-backlog-001",
  "title": "Example backlog readiness",
  "reviewedAt": "1 October 2026",
  "subtitle": "Example workspace / Development",
  "coverage": {
    "complete": true,
    "summary": "One open task; all pages, children, details and comments read."
  },
  "limits": "Brief review only; current code and live behavior have not been verified.",
  "findings": ["Start with the bounded label change."],
  "tasks": [{
    "id": "EXAMPLE-1",
    "url": "https://example.invalid/tasks/1",
    "project": "Example Development",
    "title": "Clarify the export button label",
    "rating": "Ready",
    "labels": ["area:cms"],
    "assessment": "The requested label and all affected surfaces are specified.",
    "next": "Update the listed labels and verify each affected export surface."
  }]
}
```

Do not commit real reviewed records, generated reports or private snapshots as
skill fixtures. Sharing HTML publishes the included data; use only the material
needed for the requested review.

Optional `launch` enables T3 Code controls. It accepts only `projectName` (a
preferred registered project title) and `targets` (1–10 objects with unique
lowercase-slug `id`, display `label`, and `origin`). Origins must be HTTPS or HTTP
loopback, without paths, query strings, fragments or credentials. For example:

```json
{
  "launch": {
    "projectName": "example",
    "targets": [
      {"id": "remote", "label": "Remote computer", "origin": "https://t3.example.invalid"},
      {"id": "local", "label": "Local computer", "origin": "http://127.0.0.1:3773"}
    ]
  }
}
```

Use the user's verified server origins. No model catalogs or credentials are
baked into the report; the page loads live models/projects after connecting.
Without `launch`, no T3 panel or network code is included. See
[t3-launch.md](t3-launch.md) before configuring or testing launches.
