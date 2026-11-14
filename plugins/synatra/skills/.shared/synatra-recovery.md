# Synatra error recovery

Use canonical `request --env <alias> --operation <key> --input '<flat-json>' --json`.
Read the CLI envelope's `ok` before consuming `data`; preserve `error` on failure.
Never report an error or incomplete page as an empty collection.

| Evidence | Next action |
|---|---|
| Parser error | Use the supplied corrected command; preserve exact targets. |
| VALIDATION_ERROR | Correct the named `details.issues` once. If unclear and compact MCP is connected, use `synatra_search` for the selected operation's live input schema. CLI `capabilities explain` is bundled local help, not a live fetch; report that limit without MCP. Keep wire inputs separate from server-decoded constraints. A 400 alone does not prove an outage. |
| Missing credential / source unreadable | Run doctor once. Inspect only the named source's presence, ownership and permissions; never hunt or print keys. |
| Binding mismatch | Preserve the target host and environment slot. Verify configuration before changing it; do not log in to a new workspace slot. |
| Expired workspace token | Let the CLI refresh through its existing token manager; a failed refresh is a blocker with its exact error. |
| Forbidden / missing grant | Re-discover authorized grants once. Do not substitute another tenant or impersonate another identity. |
| Explicit URL disagrees with default alias | Use request --target-url with the URL; its workspace must match a current grant. Conflicting explicit IDs are errors. |
| Missing capability / disabled feature | Report the precise unavailable operation or item precondition. Do not promise it or request approval. |
| 429 / transient read failure | Respect Retry-After where available; at most two retries with backoff. |
| Write timeout / lost response | Reconcile an existing receipt or exact readback first. Never blindly resend a mutation. |

A repeated operation + identical input + identical error without new evidence
ends that recovery branch. Report one actionable blocker and retain the task
checkpoint. This is not a task-wide call limit: pagination and justified input
corrections can continue. Do not cycle aliases, guess endpoint shapes or repeat
approval questions as recovery.

Read contracts for the selected operation only. A catalog fingerprint mismatch
is a nonblocking update signal, not proof of a broken API. Preserve request IDs
for diagnostics without copying raw mail, transcripts, tokens or credentials.
