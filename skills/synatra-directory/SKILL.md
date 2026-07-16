---
name: synatra-directory
description: "Find active users in a Synatra workspace and resolve names or email addresses to canonical user IDs. Use before assigning tasks, projects, CRM records, meeting follow-ups, or delegated email work when the user supplies a person's name/email instead of a user ID, or when an assignee/reporter/reviewer ID must be verified."
---

# Synatra Directory

Resolve workspace people to the canonical `userId` accepted by Synatra assignment APIs.

## Configuration

Credentials resolve through `skills/shared/resolve-env.sh`. Use `--env <workspace>` to target a configured workspace and `skills/shared/synatra-env-list.sh` to inspect workspace aliases.

## Commands

```bash
# List active workspace users
skills/synatra-directory/scripts/synatra-directory.sh list

# Search by display name or email
skills/synatra-directory/scripts/synatra-directory.sh search "Alex Morgan"
skills/synatra-directory/scripts/synatra-directory.sh search "alex@example.com"

# Verify a canonical user ID
skills/synatra-directory/scripts/synatra-directory.sh get USER-ID

# Include invited or suspended memberships when explicitly needed
skills/synatra-directory/scripts/synatra-directory.sh list --include-inactive --limit 100
```

The endpoint is `GET /api/v1/synatra/directory/users`. Supported query parameters are `searchTerm`, `userId`, `activeOnly`, and `limit` (maximum 100).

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

- Read permission: `synatra:team-members:read`.
- This skill is read-only.
- Resolve users in the same `--env` workspace as the write. User IDs are workspace-scoped assignment targets and must not be copied between workspaces without a fresh lookup.
- Do not expose the directory broadly when the user only needs one match; return the minimum useful candidate set.
