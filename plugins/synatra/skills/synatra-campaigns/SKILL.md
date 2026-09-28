---
name: synatra-campaigns
description: "Author Synatra campaign email templates and run email campaigns through synatra-cli: list, read, create and version templates; create, edit and target campaign drafts; send tests, launch or schedule, and cancel. Use when a user wants an agent to prepare or send marketing email. Plain HTML only; CMS block templates are edited in the app."
---

# Synatra Campaigns

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-campaigns --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Email templates

1. Select the workspace explicitly and list templates with `campaigns.templates.list` (filter by `category`, `isPersonal`, `surface`, or `search`). List rows omit bodies; read one with `campaigns.templates.get`.
2. Templates are plain HTML plus an optional plain-text twin. A template whose `renderSource` is `cms_blocks`, or whose `source` is `legacy_email_template`, is read-only here — tell the user to edit it in the app.
3. Personalise only with the supported merge tokens: `{{contact.name}}`, `{{contact.firstName}}`, `{{contact.email}}`, `{{sender.name}}`, `{{sender.email}}`, `{{date.today}}`. Do not invent other tokens; campaign preflight flags unsupported ones.
4. `isPersonal: true` makes a template visible only to its author; shared templates are visible to the workspace. Default to shared unless the user asks otherwise.
5. Show the workspace, name, subject, and body summary, obtain approval, then create or update with `--confirm yes`.
6. Every update needs `expectedVersionId` — the `versionId` you last read. On `409 TEMPLATE_VERSION_CONFLICT` someone else saved first: re-read, reconcile with the user, and retry; never overwrite blindly.
7. Re-read after a write and report `isSendable`; if it is `false`, name the `unsendableReason` (for example a missing subject or empty body).
8. Deleting a template is destructive; confirm the exact template first. Campaigns that already copied its content keep that copy.

```bash
"$SYNATRA_CLI" request --operation campaigns.templates.list --env "$SYNATRA_WORKSPACE" --input '{"surface":"campaign"}' --json
"$SYNATRA_CLI" request --operation campaigns.templates.create --env "$SYNATRA_WORKSPACE" --input '{"name":"Spring offer","subject":"Hello {{contact.firstName}}","body":"<p>Hi {{contact.firstName}},</p>"}' --confirm yes --json
"$SYNATRA_CLI" request --operation campaigns.templates.update --env "$SYNATRA_WORKSPACE" --input '{"templateId":"TEMPLATE-ID","expectedVersionId":"VERSION-ID","subject":"New subject"}' --confirm yes --json
```

## Email campaigns (drafts)

1. `campaigns.list` / `campaigns.get` read email campaigns. `list` pages newest first: pass `nextCursor` back as `cursor` with the same filters while it is present, even after an empty page — only `nextCursor: null` means done. `get` returns `readiness.items` (sender, content, audience, plain text), a `preflight` estimate and a recipient preview — personal data, so summarise rather than dump it.
2. `campaigns.create` makes a draft. Always ask where it sends from and set `launchConfig.sendSource` explicitly: `marketing_provider` (needs `domainConnectionId` and a verified `fromAddress`) or `connected_mailbox` (`fromAddress` must be a connected mailbox). Email only.
3. Pass `templateId` to copy a template's content into the draft; later template edits do not reach the campaign unless you update with `refreshTemplateSnapshot: true`.
4. `campaigns.setAudience` picks `sourceType` `segment` (`segmentId`), `listview` (`listViewId`) or `workspace`. `consentPolicy` is required — ask the user; never assume `implicit`.
5. `campaigns.update` edits a draft; there is no status field. A launched or archived campaign answers `409 CAMPAIGN_LOCKED`.
6. Re-read with `campaigns.get` and report what `readiness` still lacks. Never describe a draft as sent or scheduled.

```bash
"$SYNATRA_CLI" request --operation campaigns.create --env "$SYNATRA_WORKSPACE" --input '{"name":"Spring offer","templateId":"TEMPLATE-ID","fromAddress":"news@example.com","launchConfig":{"sendSource":"marketing_provider","domainConnectionId":"DOMAIN-ID"}}' --confirm yes --json
"$SYNATRA_CLI" request --operation campaigns.setAudience --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","sourceType":"segment","segmentId":"SEGMENT-ID","consentPolicy":"explicit"}' --confirm yes --json
```

## Test, launch and cancel

1. `campaigns.sendTest` sends a `[Test]` copy to 1–10 workspace members by `recipientUserIds` (resolve names with synatra-directory; usually the user themself). External addresses are not accepted.
2. Before `campaigns.launch`, show the user the campaign name, sender, audience with its `preflight` counts, consent policy and timing, and get an explicit "launch" for exactly that. Launch `mode` is `immediate`, or `scheduled` with a future `scheduledAt` (epoch ms). Every native readiness and compliance check runs; relay a refusal's message (for example `CAMPAIGN_MARKETING_SETUP_INCOMPLETE`) rather than retrying.
3. Both actions require `expectedUpdatedAt`: the `updatedAt` from the `campaigns.get` the user reviewed. `409 CAMPAIGN_CHANGED` means the campaign changed since (a test send changes it too): re-read, show the user what changed, and retry with the new value.
4. `campaigns.cancel` stops and archives a draft, scheduled or running campaign; unsent messages stop, but one already handed to the provider may still arrive. Confirm first.

```bash
"$SYNATRA_CLI" request --operation campaigns.sendTest --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","recipientUserIds":["USER-ID"],"expectedUpdatedAt":1767170000000}' --confirm yes --json
"$SYNATRA_CLI" request --operation campaigns.launch --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","mode":"scheduled","scheduledAt":1767258000000,"expectedUpdatedAt":1767170000000}' --confirm yes --json
```

Assistant credentials get `403 APPROVAL_REQUIRED` for test sends, launches, cancels and other writes: show the user `error.details.approvalUrl`, wait until they approve, then retry the identical request. Test sends and launches are approved per exact request, so any change to the body needs a new approval. Never work around it.
