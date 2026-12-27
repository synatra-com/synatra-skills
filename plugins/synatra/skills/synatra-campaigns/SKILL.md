---
name: synatra-campaigns
description: "Author campaign email as editable CMS V2 email documents or HTML templates and run Synatra email campaigns: target drafts, test, launch or schedule, cancel. Use when a user wants an agent to prepare or send marketing email."
---

# Synatra Campaigns

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-campaigns --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## Choosing the content source

A campaign's content comes from exactly one of:

- **A CMS V2 email document (preferred for new designed email).** People can
  edit it in the app's visual designer, it uses the website's design, brand
  and components, and every preview, test and send uses the same render.
  Author it with the synatra-cms skill (Email documents), then attach it as
  below.
- **A plain-HTML template** (`templateId`), copied into the draft, or content
  set directly on the campaign. Use this for a bespoke HTML design the user
  asks for, or when no V2 website exists. Users can edit it only as HTML source.

A campaign cannot have both a template and a document (`400 VALIDATION_ERROR`
on `templateId`).

## CMS email documents

1. Attach with `campaigns.create` or `campaigns.update`:
   `{"emailDocumentId": "EMAIL-DOCUMENT-ID", "siteId": "SITE-ID", "launchConfig": {"sendSource": "marketing_provider", "domainConnectionId": "DOMAIN-ID"}}`.
   The marketing provider is required: it adds each recipient's unsubscribe
   link and headers. Do not send `subject`, `preheader`, `body` or
   `plainTextBody` with a document: they come from the document, and an
   update that sets them is refused (`400 VALIDATION_ERROR`). The credential
   needs cms:read as well as campaign write.
2. Read with `campaigns.get`. `subject` and `body` are the document's current
   render. `readiness.contentFingerprint` identifies what you reviewed;
   `readiness.renderError` (for example `CMS_EMAIL_AUTHORED_UNSUBSCRIBE`,
   `CMS_EMAIL_SEND_SOURCE_INVALID`) and `readiness.unresolvedAssetIds` block
   sending; `readiness.renderWarnings` are advisory. Fix content in the
   document, never on the campaign.
3. `campaigns.sendTest` and `campaigns.launch` need `expectedContentFingerprint`
   (the reviewed `readiness.contentFingerprint`) as well as `expectedUpdatedAt`.
   `409 CAMPAIGN_CONTENT_CHANGED` means the document or its components changed
   since: re-read, show the user, and retry with the new fingerprint. Launch
   freezes the render; later document edits do not reach that send.
4. Detach with `campaigns.update` `{"emailDocumentId": null, "siteId": null}`
   before a launch; the campaign's own stored content (often empty) applies again.

## Email templates

1. Select the workspace explicitly and list templates with `campaigns.templates.list` (filter by `category`, `isPersonal`, `surface`, or `search`). List rows omit bodies; read one with `campaigns.templates.get`.
2. Templates are plain HTML plus an optional plain-text twin. A template whose `renderSource` is `cms_blocks`, or whose `source` is `legacy_email_template`, is read-only here. The block email designer is retired, so tell the user to rebuild a `cms_blocks` template as HTML or as a V2 email document (see the synatra-cms skill); edit a legacy template in the app.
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

1. `campaigns.list` / `campaigns.get` read email campaigns. `list` pages newest first: pass `nextCursor` back as `cursor` with the same filters while it is present, even after an empty page — only `nextCursor: null` means done. `get` returns `readiness.items` (sender, content, audience, plain text), an `audiencePreview` report (when supported), legacy `preflight` fields and a recipient sample — personal data, so summarise rather than dump it.
2. `campaigns.create` makes a draft. Set `launchConfig.sendSource` explicitly: `marketing_provider` or `connected_mailbox`. Save the requested content even if the sender or DNS verification is unfinished. Domain/identity IDs must belong to this workspace. A verified sending domain and matching From address, or an active connected mailbox, are required at test/launch time.
3. Pass `templateId` to copy a template's content into the draft; later template edits do not reach the campaign unless you update with `refreshTemplateSnapshot: true`.
4. `campaigns.setAudience` picks `sourceType` `segment` (`segmentId`), `listview` (`listViewId`) or `workspace`. `consentPolicy` is required — ask the user; never assume `implicit`.
5. `campaigns.update` edits a draft; there is no status field. A launched or archived campaign answers `409 CAMPAIGN_LOCKED`.
6. Re-read with `campaigns.get` and report what `readiness` still lacks. When the sender is blocked, `senderSetup` supplies safe sender/domain choices and exact workspace settings paths; resolve them against the app URL for this environment. Offer verified choices without silently substituting one. `repairPermission` identifies the administrator permission needed to fix setup. `effectiveSender` is the campaign's actual From/name/Reply-to; workspace defaults are separate compliance settings. Never describe a draft as sent or scheduled.

```bash
"$SYNATRA_CLI" request --operation campaigns.create --env "$SYNATRA_WORKSPACE" --input '{"name":"Spring offer","templateId":"TEMPLATE-ID","fromAddress":"news@example.com","launchConfig":{"sendSource":"marketing_provider","domainConnectionId":"DOMAIN-ID"}}' --confirm yes --json
"$SYNATRA_CLI" request --operation campaigns.setAudience --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","sourceType":"segment","segmentId":"SEGMENT-ID","consentPolicy":"explicit"}' --confirm yes --json
```

## Marketing senders and incoming mail

A marketing sender is one From address on a verified sending domain. It can also
forward the mail that people send to that address.

1. Read the senders with `campaigns.senders.list`. `forwardToAddress` is the
   mailbox that receives incoming mail; `null` means that nothing is forwarded.
2. Add one with `campaigns.senders.create`. The domain follows from
   `fromAddress`. `SENDER_DOMAIN_NOT_VERIFIED` means that the workspace has no
   verified sending domain for that address.
3. Change one with `campaigns.senders.update`. Omitted fields stay as they are.
   Set `forwardToAddress` to a mailbox to forward, or to `null` to stop.
4. There is no catch-all. Each address that must receive mail needs its own
   sender. The destination must be a normal mailbox, not another sender
   (`SENDER_FORWARD_INVALID`).
5. Setting a workspace default also changes the sender name and address in the
   workspace's Marketing & Privacy settings.

Forwarding sends incoming mail outside the workspace. Before a write, show the
person the exact sender address and destination mailbox, and get approval.
Writes need permission to change workspace settings.

```bash
"$SYNATRA_CLI" request --operation campaigns.senders.list --env "$SYNATRA_WORKSPACE" --json
"$SYNATRA_CLI" request --operation campaigns.senders.create --env "$SYNATRA_WORKSPACE" --input '{"fromAddress":"marketing@email.example.com","fromName":"Example","forwardToAddress":"hello@example.com"}' --confirm yes --json
"$SYNATRA_CLI" request --operation campaigns.senders.update --env "$SYNATRA_WORKSPACE" --input '{"senderIdentityId":"SENDER-ID","forwardToAddress":null}' --confirm yes --json
```

## Check the audience before sending

Check capability discovery for `campaigns.refreshAudiencePreview` and `campaigns.listAudiencePreviewRecipients` first. Older deployments may lack them; report preview refresh as unavailable rather than inventing a consent field or treating legacy estimates as a complete check.

1. Read `campaigns.get`, review its audience and explicit consent policy, then call `campaigns.refreshAudiencePreview` with `campaignId` and that read's `expectedUpdatedAt`. This prepares evidence; it sends nothing. It supports email segment, listview and workspace sources. Fixed cohorts report `not_applicable` and are checked at send; refresh returns `CAMPAIGN_PREVIEW_UNSUPPORTED`.
2. Read `campaigns.get` for `audiencePreview`. While `running`, counts are partial. Only `status: completed`, `coverage: complete` and `matchesConfiguration: true` provide a complete measured result. Failed, superseded, unavailable or unknown reports cannot support an all-clear. Refresh when inputs change; a completed refresh always re-evaluates, even with unchanged membership.
3. Explain `processedCount`, `eligibleCount`, `excludedCount` and `reasonCounts`, with the `startedAt`–`completedAt` interval. Counts represent distinct contacts and one primary exclusion per contact. Duplicate destinations count as exclusions. An implicit policy can admit contacts without a recorded consent grant: eligible does not mean positively consented, and unset preferences are not consent. Eligibility is checked again when sending; matching configuration does not prove contacts have not changed since the preview.
4. To inspect exclusions, call `campaigns.listAudiencePreviewRecipients` with the report's `previewId`, optional `eligibility: excluded` / `reason`, and `limit` (up to 100). Continue with `nextCursor` and identical filters/page size, even after an empty page. A recipient page is not the whole evaluation. Superseded previews reject pagination; refresh and restart. Summarise personal data instead of dumping addresses.
5. Re-read the campaign after preview work and before launch review: refresh start and completion update `updatedAt`. Reusing the revision read before refreshing returns `CAMPAIGN_CHANGED`. Preview preparation never substitutes for the normal exact launch approval.

```bash
"$SYNATRA_CLI" request --operation campaigns.refreshAudiencePreview --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","expectedUpdatedAt":1767170000000}' --confirm yes --json
"$SYNATRA_CLI" request --operation campaigns.get --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID"}' --json
"$SYNATRA_CLI" request --operation campaigns.listAudiencePreviewRecipients --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","previewId":"PREVIEW-ID","eligibility":"excluded","limit":50}' --json
```

## Test, launch and cancel

1. `campaigns.sendTest` sends a `[Test]` copy to 1–10 workspace members by `recipientUserIds` (resolve names with synatra-directory; usually the user themself). Inspect setup and effective sender before delivery. For an external inbox use the separate `externalTest` input described below; never put an email address in `recipientUserIds`.
2. Before `campaigns.launch`, show the user the campaign name, sender, audience with its measured `audiencePreview` counts when available, consent policy and timing, and get an explicit "launch" for exactly that. Launch `mode` is `immediate`, or `scheduled` with a future `scheduledAt` (epoch ms). Every native readiness and compliance check runs; relay a refusal's message (for example `CAMPAIGN_MARKETING_SETUP_INCOMPLETE`) rather than retrying.
3. Both actions require `expectedUpdatedAt`: the `updatedAt` from the `campaigns.get` the user reviewed. `409 CAMPAIGN_CHANGED` means the campaign changed since (a test send changes it too): re-read, show the user what changed, and retry with the new value.
4. `campaigns.cancel` stops and archives a draft, scheduled or running campaign; unsent messages stop, but one already handed to the provider may still arrive. Confirm first.

```bash
"$SYNATRA_CLI" request --operation campaigns.sendTest --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","recipientUserIds":["USER-ID"],"expectedUpdatedAt":1767170000000}' --confirm yes --json
"$SYNATRA_CLI" request --operation campaigns.launch --env "$SYNATRA_WORKSPACE" --input '{"campaignId":"CAMPAIGN-ID","mode":"scheduled","scheduledAt":1767258000000,"expectedUpdatedAt":1767170000000}' --confirm yes --json
```

Assistant credentials get `403 APPROVAL_REQUIRED` for test sends, launches, cancels and other writes: show the user `error.details.approvalUrl`, wait until they approve, then retry the identical request. Test sends and launches are approved per exact request, so any change to the body needs a new approval. Never work around it.

## External inbox tests

Check the available contract supports `externalTest` before using this additive path; older deployed servers and clients may need updating. The code comes from the platform notification sender, separately from the campaign sender. Requesting ownership proof does not change the saved draft, configured test recipients or last real-test evidence. The app exposes the same two stages under Launch → Test mode → External inbox.

1. Agree the exact inbox and campaign revision. Call `campaigns.sendTest` with `externalTest: {"email":"reviewer@example.com"}` and the reviewed `expectedUpdatedAt` (plus content fingerprint for a CMS source). Obtain the normal exact-request approval. This queues a static ownership-code message, not campaign content. `status: verification_required` and `verificationExpiresAt` describe the next step; `queuedCount: 0` means no campaign test was queued.
2. Ask the recipient for the code they received. Re-read the campaign, review any edits, and request a fresh approval for `externalTest: {"email":"reviewer@example.com","verificationCode":"CODE-FROM-INBOX"}` with the current revision. Each code expires after ten minutes, belongs to this actor/workspace/campaign/address and works once. A code does not grant sending permission or replace approval.
3. External tests use synthetic contact values and a nonfunctional preference-preview URL. They never sample the customer audience. The actual campaign sender and compliance layout are retained. Verify the real unsubscribe flow separately with an authorised staging test contact.
4. Within each workspace, verification is limited to three messages per address/hour, ten per actor/hour and fifty total/hour. Tests are limited to five per address/hour and ten per actor/hour in that workspace. Respect `429` and its retry time; do not change identities or addresses to evade it.

## Finish the review journey

After an approved test, re-read and report `lastTest`. `queued` means queued; `action_completed` means the scheduled action returned. Neither confirms provider delivery or inbox receipt. `failed` and `unknown` require investigation; never relabel them as delivered. Test evidence is retained for seven days and may become unknown when scheduler history expires.

Before requesting launch approval, complete this checklist:

- Ask the recipient whether the test arrived; record their feedback in the conversation and distinguish it from system evidence.
- Confirm actual From/name/Reply-to, subject, concrete maintenance dates and timezone with the recipient.
- Check rendered footer, company/address and preference link. External preview links cannot prove real unsubscribe behaviour.
- Report audience total, eligible/excluded counts, consent basis and suppression reasons from the completed matching `audiencePreview` when available; otherwise explain that a measured preview is unavailable. State when it was evaluated, whether it is partial, and that eligibility is rechecked at dispatch. Segment membership alone is not send eligibility.
- Name every unconfirmed item explicitly. A queued test is not a completed end-to-end test.

## Recurring maintenance drafts

Use the native workflow action `campaign.prepare_maintenance_draft` with a weekly Monday schedule in the requested timezone. It prepares one dated draft for each month's maintenance window and queues a notification for the nominated reviewer. It never launches the customer campaign. Configure the template, audience, explicit consent basis, sender and reviewer in the app's Automation → Pipelines designer, or build the workflow through the `synatra-automation` skill (`automation.workflows.create`, then validate and simulate; it is created off and only turned on at the person's explicit request). Follow the packaged [configuration guide](references/maintenance-drafts.md). Confirm the preparation hour when configuring a real workflow: “Monday” alone does not specify an hour. Do not replace this with a generic reminder or a scheduled customer send.

## Windows credential recovery

If Windows reports `TOKEN_CACHE_PROTECTION_FAILED`, run the resolved CLI's `doctor --env "$SYNATRA_WORKSPACE" --json` and follow its path-specific recovery hint. The Access-only ACL repair ships in plugin 0.3.44 and later; older clients need the existing plugin update route. Do not delete an unowned cache, broaden its permissions, run elevated, or print credentials. An already-connected authorised MCP transport can avoid a local CLI failure, but cannot bypass approval or a backend limitation.
