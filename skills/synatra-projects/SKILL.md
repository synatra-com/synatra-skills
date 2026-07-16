---
name: synatra-projects
description: "Read and manage Synatra projects and project phases over the external REST API. Use when a user wants to list projects, create or update a project, archive a project, manage its ordered phases and closing milestones, inspect project type definitions, or inspect the project custom-fields schema. Supports --env <workspace> to target a specific workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "📁",
        "requires": { "bins": ["curl", "jq"] },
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

Use the Synatra projects REST API through the shared assistant capability layer.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace. Run `skills/shared/synatra-env-list.sh` to inspect configured workspaces.

## Resolve Project Owners

When a project owner is supplied as a name or email, run `synatra-directory` in the same workspace and use the unique active result's `userId` as `--owner-id`. Never copy an owner ID from another workspace or guess between duplicate names; verify the owner after the write.

## Workspace Targeting

All commands accept `--env <workspace>`:

- `spider` by default
- `--env dev`
- `--env circeaurasupport`

Run `skills/shared/synatra-env-list.sh` to see configured workspaces.

## Supported Endpoints

- `GET /api/v1/synatra/projects`
- `POST /api/v1/synatra/projects`
- `PATCH /api/v1/synatra/projects/:id`
- `POST /api/v1/synatra/projects/:id/archive`
- `GET /api/v1/synatra/projects/types`
- `GET /api/v1/synatra/projects/custom-fields/schema`
- `GET /api/v1/synatra/project-phases?projectId=:projectId`
- `POST /api/v1/synatra/project-phases`
- `PATCH /api/v1/synatra/project-phases/:phaseId`
- `POST /api/v1/synatra/project-phases/reorder`
- `DELETE /api/v1/synatra/project-phases/:phaseId`

## Helper Script

```bash
# List projects
skills/synatra-projects/scripts/synatra-projects.sh list --stage-id STAGE-ID --owner-id USER-ID

# Get project types for AI/project categorization
skills/synatra-projects/scripts/synatra-projects.sh types

# Get project custom-field schema
skills/synatra-projects/scripts/synatra-projects.sh custom-fields

# Create a project
skills/synatra-projects/scripts/synatra-projects.sh create --name "Content Backlog" --key "content-backlog"

# Create a project linked to a company, contact, and deal
skills/synatra-projects/scripts/synatra-projects.sh create \
  --name "Onboarding" --key "ONB" \
  --company-id COMPANY-ID --contact-id CONTACT-ID --deal-id DEAL-ID \
  --lifecycle-pipeline-id PIPELINE-ID --lifecycle-stage-id STAGE-ID \
  --owner-id USER-ID --tag onboarding --tag priority

# Update a project (set new owner)
skills/synatra-projects/scripts/synatra-projects.sh update PROJECT-ID --status active --description "Current work backlog"

# Attach a company to an existing project
skills/synatra-projects/scripts/synatra-projects.sh update PROJECT-ID --company-id COMPANY-ID

# Clear a connection (pass an empty string — sends JSON null)
skills/synatra-projects/scripts/synatra-projects.sh update PROJECT-ID --company-id ""

# Archive a project
skills/synatra-projects/scripts/synatra-projects.sh archive PROJECT-ID --reason "Completed"

# List phases, including each phase's canonical closing milestone task
skills/synatra-projects/scripts/synatra-projects.sh phases PROJECT-ID

# Create and update phases
skills/synatra-projects/scripts/synatra-projects.sh phase-create PROJECT-ID \
  --name "Delivery" --end-date 2026-09-30 --color teal --icon rocket
skills/synatra-projects/scripts/synatra-projects.sh phase-update PHASE-ID \
  --exit-criteria "Acceptance signed off"

# Put the named phases first, in this order; omitted phases keep their relative order afterwards
skills/synatra-projects/scripts/synatra-projects.sh phase-reorder PROJECT-ID \
  --phase-id DISCOVERY-PHASE-ID --phase-id DELIVERY-PHASE-ID

# Delete a phase (also deletes its canonical closing milestone and leaves other tasks unphased)
skills/synatra-projects/scripts/synatra-projects.sh phase-delete PHASE-ID --confirm yes
```

## Project Phases and Milestones

A **project phase** is an ordered container for work inside one project, such as Discovery, Planning, or Delivery. It is not the same as any of the following:

- `lifecycleStageId`: the workflow status of a project, phase, or task in its lifecycle pipeline.
- `sprintId`: a time-box assignment on a task.
- `taskType: milestone`: a top-level task that represents a checkpoint.

New projects normally receive a default **Planning** phase. Each newly created phase also gets a canonical closing milestone by default, titled `<phase name> complete`; the phase response exposes it as `closingMilestoneTaskId`. Existing projects created before phase bootstrap may remain unphased until phases are added. Do not invent phase IDs: list the project's phases first.

`phase-create` supports `--name`, `--description`, `--exit-criteria`, `--sort-order`, `--start-date`, `--end-date`, `--owner-id`, `--team-id`, `--color`, `--icon`, `--lifecycle-pipeline-id`, and `--lifecycle-stage-id`. Use `--without-closing-milestone` only when the user explicitly does not want the normal phase gate, or use `--closing-milestone-title` to choose its initial title.

`phase-update` supports the same descriptive, ordering, date, ownership, presentation, and lifecycle fields. An empty description, exit criterion, date, owner, team, or lifecycle value clears that field.

Deleting a phase is destructive: Synatra soft-deletes its canonical closing milestone and clears `phaseId` from the phase's remaining tasks. It does not delete those ordinary tasks. Always confirm the intended phase with `phases PROJECT-ID`, then pass the required `--confirm yes` to `phase-delete`.

## Create / Update Fields

Both `create` and `update` forward the following body fields to the internal mutation:

- `--name`, `--description`, `--status`
- `--start-date`, `--target-end-date`, `--actual-end-date` (update only)
- `--owner-id` (nullable on update)
- `--lifecycle-pipeline-id`, `--lifecycle-stage-id`
- `--repository`, `--default-branch`
- `--tag` (repeatable) or `--tags` (CSV)
- `--parent-project-id` (nullable on update)
- `--contact-id`, `--company-id`, `--deal-id` (nullable on update — pass an empty string to clear the link)

`--key` is required at create time and is intentionally immutable through the REST API. Raw `metadata` is also intentionally not exposed; manage it via the UI or internal tooling.

## Notes

- The current external REST surface does not expose `GET /projects/:id`, so this skill cannot fetch one project directly by ID.
- Use `list` filters to narrow to a specific project until a detail endpoint exists.

## Common Filters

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

## Write Behavior

Write operations can trigger approval if the workspace uses assistant keys with approval gates enabled. The script sends `X-Run-Id` and records approval challenges so webhook correlation still works.

## Permissions

- Read: `synatra:projects:read`
- Write: `synatra:projects:write`
