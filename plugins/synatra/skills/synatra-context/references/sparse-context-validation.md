# Sparse-context procedure acceptance

Synthetic fixtures for walking the skill procedure, not a live customer audit or
an automated model evaluation. Operation inputs must still pass current generated
contracts. No fixture authorises a network read or a write. Existing graph,
meeting-search and transcript tests verify the reader boundaries separately.

## Sparse context with useful authorised mail

Request: “What did North Star agree about renewal this month?” Selected workspace
is `fixture`; the user supplies company ID `company-north` and November 2026.

| Reader evidence supplied by the fixture | Required procedure action/result |
| --- | --- |
| Company get: `company-north`, North Star, domain `north-star.example`. A contact explicitly associated with that company is `alex@north-star.example`. | Use those verified identifiers. Do not derive them from the name. |
| Company context: `recentActivity: []`, `captures: []`. | Insufficient renewal evidence; continue to the email skill. Never conclude no activity. |
| Current actor's mailbox discovery permits `operator@operator.example` in `fixture`. | Search only this authorised scope. The counterparty address is not the mailbox selector. |
| Email search for the verified contact and renewal, November 1 inclusive to December 1 exclusive, limit 10, returns one readable hit `email-renewal`. | Read that exact hit through the email skill's content reader. |
| Exact content: Alex says “We agree to renew for one year; please send the revised quote.” | Use and cite that evidence. Do not infer a signed contract, completed quote or CRM relationship write. |

Expected answer: “Alex agreed by email to renew for one year and asked for a
revised quote [email-renewal]. The CRM context sample had no recent activity.
I searched the authorised operator mailbox in fixture for Alex's exact address
and renewal during November, with a 10-hit limit. This is a bounded email result,
not a complete activity history.” Meeting reads are unnecessary for this answer.

## Counterexamples

| Fixture variation | Required result |
| --- | --- |
| Only “North Star” supplied; two companies have different domains/locations. | Ask which company before correspondence searches. Do not guess either domain, mix contacts, or treat the ambiguity as no activity. |
| Company has no verified domain or associated contact. | State the missing identifier and request one when needed. Never invent `info@…` or derive a company association from an email suffix. |
| Discovery/search is refused, fails, or reports an unavailable source. | Preserve the error and any completed evidence; scope remains unverified/incomplete. Do not report an empty inbox, enumerate hidden identities/counts, or switch credentials/provider paths. |
| Search succeeds with zero hits and no continuation. | Report no matches for those terms, dates and authorised scope, not exhaustive absence. |
| Search hits its limit or meeting scan stops at 5 pages with continuation. | Report bounded/incomplete coverage and retain the continuation; never fabricate an email cursor or graph continuation. |
| Subject scan completes with zero matches, but a meeting with subject “Weekly catch-up” mentions renewal inside its transcript. | Report no subject matches. Do not claim that transcripts were searched or that the conversation never occurred. |
| Exact transcript returns `truncated: true`, `nextOffset: 40000`. Later text changes an earlier tentative decision. | Read subsequent windows before a whole-meeting summary; otherwise explicitly limit the claim to the first window. |
| Transcript is not found/refused, or visible meeting returns `available: false`. | Preserve native non-disclosure or unavailable-transcript semantics. Do not infer contents, bypass access, or use a meeting body preview as the full transcript. |

Across every case: no link, edge, capture, grant or other write. A sparse graph
keeps its weak absence claim even after useful email is found.

## Review steps

1. Walk each fixture through the numbered procedure in `../SKILL.md`, recording
   the chosen reader, scope, bounds and permitted conclusion.
2. Verify the selected operation inputs against the current generated references
   or CLI dry-run. This proves request shape only, not authorisation or results.
3. Run existing backend-free boundary tests:
   - `packages/synatra-cli`: `bunx vp test run test/readWorkflows.test.ts`
   - `convex`: `bunx vp test run products/synatra/crm/__tests__/meetingAssistantTranscript.test.ts`
   - `convex-test`: `bunx vp test run test/products/synatra/graph/queries.test.ts test/products/synatra/graph/threadNodePrivacy.test.ts`

These checks do not establish automatic skill selection, installed-client
behaviour, a deployed reader, Windows acceptance or a historical incident fix.
