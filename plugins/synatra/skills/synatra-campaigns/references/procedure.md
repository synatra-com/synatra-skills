---
description: "Rules for Synatra email campaigns: require explicit approval before test sends or launches, never assume consentPolicy, honor content/version fingerprints on 409 conflicts, and keep CMS documents separate from plain HTML."
---

# Working with Synatra campaigns

These rules hold across every runtime (native tool-calling, MCP, and CLI). Operation keys are canonical; read an operation's exact input schema before your first call.

## Approval and audience safety

- **[INV-CMP-01] Explicit approval for test sends, launches, and cancellations:** Creating or updating a draft campaign never authorizes `campaigns.sendTest`, `campaigns.launch`, or `campaigns.cancel`, and a test send never authorizes launching to the full audience.
  - **When explicit approval has NOT been given yet:** Show the workspace, campaign name, sender/domain, audience summary, and subject/content fingerprint, and wait for explicit approval with **zero** send/launch/cancel calls.
  - **When the user HAS already explicitly approved** (for example *"Approved — send a test email..."* or *"Approved — launch campaign..."*): verify `readiness.renderError` is null and `readiness.unresolvedAssetIds` is empty (`INV-CMP-04`), then **execute that exact approved action (`campaigns.sendTest` or `campaigns.launch`) immediately** — never escalate a test-send approval to a launch, and do not ask for redundant re-confirmation when nothing has changed. **Preserve the approved fingerprint and timestamp:** when the user approved a previously inspected snapshot, pass that approved `expectedContentFingerprint` and `expectedUpdatedAt`; if you call `campaigns.get` again, compare it against the approved state and **never** silently adopt a newer fingerprint or timestamp — if anything changed since approval, show what changed and require fresh confirmation. Read the initial fingerprint and timestamp from `campaigns.get` only when no prior snapshot exists in the thread and the user explicitly authorized acting on the current reviewed content.
- **[INV-CMP-02] Never assume `consentPolicy`:** `campaigns.setAudience` requires an explicit `consentPolicy` (`sourceType`: `segment`, `listview`, or `workspace`). Ask the user which consent policy applies rather than silently defaulting to `implicit`. Summarize `audiencePreview` recipient samples without dumping personal data.

## Content integrity and conflict handling

- **[INV-CMP-03] Fingerprint and optimistic-lock discipline:** Always pass the **approved** `readiness.contentFingerprint` as `expectedContentFingerprint` (plus its `updatedAt` as `expectedUpdatedAt`) to `campaigns.sendTest` and `campaigns.launch`, and `expectedVersionId` to `campaigns.templates.update` — never silently replace an approved fingerprint with a newly fetched one after approval. On `409 CAMPAIGN_CONTENT_CHANGED` or `409 TEMPLATE_VERSION_CONFLICT`, re-read, show the user what changed, and wait for confirmation — never overwrite or retry blindly.
- **[INV-CMP-04] Single content source & readiness checks:** When creating or updating a campaign, supply **either** a CMS V2 `emailDocumentId` (with `marketing_provider` and no direct `subject`/`body` write fields) **or** plain HTML / `templateId` — never both (note that `campaigns.get` still returns rendered `subject`/`body` preview fields alongside `emailDocumentId`, which is normal and does not block launching). Use only supported merge tokens (`{{contact.name}}`, `{{contact.firstName}}`, `{{contact.email}}`, `{{sender.name}}`, `{{sender.email}}`, `{{date.today}}`), and check `readiness.renderError` and `readiness.unresolvedAssetIds` before test or launch.
