# Synatra task state, authorization and completion

Before proposing a write, resolve the exact workspace/entity, current permission,
feature enablement and required state/version. Queue pages are candidate sets,
not exhaustive existence checks. Resolve an exact supplied item ID with the
selected domain's get/inspect operation. If no exact readiness operation exists,
report that limitation without claiming the item does not exist.

Authorization belongs to the concrete target, payload and consequence. An
explicit user request can already authorize it. Retain that authorization across
read retries, credential refreshes and continuation. Ask again only for a material
change (recipient, destination, content or consequence) or an enforced boundary;
name the boundary and why it applies. Access alone does not authorize sending.
<!-- mcp:omit -->
Use --confirm yes only when the concrete mutation is authorized.
<!-- /mcp:omit -->

Authorization does not spread to neighbouring records. A request to read,
prepare, draft or quote one record never authorizes creating or changing a
company, contact, deal, order, purchase order or invoice beside it. If the task
seems to need such a write, stop, show the exact record and payload, and wait
for the person to approve that write by itself. A missing or wrong neighbouring
record is a finding to report, not a gap to fill.

<!-- mcp:omit -->
The CLI enforces this for company and deal writes and for creating an order,
purchase order or invoice: `--confirm yes` is refused, and the confirmation
value must be the operation key (for example `--confirm deals.update`). Pass it
only for the write the person approved; never copy it from another command.
<!-- /mcp:omit -->

Keep a private task checkpoint with source/catalog version, resolved IDs,
authorized action, prepared payload location, completed steps, receipt IDs and
remaining work. Do not copy credentials or raw sensitive source material into it.
On resume refresh mutable eligibility/version state, then continue from the last
verified step. Preserve user-authorized payloads in a protected local file when
needed, and reference that file rather than duplicating the content in memory.

For uncertain writes reuse a stable idempotency identifier only where the live
operation contract supports it. A correlation/run ID alone is NOT idempotency.
If the response is lost, inspect the existing receipt or exact result before
resending; if reconciliation cannot establish the result, report uncertain state.

Completion states: prepared locally; accepted by server; pending; completed;
verified by a receipt or relevant readback. Report the strongest state the evidence
actually supports. Creating a draft quote never means it was sent or published.
A successful receipt can suffice; do not repeat expensive reads without reason.

Durable corrections should record source version/date, scope, evidence and what
older advice they replace. Runtime credentials, grants and contracts outrank old
memory. Promote repeated corrections into code or shared guidance.

<!-- mcp:omit -->
## Local write receipt

For a mutation whose response may be lost, add
`--receipt-file <private-directory>/<stable-task-action>.json` to the canonical
request. Prepare that stable path with the concrete authorized action and retain
it across retries. The directory must be owned by this user and private (0700).
The CLI writes a pending marker before sending, then accepted/rejected/uncertain
state. An existing receipt blocks another send. Inspect and reconcile the exact
result before retrying; a new receipt is for a distinct authorized action only.
This local guard does not make --run-id a server idempotency key.

Use `request --dry-run` to validate/serialize prepared input without credentials
or network. The preview explicitly reports executed=false and
authorizationVerified=false. It is not a receipt for a completed write.
<!-- /mcp:omit -->
