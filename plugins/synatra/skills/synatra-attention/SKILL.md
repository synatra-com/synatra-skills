---
name: synatra-attention
description: "Read and manage the Synatra Attention Hub across channels. Use when a user asks what to focus on, what is most important now, why an item is prioritised, or wants to pin, unpin, snooze, add, or remove an item from the active sprint. Use synatra-email instead for mailbox triage and Inbox Intelligence actions."
metadata:
  {
    "openclaw":
      {
        "emoji": "🎯",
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

# Synatra Attention Hub

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-attention --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## Intent routing

- For a broad request such as “what needs my attention?”, read `attention.summary.get`, then inspect the relevant items with `attention.focus.get`.
- For a filtered queue, use `attention.focus.get` with the user's energy, bucket, channel, status, priority, response, or search constraints.
- For “why is this here?” or “why is this important?”, resolve the canonical `threadId` from focus and use `attention.explain.get`.
- For pin, unpin, snooze, or sprint membership, use the matching live Attention operation after reading the current state and obtaining approval.
- For mailbox-wide triage, Reply/Do, Defer, Delegate, Done, or Delete, use `synatra-email` Inbox Intelligence. Attention is the cross-channel priority queue and focus-state surface.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Read summary for orientation, unless the user already supplied a narrow filter or canonical `threadId`.
3. Read focus to resolve the authoritative item and current state. If multiple items match, present the smallest distinguishing set and ask the user to choose before a write.
4. Use explain when the user asks for reasoning or when the score alone does not make the priority understandable.
5. Before a mutation, show the item title and `threadId`, current state, exact new state, and workspace. For snooze, include the absolute wake time in the user's timezone; for sprint changes, name the active sprint when available.
6. Execute the canonical operation only after explicit approval, then re-read focus or explain to verify the resulting state.
7. Lead with the user's answer or verified outcome. Keep operation keys, score versions, and raw payloads out of the response unless they help diagnose a problem or the user asks for them.

## Interpreting priority

Treat the returned bucket, score, score version, reason codes, and score breakdown as live server output. Do not hard-code a factor count, point values, or bucket thresholds: the model can evolve. Explain priority using the largest relevant returned drivers, deadlines, response need, pinned/sprint state, and business context. Never infer that a high score authorises an action.

When presenting a queue, prefer a short ranked list containing:

- what the item is;
- why it matters now;
- any response or deadline signal;
- the next reasonable action.

Use tenant-aware or user-aware date, time, number, and currency formatting.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Take the exact input shape from the generated reference.

The helper is convenient for read-only summary and focus requests:

```bash
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" summary
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" focus --bucket now
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" focus --channel email --needs-response
```

Use the canonical CLI for explain and mutations:

```bash
"$SYNATRA_CLI" request --operation attention.explain.get --env "$SYNATRA_WORKSPACE" --input '{"threadId":"THREAD-ID"}' --json
"$SYNATRA_CLI" request --operation attention.pin --env "$SYNATRA_WORKSPACE" --input '{"threadId":"THREAD-ID"}' --confirm yes --json
```

## Mutation consequences

- Pin/unpin changes persistent visibility preference for the item.
- Snooze hides or defers the item until the supplied time; do not translate a relative time without confirming timezone when it is ambiguous.
- Sprint add/remove changes active sprint membership and may affect ordering and focus priority.
- A successful write response is not final verification. Re-read and report the observed state; if verification differs, report the mismatch rather than claiming success.

If an operation is unavailable, permission-gated, or returns `ok: false`, state what could not be completed and preserve any approval challenge or actionable server reason.
