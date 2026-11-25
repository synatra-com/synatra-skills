---
name: synatra-feedback
description: "Get support for Synatra or Aria bugs, errors, problems, failures or broken features. Log bug reports with private diagnostic logs, traces, screenshots and files in the support team's User Feedback project."
---

# Synatra Bug, Error and Problem Reports

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-feedback --json` before treating operation support, required permissions, ownership, or transport maturity as factual. With MCP connected, follow the preflight's MCP branch instead: verify the tool and its advertised schema through tool discovery or compact search; no CLI resolution is required. Do not maintain a separate endpoint or permission inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Report a bug

1. Use the user's chosen origin workspace; resolve it through workspace discovery. This identifies where the problem happened, not the support destination.
2. Draft a short title and a description with observed behaviour, expected behaviour and known reproduction steps. Keep the user's text accurate; do not invent diagnostics. Exclude unrelated mail, private records and secrets.
3. Select only diagnostic files relevant to this bug, error or problem: logs, traces, screenshots, JSON/HAR exports or other evidence. Inspect them and remove secrets, tokens, unrelated personal/customer information and private conversation content before preparing the request. Never gather or upload files automatically. Show the complete title and description plus each selected file's name, type, size, SHA-256 hash and what it contains. Explain that these exact files, reporter name, email, user ID and origin workspace go to the fixed support destination as private task attachments.
4. After the user asks to submit that exact report, generate a unique `requestId` for this report. Call `feedback.submit` through the canonical CLI, or `feedback_submit` when MCP is connected. Personal MCP connections take `workspaceId` from discovery plus the same `title`, `description` and `requestId` fields; a workspace-bound connection uses its advertised schema. For compact MCP, call `synatra_search` with `{"query":"report a bug to support"}`, then `synatra_write` with `{"workspaceId":"<discovered-id>","tool":"feedback_submit","arguments":{"title":"<reviewed-title>","description":"<reviewed-description>","requestId":"<stable-report-id>"}}`.
5. Every report pauses for approval, including personal credentials. Show the returned approval URL, wait for the reporter to approve in Synatra, then retry the identical call, including exact file bytes. The approval lists names, sizes and hashes and binds the complete payload; it does not preview file contents, so the prior content review matters. An MCP `input_required` response uses the same approval round trip as the shared preflight. CLI failures preserve the approval URL under the response's error details. If the review expires, an identical retry obtains a fresh review link; show that link and wait again. Do not bypass an approval or repeat a denied report.
6. Confirm the report exists only after the API returns `issueId`. Inspect every returned `attachments` outcome: `attached` means upload and confirmation finished; `failed` means the task exists but that file did not finish. Read its error: retry the identical authorised request only when instructed to retry. If a session is no longer available and the response says to contact support, stop retrying, retain the issue reference and explain which file needs support help. Completed files are skipped. Give the issue reference and file outcomes to the user. Do not promise a response time or claim that the issue is fixed.

Use the generic `request --operation feedback.submit --input <flat-json>` command for text-only reports. For files use `--input-file <private-json-file>` to avoid shell argument limits and exposing file contents in process arguments; add `--confirm yes` only after the exact report is authorised. Consult the generated operation reference for the current contract. Callers cannot set the reporter or support destination, and this tool grants no support-workspace access.

## Prepare diagnostic files

The local helper creates a private immutable request snapshot and prints a review containing the complete text and file manifest. It makes no network requests. Use at most three files, 512 KiB combined; select a relevant time window, crop a screenshot or compress a larger diagnostic bundle before review. Do not silently truncate or alter reviewed evidence. If Python is unavailable, prepare the equivalent JSON with available local file tools, preserving the same limits and exact bytes.

```bash
python3 <skill-dir>/scripts/prepare-report.py --title "Search error" \
  --description-file /private/bug-description.txt --output /private/report.json \
  --file /private/error.log --file /private/trace.json --file /private/screenshot.png
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --operation feedback.submit \
  --input-file /private/report.json --confirm yes --json
```

For MCP, send the same flat JSON: `title`, `description`, stable `requestId`, and optional `attachments: [{"fileName":"error.log","contentType":"text/plain","dataBase64":"<standard padded base64 of reviewed file bytes>"}]`. Compact MCP places it unchanged inside `synatra_write.arguments`. The helper only needs a local shell, not the CLI: on MCP with a shell, run it and pass the content of the prepared JSON file as the tool arguments. A hosted chat client with no shell or file access cannot read or encode files; submit a text-only report and tell the user that no files were attached. Keep the private prepared JSON for approval/recovery retries; never paste base64 into chat or notebook checkpoints. Do not rerun preparation against changing live logs after approval.

## Retries and limits

Keep `requestId`, title, description, file order, names, types and bytes unchanged across approval and network retries. A different report needs a new ID and its own review. Reusing an ID with different text or files is a conflict; never silently change the ID to bypass it. A successful retry creates no duplicate task or attachment. If the outcome is unknown, retry the same request rather than reporting success or starting a new submission.

An expired pending session can normally be renewed by identical replay. If canonical orphan cleanup has already removed it, the server returns a terminal support instruction: retain the report and file details and stop retrying. Do not create another report or change its ID to escape that state without a new explicit user decision and approval.

For this operation, identical replay is the server-supported reconciliation mechanism: it returns the existing issue or creates it once and resumes unfinished private attachments. This is the feedback-specific exception to the shared readback-first recovery rule, since the caller has no support-task read access. Record the private prepared file path and report/file hashes in the task checkpoint; keep bytes in that private file. Do not add `--receipt-file` to `feedback.submit`: that optional local single-send guard blocks the required approval/reconciliation retry. If a receipt already exists, inspect and retain it, then reconcile with the identical authorised request without that flag; never delete the receipt, change the report or generate a replacement ID to escape uncertainty.

For rate limiting, wait for the returned retry interval before retrying. A missing feedback configuration is an unavailable service, not a successful submission. A successful submission returns only an issue reference and grants no access to the support workspace; use normal task skills only for tracking tasks the user can already access in their own workspace.
