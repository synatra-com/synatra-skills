---
name: synatra-task-write
description: "Coordinate multi-step, human-approved Synatra work that spans both task changes and project structure, such as placing a new milestone in a project phase. Use only when the request requires composing synatra-tasks with synatra-projects. For an ordinary task write use synatra-tasks; for a project or phase change use synatra-projects."
metadata:
  {
    "openclaw":
      {
        "emoji": "✏️",
        "requires": { "bins": ["synatra", "jq"] },
      },
  }
---

# Synatra Task Write Workflow

This is a coordination skill, not an API or CLI owner. It composes:

- `synatra-tasks` for task and milestone reads or writes;
- `synatra-projects` for projects, phases, and closing-milestone relationships;
- `synatra-directory` when a person must be resolved to a canonical user ID;
- `synatra-attachments` when files must be linked after task creation.

Do not use the retired `synatra-task-write.sh` helper or maintain route, field, permission, response, or approval-policy inventories here. The owning skills and their generated capability references are authoritative.

## Workflow

1. Identify the intended workspace and follow the owning skills' authoritative discovery preflight. Set `SYNATRA_WORKSPACE` to the selected local routing alias and use it for every composed step. Never rely on a default workspace or an unverified cached alias.
2. Read the relevant owner skills and their generated operation references. Confirm each required operation is CLI-live.
3. Resolve canonical project, phase, task, milestone, attachment, and user IDs before proposing writes. A project phase is distinct from a task lifecycle stage and a sprint.
4. Present the complete write plan, including the workspace, ordered operations, payloads, relationships, and expected results.
5. Obtain explicit user approval for every write. Add `--confirm yes` only after that approval; a server-side low-risk classification never substitutes for user approval.
6. Execute each step through its owning skill. Stop on an approval challenge, validation failure, ambiguous identity, or partial result rather than continuing with dependent writes.
7. Re-read the affected task and project through the owner skills. Verify phase placement, milestone relationships, assignees, dates, and attachment links before reporting completion.

## Composition rules

- Use `synatra-tasks` alone for ordinary create, update, complete, or delete requests.
- Use `synatra-projects` alone for project or phase management.
- Use this workflow only when the result depends on both surfaces, for example creating a milestone in an existing phase or creating work and then updating a phase's closing milestone.
- Milestones are tasks whose task type is `milestone`; let `synatra-projects` own the phase's closing-milestone relationship.
- Resolve a person's name or email with `synatra-directory` in the same workspace before assigning them.
- Create the task first, capture its canonical ID, then use `synatra-attachments` for files.
- Never put credentials, customer secrets, or production data into prompts, notes, task bodies, or workflow evidence.

If an owner skill cannot express a required field or operation, report the capability gap. Do not fall back to raw `curl` or infer an undocumented endpoint.
