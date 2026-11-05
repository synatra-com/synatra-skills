---
name: synatra-context
description: "Use Synatra graph-backed context before raw records. Use when a user asks for operational context around a person, thread, deal, or project, or wants to understand how two entities are related. Supports --env <workspace> to target a configured workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "🕸️",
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

# Context Graph

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-context --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use this skill first when the user needs operational understanding rather than raw records.

## Canonical Order

1. Use graph/context endpoints for person, thread, deal, project, and relationship context.
2. Use digest and attention endpoints for priorities and "what matters now".
3. Use domain skills such as Contacts, Tasks, Email, Projects, or Attachments for exact records or writes.

## Helper Script

Run from the repository root:

```bash
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" person <contactId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" thread <threadId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" deal <dealId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" project <projectId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" bridge --from-type contact --from-id <id> --to-type project --to-id <id>
```

## Notes

- The `intention` graph route is intentionally not exposed until the backend route exists.
- If a graph result points to a raw entity that must be inspected or changed, switch to the relevant domain skill.

## Workspace glossary

Search `glossary.terms.search` before proposing a term; aliases identify the same term. Use `glossary.terms.list` with status/kind filters and follow its cursor. Read details with `glossary.terms.get`. Propose candidates with a definition and up to 20 aliases; optionally name a readable company, contact or project. Updates replace editable fields. A personal-owner edit preserves approval and re-stamps the approver; a non-human edit returns an approved term to candidate and withdraws its graph edge and meeting vocabulary until reapproved. Unreadable or deleted CRM links return null in reads, including links outside the credential’s effective permissions. Product record links are deferred until the graph supports product nodes. A person using their own personal connection approves or retires terms; assistants cannot do either. Retire with a reason and, when applicable, an approved replacement. Retired names become available again. Approved vocabulary feeds meetings. Notebook reviews remain read-only.
