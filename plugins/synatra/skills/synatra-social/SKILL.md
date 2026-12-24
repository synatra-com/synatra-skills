---
name: synatra-social
description: "Manage Synatra social posting through the assistant REST API. Use when a user wants to list or read social posts (drafts, scheduled or published, with their text and live links), list connected social accounts, draft or edit posts, schedule or cancel posts, attach or generate media, or browse swipe files and templates."
metadata:
  {
    "openclaw":
      {
        "emoji": "📣",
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

# Synatra Social Skill

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-social --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Use the social posting operations for posts, accounts, media, swipe files and templates.

<!-- mcp:omit -->
## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

For CLI commands, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.
<!-- /mcp:omit -->


<!-- mcp:omit -->
## Status

Inspect the generated capability reference at runtime and use only operations whose CLI status is `live`. Never rely on remembered preview/unavailable claims or substitute direct internal-function calls.
<!-- /mcp:omit -->

## Reading posts

Use `social.posts.list` to find posts and `social.posts.get` to read one in
full. Both are reads with the social read permission, so they need no write
approval.
They return only posts the credential user can see in Synatra Social.

- Filter with `status` (`draft`, `scheduled`, `publishing`, `published`,
  `failed`; comma-separated for several), `platform` (for example `linkedin`),
  `accountId`, `tagIds` with `tagMatch`, and `from`/`to`. `from`/`to` are ISO
  8601 date-times matched against the published time, else the scheduled time.
- For "posts published this month", send `status=published`, `from` and `to`
  for the month, and `sortBy=publishedAt`.
- Follow `nextCursor` while `hasMore` is true. A filtered page can be short or
  empty before the end; keep following the cursor.
- The standard view gives a 280-character `excerpt`. When `textTruncated` is
  true, read the full `text` with `fields=text`, `view=expanded` or
  `social.posts.get`. Never present an excerpt as the full post.
- Each row's `targets` lists one entry per account with `status`,
  `platformPostId` and `platformUrl`. Use the URL as the live link. Report a
  target with `status` `unknown` or `failed` as not confirmed live.

Example:

```bash
"$SYNATRA_CLI" request --operation social.posts.list --env "$SYNATRA_WORKSPACE" \
  --input '{"status":"published","platform":"linkedin","from":"2026-12-01T00:00:00Z","to":"2026-12-31T23:59:59Z","sortBy":"publishedAt","limit":50}' --json
```

## Observation history

Take `postId` (the row `id`), `accountId` and `platformPostId` for
`social.metrics.history` from a published target in `social.posts.list` or
`social.posts.get`.

When reporting post performance, select an exact account and published target.
History values are post-lifetime snapshots on UTC observation days, not daily
activity. Use the latest observation and show its age; do not sum snapshots,
invent missing days, or turn missing/unsupported metrics into zero. Connection
changes start a separate series. Report availability and truncation alongside
values, and do not infer incremental lift or causation from these observations.

<!-- mcp:omit -->
## Helper Script

```bash
# Show planned commands and current wire-up status
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --help

# Once the public REST routes ship, the planned commands will work as:
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" accounts
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" posts --status draft
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft-create \
  --text "Hello world" \
  --account-id LI-123 --account-id IG-456 \
  --tag launch
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes schedule POST-ID --at 2026-06-01T09:00:00Z
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes cancel POST-ID
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" assets --type image
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes generate-media \
  --type image --prompt "minimalist hero image of a turquoise wave" --size 1024x1024
```
<!-- /mcp:omit -->
<!-- mcp:only
## Writing posts

`scheduledAt` is epoch milliseconds in UTC. Show the user the time in their own time zone before approval.

```text
social_posts_draft_create({"accountIds":["ACCOUNT-ID"],"targetPlatforms":["linkedin"],"content":{"text":"Hello world","media":[]},"tags":["launch"]})
social_posts_schedule({"postId":"POST-ID","scheduledAt":1780304400000})
social_posts_cancel({"postId":"POST-ID"})
social_assets_list({"assetType":"image"})
```
-->

## Approval Behaviour

<!-- mcp:omit -->
Write commands send `X-Run-Id` and surface approval challenges using the shared CLI pattern (the script writes a row to `~/.openclaw/logs/write-runs.log` and prints the challenge id when policy returns `APPROVAL_REQUIRED`). Open the printed `approvalUrl` in the workspace web app to approve.

## Completing Public REST Routes

To make an operation live, implement the matching public Convex HTTP handler under `convex/platform/api/http/`, route it through the registered assistant operation and approval policy, and update the canonical transport status in `convex/platform/api/assistantCapabilityRegistry.ts`.

The capability generator and CI checks must then be regenerated. Registration alone is not proof of availability.
<!-- /mcp:omit -->
<!-- mcp:only
A write can return an approval link. Show it to the user, wait for them to approve in Synatra, then retry the same call.
-->
