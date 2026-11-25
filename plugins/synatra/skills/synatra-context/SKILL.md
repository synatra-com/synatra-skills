---
name: synatra-context
description: "Use Synatra graph-backed context before raw records. Use when a user asks for operational context around a person, thread, deal, or project, or wants to understand how two entities are related. Supports --env <workspace> to target a configured workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "🕸️",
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

# Context Graph

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-context --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use this skill first when the user needs operational understanding rather than raw records.

## Canonical Order

1. Use graph/context endpoints for person, thread, deal, project, and relationship context.
2. Use digest and attention endpoints for priorities and "what matters now".
3. Use domain skills such as Contacts, Tasks, Email, Projects, or Attachments for exact records or writes.

## Sparse company context

Use this read-only fallback when the bounded context cannot answer the user's
question. Sparse means insufficient evidence for that question, not a numeric
threshold or proof of no activity. Do not scan mail or meetings when the context
already answers it.

1. **Verify the target.** Follow `synatra-companies` to resolve the strongest
   supplied ID/domain, then read the canonical company record. If only a name is
   supplied and several companies match, ask for the distinguishing domain or
   location before company-specific searches. Never guess a domain from a name.
   Resolve any relevant people through `synatra-contacts`, using an explicit CRM
   company association or an exact supplied contact/email. A similar name,
   employer text or shared email suffix does not establish that association.
   If identity remains uncertain, report that limit and keep candidates separate.
2. **Read context once.** Select the existing company context operation from the
   generated reference. `context.company.get` is an entity/context response,
   not a graph neighbourhood; do not invent `graph.company.get` or a graph
   continuation. Its recent activity/captures are a bounded sample. A graph
   neighbourhood, when used, has unknown or truncated completeness, never proof
   of absence, even when empty or when no coverage field is returned.
3. **Choose only the domain needed for the question.** Load the owning skill
   and current operation contract before constructing input. For correspondence,
   use `synatra-email` discovery/search and exact content readers with the
   verified domain or relevant exact contact address as search evidence. Keep
   the requested workspace/mailbox scope; accessible-workspace fanout is only
   appropriate when the user's request calls for it and the operation supports
   it. A contact's mailbox address is a counterparty search term, not authority
   to select that mailbox. Read a relevant hit before asserting what was agreed;
   check the actual participants and content rather than treating a text match
   as a confirmed company relationship.
4. **For meeting questions, use `synatra-meetings`.** Prefer an exact supplied
   meeting ID, otherwise supported company/contact filters. The existing CLI
   meeting-search workflow can scan bounded pages for subject/date/outcome
   matches. Subject search is not transcript search; an unlinked meeting can be
   missed by a CRM filter. Read every transcript window before summarising a
   whole meeting; otherwise describe only the windows read. Missing or
   inaccessible transcripts remain unavailable evidence.
5. **Set and retain bounds.** Use the requested time range; otherwise state a
   task-appropriate range or that no date filter was applied. Start with at most
   2 email searches of at most 10 hits each and at most 5 meeting pages. Use
   only the verified domain or up to 2 relevant exact contacts; do not enumerate
   all staff. Stop when there is enough evidence. Follow
   only the reader's supported continuation within the stated budget, preserving
   workspace, filters and any failure checkpoint. At a cap or failure, report
   incomplete coverage instead of widening terms, workspaces or visibility.
6. **Answer with evidence and scope.** Separate the sparse CRM/context result
   from what the domain readers found. Cite readable source records and record
   the searched workspace/mailbox scope, terms, date range, hit/page/window
   bounds, continuation and failures. Distinguish a successful empty search
   within those bounds from an incomplete or failed read. Say “no matches in
   this search”, never “no activity” or “no relationship”. A fully paged subject
   scan still says nothing about unsearched transcript contents.

Every read uses the current person's existing grants and native privacy policy.
Unavailable/hidden records are not evidence of their existence: do not enumerate
hidden mailboxes, identities, relationships or counts, change credentials, try
another identity, or bypass a refusal with a provider/raw endpoint. Keep the
native reader's not-found/denial semantics. Fallback never creates company/contact
links, graph edges, grants or captures; a later write needs its own instruction.

See [synthetic acceptance cases](references/sparse-context-validation.md) for a
bounded worked example and privacy/coverage counterexamples.

## Helper Script

Run from the repository root:

```bash
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" person <contactId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" thread <threadId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" deal <dealId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" project <projectId>
skills/synatra-context/scripts/synatra-context.sh --env "$SYNATRA_WORKSPACE" bridge --from-type contact --from-id <id> --to-type project --to-id <id>
```

## Notes

- The `intention` graph route is intentionally not exposed until the backend route exists.
- If a graph result points to a raw entity that must be inspected or changed, switch to the relevant domain skill.

## Workspace glossary

Search `glossary.terms.search` before proposing a term; aliases identify the same term. A search returns one page, best match first. While `hasMore` is true, repeat it with `cursor` set to `nextCursor` and the same query, filters and `limit`; check every page before you conclude a term is missing. Use `glossary.terms.list` with status/kind filters and follow its cursor in the same way. Read details with `glossary.terms.get`. Propose candidates with a definition and up to 20 aliases; optionally name a readable company, contact or project. Updates replace editable fields. A personal-owner edit preserves approval and re-stamps the approver; a non-human edit returns an approved term to candidate and withdraws its graph edge and meeting vocabulary until reapproved. Unreadable or deleted CRM links return null in reads, including links outside the credential’s effective permissions. Product record links are deferred until the graph supports product nodes. A person using their own personal connection approves or retires terms; assistants cannot do either. Retire with a reason and, when applicable, an approved replacement. Retired names become available again. Approved vocabulary feeds meetings. Notebook reviews remain read-only.
