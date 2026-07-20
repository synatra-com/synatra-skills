---
name: synatra-directory
description: "Find active users in a Synatra workspace and resolve names or email addresses to canonical user IDs. Use before assigning tasks, projects, CRM records, meeting follow-ups, or delegated email work when the user supplies a person's name/email instead of a user ID, or when an assignee/reporter/reviewer ID must be verified."
---

# Synatra Directory

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-directory --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Resolve workspace people to the canonical `userId` accepted by Synatra assignment APIs.

## Configuration

Credentials resolve through `skills/shared/resolve-env.sh`. After the shared preflight, use `--env <workspace>` to target the selected routing alias. `skills/shared/synatra-env-list.sh` only inspects cached aliases and cannot determine remote access.

## Commands

```bash
# List active workspace users
skills/synatra-directory/scripts/synatra-directory.sh --env "$SYNATRA_WORKSPACE" list

# Search by display name or email
skills/synatra-directory/scripts/synatra-directory.sh --env "$SYNATRA_WORKSPACE" search "Alex Morgan"
skills/synatra-directory/scripts/synatra-directory.sh --env "$SYNATRA_WORKSPACE" search "alex@example.com"

# Verify a canonical user ID
skills/synatra-directory/scripts/synatra-directory.sh --env "$SYNATRA_WORKSPACE" get USER-ID

# Include invited or suspended memberships when explicitly needed
skills/synatra-directory/scripts/synatra-directory.sh --env "$SYNATRA_WORKSPACE" list --include-inactive --limit 100
```

Use the generated `directory.users.list` contract for supported inputs and limits; do not infer query fields from prose.

## Assignment Workflow

1. Search with the person's most specific supplied identifier; prefer a full email address over a name.
2. Use only an active result unless the user explicitly requests otherwise.
3. Treat a case-insensitive exact email match as authoritative.
4. Treat an exact display-name match as usable only when it is unique.
5. If multiple candidates remain, show the candidates and ask the user to choose. Never guess an assignee.
6. Pass the selected `userId` to the calling skill as `ownerId`, `reporterId`, `reviewerId`, or `assigneeUserId`, depending on that API's contract.
7. After a write, verify that the returned record contains the selected ID.

Each result contains `userId`, `displayName`, `email`, `avatar`, `isActive`, and `membershipStatus`. A `truncated: true` response means the result or bounded directory scan was incomplete; narrow the search before assigning.

## Permissions and Safety

- Read the generated reference for the required permission.
- This skill is read-only.
- Resolve users in the same `--env` workspace as the write. User IDs are workspace-scoped assignment targets and must not be copied between workspaces without a fresh lookup.
- Do not expose the directory broadly when the user only needs one match; return the minimum useful candidate set.
