---
name: synatra-projects
description: "Read and manage Synatra projects, project phases and project templates over the external REST API. Use when a user wants to list, create, update, or archive projects; make a project Private or Everyone and manage who can access it; create a project from a template; add, edit or remove a template's tasks and phases; manage ordered phases and closing milestones; assign template delivery roles, or inspect project types and custom fields."
metadata:
  {
    "openclaw":
      {
        "emoji": "📁",
        "requires": { "bins": ["jq"] },
        "install":
          [
            {
              "id": "brew-jq",
              "kind": "brew",
              "formula": "jq",
              "bins": ["jq"],
              "label": "Install jq (brew)",
            },
          ],
      },
  }
---

# Synatra Projects Skill

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-projects --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Use the Synatra projects REST API through the shared assistant capability layer.

<!-- mcp:omit -->
## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

For CLI commands, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.
<!-- /mcp:omit -->


## Resolve Project Owners

When a project owner is supplied as a name or email, run `synatra-directory` in the same workspace and use the unique active result's `userId` as `ownerId`. Never copy an owner ID from another workspace or guess between duplicate names; verify the owner after the write.

<!-- mcp:omit -->
## Workspace Targeting

All commands accept `--env <workspace>`:

- Pass the explicitly selected workspace name (for example, `spider`)
- `--env dev`
- `--env circeaurasupport`

## Helper Script

```bash
# List projects
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" list --stage-id STAGE-ID --owner-id USER-ID

# Get project types for AI/project categorization
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" types

# Get project custom-field schema
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" custom-fields

# Create a project
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes create --name "Content Backlog" --key "content-backlog"

# Create a project linked to a company, contact, and deal
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes create \
  --name "Onboarding" --key "ONB" \
  --company-id COMPANY-ID --contact-id CONTACT-ID --deal-id DEAL-ID \
  --lifecycle-pipeline-id PIPELINE-ID --lifecycle-stage-id STAGE-ID \
  --owner-id USER-ID --tag onboarding --tag priority

# Update a project (set new owner)
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes update PROJECT-ID --status active --description "Current work backlog"

# Attach a company to an existing project
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes update PROJECT-ID --company-id COMPANY-ID

# Clear a connection (pass an empty string — sends JSON null)
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes update PROJECT-ID --company-id ""

# Archive a project
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes archive PROJECT-ID --reason "Completed"

# List phases, including each phase's canonical closing milestone task
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" phases PROJECT-ID

# Create and update phases
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes phase-create PROJECT-ID \
  --name "Delivery" --end-date 2026-09-30 --color teal --icon rocket
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes phase-update PHASE-ID \
  --exit-criteria "Acceptance signed off"

# Put the named phases first, in this order; omitted phases keep their relative order afterwards
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes phase-reorder PROJECT-ID \
  --phase-id DISCOVERY-PHASE-ID --phase-id DELIVERY-PHASE-ID

# Delete a phase (also deletes its canonical closing milestone and leaves other tasks unphased)
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" phase-delete PHASE-ID --confirm yes
# Create a project from a template and wait for its tasks
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" templates
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes create-from-template TEMPLATE-ID \
  --name "Acme website" --key "ACME" --company-id COMPANY-ID --wait

# Add a subtask to a template, then remove it
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" --confirm yes template-task-create TEMPLATE-ID \
  --title "Send agenda" --parent-id TEMPLATE-TASK-ID
skills/synatra-projects/scripts/synatra-projects.sh --env "$SYNATRA_WORKSPACE" template-task-delete TEMPLATE-ID TEMPLATE-TASK-ID --confirm yes
```
<!-- /mcp:omit -->
<!-- mcp:only
## Calls

`null` clears a link. In a reorder, omitted phases keep their relative order after the named ones.

```text
projects_list({"lifecycleStageId":"STAGE-ID","ownerId":"USER-ID"})
projects_create({"name":"Onboarding","key":"ONB","companyId":"COMPANY-ID","dealId":"DEAL-ID","ownerId":"USER-ID","tags":["onboarding"]})
projects_update({"projectId":"PROJECT-ID","description":"Current work backlog"})
projects_update({"projectId":"PROJECT-ID","companyId":null})
projects_archive({"projectId":"PROJECT-ID","reason":"Completed"})
project_phases_list({"projectId":"PROJECT-ID"})
project_phases_create({"projectId":"PROJECT-ID","name":"Delivery","endDate":"2026-09-30"})
project_phases_update({"phaseId":"PHASE-ID","exitCriteria":"Acceptance signed off"})
project_phases_reorder({"projectId":"PROJECT-ID","orderedPhaseIds":["DISCOVERY-PHASE-ID","DELIVERY-PHASE-ID"]})
project_phases_delete({"phaseId":"PHASE-ID"})
```
-->

## Create a Project from a Template

A **project template** is a reusable blueprint of phases and tasks. Creating a project from one builds the project and its phases immediately, then copies the template's tasks in the background.

<!-- mcp:omit -->
1. Run `templates` and match the template the user named. If two names are close, ask which one; never guess.
2. Optionally run `template TEMPLATE-ID` to tell the user what it will create (phases and tasks).
3. Resolve owner, company, contact and deal IDs the same way as for `create`.
4. Run `create-from-template TEMPLATE-ID --name ... --key ... --wait` with `--confirm yes`. The script prints the `clientOperationId` it used. Use a fresh id for each user request; reuse the same id **only** to retry a request whose response was lost. That returns the original project instead of building a second one.
5. Read the final status:
   - `completed`: report the project link (`webUrl`).
   - `failed` or `cancelled`: a partially created project exists. Give the user its link and let them decide whether to keep or archive it. A new attempt needs a new id.
   - `paused`: it will not finish by itself. Cancel it (`instantiation-cancel JOB-ID`) only if the user asks.

`--wait` is a helper option. On MCP, call `project_templates_instantiate` with `templateId`, `name`, `key`, the other fields and a fresh `clientOperationId` (same reuse rule as above). Take `jobId` from the reply and call `project_template_instantiations_get` with it every few seconds (start at 1 second, back off to 10) until `status` is `completed`, `failed`, `cancelled` or `paused`, for at most 5 minutes. If it is still running then, tell the user the job is still building and give them the `jobId`. Cancel with `project_template_instantiations_cancel` only if the user asks.
<!-- /mcp:omit -->
<!-- mcp:only
1. Call `project_templates_list` and match the template the user named. If two names are close, ask which one; never guess.
2. Optionally call `project_templates_get` to tell the user what it will create (phases and tasks).
3. Resolve owner, company, contact and deal IDs the same way as for a new project.
4. After approval, call `project_templates_instantiate` with `templateId`, `name`, `key`, the other fields and a fresh `clientOperationId`. Use a fresh id for each user request; reuse the same id **only** to retry a request whose response was lost. That returns the original project instead of building a second one.
5. Take `jobId` from the reply and call `project_template_instantiations_get` with it every few seconds (start at 1 second, back off to 10) until `status` is final, for at most 5 minutes. If it is still running then, tell the user and give them the `jobId`.
6. Read the final status:
   - `completed`: report the project link (`webUrl`).
   - `failed` or `cancelled`: a partially created project exists. Give the user its link and let them decide whether to keep or archive it. A new attempt needs a new id.
   - `paused`: it will not finish by itself. Call `project_template_instantiations_cancel` only if the user asks.
-->

Archived templates cannot be used for new projects.

## Curate Templates (template administrators)

Template curation needs workspace settings rights, the same as Settings → Objects → Project → Templates.

<!-- mcp:omit -->
- `template-create` starts an empty template. `template-capture PROJECT-ID` saves an existing project's phases and tasks as a template. The response counts what was left out: dates, dependencies and notes are never copied, and tasks the user cannot see are skipped. Tell the user those counts.
- `template-task-create` / `template-task-update` / `template-task-delete` add, edit and remove tasks. `--parent-id` makes a subtask of another task in the same template. A task that still has subtasks cannot be removed: remove its subtasks first. Task dependencies are not part of templates.
- `template-phase-create` / `-update` / `-delete` manage phases. Removing a phase keeps its tasks in the template, without a phase.
- `template-update --archive` hides a template from selection, and `--restore` brings it back. `templates --archived` lists archived templates. `template-delete` is refused once any project was created from the template; archive it instead.
<!-- /mcp:omit -->
<!-- mcp:only
- `project_templates_create` starts an empty template. `project_templates_capture` saves an existing project's phases and tasks as a template. The response counts what was left out: dates, dependencies and notes are never copied, and tasks the user cannot see are skipped. Tell the user those counts.
- `project_templates_tasks_create`, `_update` and `_delete` add, edit and remove tasks. `parentTemplateTaskId` makes a subtask of another task in the same template. A task that still has subtasks cannot be removed: remove its subtasks first. Task dependencies are not part of templates.
- `project_templates_phases_create`, `_update` and `_delete` manage phases. Removing a phase keeps its tasks in the template, without a phase.
- `project_templates_update` with `archived: true` hides a template from selection, and `false` brings it back. `project_templates_archived_list` lists archived templates. A delete is refused once any project was created from the template; archive it instead.
-->
- Edits only affect projects created afterwards. Editing a template while a project is being created from it makes that creation fail rather than mix old and new content, so finish or cancel running creations first.

## Template delivery roles

Delivery roles are separate from access-control roles. Configure the workspace
roster through `synatra-workspace-settings` (`objectType: "project"`), resolving
people through `synatra-directory` first. Templates refer to stable roster keys:
`roleKey` is the responsible task owner, `reviewerRoleKey` is the reviewer,
`consultedRoleKeys` and `informedRoleKeys` produce informational task labels,
and a phase's `ownerRoleKey` determines its owner. C/I labels do not grant access
or subscribe people to notifications. A reviewer is not automatically the gate
signatory; the pipeline's phase-owner sign-off policy decides that.

(CLI: use `request` and the generated reference for these fields; the legacy
shell helper does not expose every new option.)

Instantiation uses roster defaults; optional `roleAssignments: {"role_key":"USER-ID"}` overrides
individual roles for this project. Declared roles must resolve to active workspace
members before any project is created. The resolved roster is frozen for the run;
later roster changes affect future projects. Reuse the identical assignments and
`clientOperationId` for a transport retry; changing the body requires a new id.

```bash
"$SYNATRA_CLI" request --operation project_templates.tasks.update --env "$SYNATRA_WORKSPACE" --input '{"templateId":"TEMPLATE-ID","taskId":"TASK-ID","roleKey":"project_manager","reviewerRoleKey":"director","consultedRoleKeys":["estimator"]}' --confirm yes --json
"$SYNATRA_CLI" request --operation project_templates.instantiate --env "$SYNATRA_WORKSPACE" --input '{"templateId":"TEMPLATE-ID","clientOperationId":"11111111-1111-4111-8111-111111111111","name":"Client project","key":"CLIENT","roleAssignments":{"project_manager":"USER-ID"},"customFields":{"location":"Bristol"}}' --confirm yes --json
```

For a new request, replace the example operation id with a newly generated UUID.
Read the run status to completion; a returned project id alone does not mean all
tasks are ready. Successful template runs batch assignments into one summary per
recipient; failures/cancellations do not announce a completed project.

## Project Phases and Milestones

A **project phase** is an ordered container for work inside one project, such as Discovery, Planning, or Delivery. It is not the same as any of the following:

- `lifecycleStageId`: the workflow status of a project, phase, or task in its lifecycle pipeline.
- `sprintId`: a time-box assignment on a task.
- `taskType: milestone`: a top-level task that represents a checkpoint.

New projects normally receive a default **Planning** phase. Each newly created phase also gets a canonical closing milestone by default, titled `<phase name> complete`; the phase response exposes it as `closingMilestoneTaskId`. Existing projects created before phase bootstrap may remain unphased until phases are added. Do not invent phase IDs: list the project's phases first.

<!-- mcp:omit -->
`phase-create` supports `--name`, `--description`, `--exit-criteria`, `--sort-order`, `--start-date`, `--end-date`, `--owner-id`, `--team-id`, `--color`, `--icon`, `--lifecycle-pipeline-id`, and `--lifecycle-stage-id`. Use `--without-closing-milestone` only when the user explicitly does not want the normal phase gate, or use `--closing-milestone-title` to choose its initial title.

`phase-update` supports the same descriptive, ordering, date, ownership, presentation, and lifecycle fields. An empty description, exit criterion, date, owner, team, or lifecycle value clears that field.
<!-- /mcp:omit -->
<!-- mcp:only
On `project_phases_create`, send `createClosingMilestone: false` only when the user explicitly does not want the normal phase gate, or `closingMilestoneTitle` to choose its initial title. On an update, `null` clears a description, exit criterion, date, owner, team or lifecycle value.
-->

Deleting a phase is destructive: Synatra soft-deletes its canonical closing milestone and clears `phaseId` from the phase's remaining tasks. It does not delete those ordinary tasks. Always read the project's phases and confirm the intended phase with the user before the delete (CLI: `phase-delete` needs `--confirm yes`).

## Phase gates

The project's pipeline can turn each phase's closing milestone into a sign-off gate (settings live on the pipeline; see `synatra-pipelines` → Phase gates). The project's phase list returns them as `phaseGate`:

- `mode: "block"`: the closing milestone (`closingMilestoneTaskId`) cannot be completed while any other task in the phase, subtasks included, is open. Tasks moved to a closed, not-won stage such as "Not applicable" count as finished.
- `signOff: "phase_owner"`: only the phase's `ownerId`, or `projectOwnerId` when the phase has no owner, can complete it. Under this rule only that person (or a tenant admin) can change the phase owner, change the closing milestone, delete the phase, or — while any phase has no owner — change the project owner. The closing milestone is reassigned to the signatory automatically.

Before completing a closing milestone, read `phaseGate` and the phase's open tasks. Do not try to work around a refusal:

- `PHASE_GATE_OPEN_TASKS`: tell the user which tasks are still open. Close them or mark them not applicable only if the user asks.
- `PHASE_GATE_SIGN_OFF_FORBIDDEN`: name the signatory and stop. Do not reassign owners to get past it.

Setting up a gated delivery process:

1. Gate the project pipeline (`synatra-pipelines`).
2. In the template, mark each phase's closing task: set `closingTaskId` with `project_templates.phases.update` (CLI: `template-phase-update TEMPLATE-ID PHASE-ID --closing-task-id TEMPLATE-TASK-ID --confirm yes`). It must be a top-level task in that phase. An empty value clears it. While a task closes a phase it cannot be moved to another phase or made a subtask.
3. Create projects from the template. Each phase gets its closing task as its closing milestone.
4. Set `ownerRoleKey` on each template phase to resolve its owner from the workspace roster at creation; use `project_phases.update` with `ownerId` for an authorised later change.

Capturing a project as a template carries each phase's closing milestone across as its closing task.

## Create / Update Fields

<!-- mcp:omit -->
Both `create` and `update` forward the following body fields to the internal mutation:

- `--name`, `--description`, `--status`
- `--start-date`, `--target-end-date`, `--actual-end-date` (update only)
- `--owner-id` (nullable on update)
- `--lifecycle-pipeline-id`, `--lifecycle-stage-id`
- `--repository`, `--default-branch`
- `--tag` (repeatable) or `--tags` (CSV)
- `--parent-project-id` (nullable on update)
- `--contact-id`, `--company-id`, `--deal-id` (nullable on update — pass an empty string to clear the link)
<!-- /mcp:omit -->

`key` is required at create time (CLI: `--key`). It is the prefix of the project's task numbers (`ONB-1`, `ONB-2`, …): it is normalised to 2–10 upper-case letters or digits starting with a letter (so `content-backlog` becomes a shorter generated key), and if it is taken the project gets the next free variant (`ONB2`) — read the created project back and report the key it actually got. A rename (UI, or the `projects.update` operation's `key` field; not the helper script) renumbers the project's tasks with the same numbers and the new prefix (`ONB-5` → `OB-5`); old numbers keep resolving, and a rename to a key another project holds or held is rejected with a suggested alternative. Raw `metadata` is intentionally not exposed; manage it via the UI or internal tooling.

## Project access (Everyone / Private)

A project is **Everyone** (`mode: "workspace"`: anyone who can normally see
projects in this workspace) or **Private** (its owner plus invited people).
Members have a role: `viewer` (can view), `editor` (can edit) or `manager` (can
manage access). Only a person's own personal credential can read or change
access; a workspace or machine key is refused (403). If the credential is not
personal, stop and tell the user to do it in the app (project header → Manage
access).

1. Read first: `projects.access.get` with `{"projectId":"PROJECT-ID"}`. It
   returns `mode`, `ownerId`, `members`, `revision` and `capabilities` (what
   this person may change). When `managedOn` is set, access is managed on that
   root project: change it there. Resolve people with `synatra-directory`.
2. Every change sends the `revision` you just read as `expectedRevision` and
   returns the new `revision`. A 409 means access changed meanwhile: read again,
   check the change still makes sense, then retry with the new revision.

```bash
# Read access
"$SYNATRA_CLI" request --operation projects.access.get --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID"}' --json
# Make Private with its first members (owner only). Unlisted people, including assignees, lose access.
"$SYNATRA_CLI" request --operation projects.access.mode.set --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID","mode":"private","members":[{"userId":"USER-ID","role":"editor"}],"expectedRevision":0}' --confirm yes --json
# Add a person, or change their role (owner or a manager; only the owner appoints managers)
"$SYNATRA_CLI" request --operation projects.access.members.add --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID","userId":"USER-ID","role":"viewer","expectedRevision":1}' --confirm yes --json
# Remove a person: they lose access at once, even with tasks still assigned
"$SYNATRA_CLI" request --operation projects.access.members.remove --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID","userId":"USER-ID","expectedRevision":2}' --confirm yes --json
# Transfer ownership (owner only); formerOwnerRole keeps the old owner as a member
"$SYNATRA_CLI" request --operation projects.access.owner.transfer --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID","ownerId":"USER-ID","formerOwnerRole":"editor","expectedRevision":3}' --confirm yes --json
# Return to Everyone (owner only): removes the whole member list
"$SYNATRA_CLI" request --operation projects.access.mode.set --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID","mode":"workspace","members":[],"confirmDisclosure":true,"expectedRevision":4}' --confirm yes --json
```

- To create a project Private from the start, pass
  `"privacy":{"mode":"private","members":[{"userId":"USER-ID","role":"editor"}]}`
  to `projects.create`. It is never Everyone in between.
- Before making a project Private, tell the user who will lose access (task
  assignees not in the list). Before returning to Everyone, say plainly that
  everyone in the workspace will be able to see it and the member list is
  removed; send `confirmDisclosure: true` only after the user agrees.
- Subprojects follow their Private root. Removing someone does not reassign
  their tasks; offer to reassign them separately.
- For an Everyone project, change the owner with `projects.update`; the
  transfer operation is for Private projects.

## Custom-field values

Read the object's field definitions and current record before writing values.
`projects.create`, `projects.update` and `project_templates.instantiate` accept
`customFields` as a JSON map keyed by `fieldKey`. Reads expose that map at
`metadata.customFields`, the same storage used by the app. Omission preserves
existing values; a supplied map replaces the whole map; `{}` clears it. To change
one field, read the existing map and send it with that one change. Unrelated
metadata, including integration provenance and the frozen template role snapshot,
is preserved. The API accepts at most 100 fields and 64 KiB of JSON values.

```bash
"$SYNATRA_CLI" request --operation projects.update --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID","customFields":{"location":"Bristol","gifa":1240.5,"tcp":0,"po_number":""}}' --confirm yes --json
```

The example replaces every existing custom-field value; merge the current map
first unless replacing it all is the authorised intent. 
(CLI: use canonical `request` for these values, not flags of the legacy shell helper.)

## Project and phase notebooks

For project material, use `synatra-notebook` and its
[record-home workflow](../synatra-notebook/references/record-homes.md). Resolve
the project and phase IDs first. A project home normally sits under its live
company's home, otherwise under the Projects section; a phase home sits under
its project home. Homes are lazy, and manual placement can override the rule.
Project → Settings → **Notebook home** identifies the actual project home;
Library creates record-filed project/phase pages. Ordinary project links are
not home identity. Preserve these homes when building topical hubs, and do not
retire Projects because its body is empty. Changing a project's company can
schedule movement of its automatic home and subtree; consider that consequence
before an authorised record update.

## Notes

- If the generated reference does not list a project-get operation, use the list workflow and match the canonical ID; do not infer a route.
- Use the list filters to narrow to a specific project until a detail endpoint exists.

## Common Filters

<!-- mcp:omit -->
`list` supports:

- `--owner-id <userId>`
- `--contact-id <id>`, `--contact-empty`, `--contact-not-empty`
- `--company-id <id>`, `--company-empty`, `--company-not-empty`
- `--deal-id <id>`, `--deal-empty`, `--deal-not-empty`
- `--parent-project-id <id>`, `--parent-empty`, `--parent-not-empty`
- `--pipeline-id <id>`
- `--stage-id <id>`
- `--search <term>`
- `--sort-by <field>`
- `--sort-order <asc|desc>`
- `--limit <n>`
- `--offset <n>`
- `--cursor <nextCursor>`
- `--custom-filter '<json condition>'` (repeatable; see below)
<!-- /mcp:omit -->
<!-- mcp:only
`projects_list` filters by owner, contact, company, deal, parent project, pipeline, stage, tags and search text. Each link has an `…IsEmpty` filter, for example `companyIdIsEmpty: true` for projects with no company.
-->

### Filter by custom field

Get field keys and types from `custom_fields.list` (`{"objectType":"project"}`). Only active fields with `isFilterable` work: `user` and
`select` take `equals` (or `is_any_of` with one value), `boolean` takes
`equals`, `number` takes `equals`, `not_equals`, `greater_than`,
`greater_than_or_equals`, `less_than` or `less_than_or_equals`. Conditions are
ANDed; at most 32 on 5 distinct fields. Use the bare key, not `cf:<key>`.

```bash
"$SYNATRA_CLI" request --operation projects.list --env "$SYNATRA_WORKSPACE" --input '{"customFieldFilters":[{"fieldKey":"approver","operator":"equals","value":"USER-ID"}]}' --json
```

The count is unknown (`totalCount: -1`); page with `nextCursor` while `hasMore`
is true (offset is refused). An unknown or non-filterable field is a 400 naming
the cause, never an empty list.

## Write Behavior

Write operations can trigger approval if the workspace uses assistant keys with approval gates enabled. (CLI: the script sends `X-Run-Id` and records approval challenges so webhook correlation still works.)

## Change history

To answer who changed a field on a project and when, use `change_history.record.list` with `objectType: "project"` and the record's `id` (MCP `change_history_record_list`). The `synatra-capabilities` skill describes the filters and paging.
