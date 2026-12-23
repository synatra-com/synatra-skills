# Standard Operating Procedures (SOPs)

An SOP is a governed Notebook page (`contentType: "sop"`, `writePolicy: "moderated"`). You describe it as structured fields. The server compiles the fields into the page body. Nothing you send reaches the live document: it lands in your private draft or in a pending proposal, and a human approver publishes it in Notebook. You can never approve.

<!-- mcp:omit -->
Get exact input and output shapes from `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-notebook --json` and [operations.generated.md](operations.generated.md). This file holds the workflow rules.
<!-- /mcp:omit -->
<!-- mcp:only
Take exact inputs from the live tool schema. This file holds the workflow rules.
-->

## Choose the operation

| Goal | Operation (MCP tool) |
| --- | --- |
| Read an SOP, your draft and the pending proposals | `notebook.sop.get` (`notebook_sop_get`) |
| Create a new SOP | `notebook.sop.create` (`notebook_sop_create`) |
| Make an existing ordinary page an SOP | `notebook.sop.convert` (`notebook_sop_convert`) |
| Save or replace your private draft | `notebook.sop.draft.save` (`notebook_sop_draft_save`) |
| Delete your private draft | `notebook.sop.draft.discard` (`notebook_sop_draft_discard`) |
| Send a change to the approver | `notebook.sop.proposal.submit` (`notebook_sop_proposal_submit`) |
| Take back your own pending proposal | `notebook.sop.proposal.withdraw` (`notebook_sop_proposal_withdraw`) |

Rules:

- Create with `notebook.sop.create` only. Plain `notebook.create` refuses `contentType: "sop"` when markdown is supplied.
- `notebook.sop.get` returns `null` (HTTP 404) when the page is missing, hidden from you, or not an SOP. Convert an ordinary page first.
- The markdown operations (`notebook.markdown.put`, `.append`, `.replace_section`, `.replace_paragraph`) return 403 FORBIDDEN on an SOP. Do not retry them. Use the SOP operations above.
- `notebook.markdown.get` still exports an approved SOP as clean markdown (`## Purpose`, `- [ ] step`). Use it to show the page, not to edit it.

## Structured fields

`create`, `draft.save` and `proposal.submit` take the same body fields. Send every body field (`purpose`, `inputs`, `process`, `checklistSteps`, `risks`, `qualityBar`) you want to keep: both `draft.save` and inline `proposal.submit` replace the whole body. On inline `proposal.submit`, omitted governed channels (`applicability`, `dependencies`, `evidence`) keep their live published values; on `draft.save`, the draft row is replaced as a whole (including omitted channels).

| Field | Becomes |
| --- | --- |
| `purpose` (string) | a `sopSection` of kind `purpose`, one paragraph per line |
| `inputs[]` (strings) | a `sopSection` of kind `inputs`, one paragraph per item |
| `process[]` (strings) | plain paragraphs between the sections, one per line |
| `checklistSteps[]` (`text`, optional `stepId`, optional `checked`) | a `taskList` of `taskItem` blocks |
| `risks[]` (strings) | a `sopSection` of kind `risks`, one paragraph per item |
| `qualityBar` (string) | a `sopSection` of kind `qualityBar`, one paragraph per line |
| `applicability.teamIds` | governed applicability: the teams the SOP applies to. Team ids must exist in the workspace |
| `dependencies[]` (`contentId`, optional `stepId`) | governed references to other SOP pages |
| `evidence[]` | governed references to source ids |

Reading order of the compiled body: Purpose, Inputs, process paragraphs, checklist, Risks, Quality bar. A section exists only when it has content.

Checklist steps:

- Leave `stepId` out for a new step. The server mints it when the proposal is submitted.
- To keep a step's identity across edits, read it with `notebook.sop.get` and send its `stepId` back. Dependencies can name a step by its `stepId`, so do not drop the ids of steps that other SOPs reference.
- A `stepId` must be unique in the SOP and 1 to 200 characters.

Limits: the server refuses over-long fields, too many items and blank steps with `INVALID_ARGUMENT`. `draft.save` requires at least one SOP field. `submit_for_review` and `proposal.submit` (both inline and `fromDraft`) refuse an empty body.

## What survives submission (canonical form)

Submission keeps only a small, reviewable subset of the body. Everything else is flattened to plain text:

- Kept: `sopSection` blocks, plain paragraphs, and checklist steps (`taskList` / `taskItem`).
- Flattened to plain text: markdown tables, subheadings, bullet lists outside a section, and bold, italic and link marks.
- The plain text of the whole body is capped at 20,000 characters.

Write each paragraph as plain prose. Do not rely on tables, nested headings or formatting to carry meaning.

## Create

`notebook.sop.create` makes an empty moderated page, then stores your content one of two ways:

- `mode: "draft"` (default): your content is saved as your private draft. Nobody else sees it. Read it back with `notebook.sop.get` (`myDraft`).
- `mode: "submit_for_review"`: your content is submitted as Proposal #1 and appears in the approver's queue.

In both modes the live body stays empty until an approver approves. Page metadata (`title`, `description`, `tags`) is written immediately as searchable page metadata, matching `notebook.create`. When `mode: "draft"` is called with no SOP body/channel fields, only the empty moderated SOP shell is created (`draftId: null`).

`parentContentItemId`, `entityType` / `entityId`, `visibility` and tags work as in `notebook.create`.

Pass a `requestId` so a retry is safe. Repeating the same `requestId` with the same input returns the first result with `created: false`. The same `requestId` with different input fails with CONFLICT. Choose a stable id for one logical SOP and reuse it only to retry it.

## Convert an existing page

`notebook.sop.convert` pins the page's current body as a version, makes the page moderated, and (unless `seedDraft` is `false`) saves a private draft where the headings Purpose, Inputs, Risks and Quality bar become SOP sections. Missing sections are added empty. The page keeps its id, parent and privacy. Already-SOP pages are refused. Edit the draft with `draft.save`, then submit it.

## Draft, submit and withdraw

1. `notebook.sop.get`. Note `currentVersionId`, `lifecycle` and `myDraft`.
2. `notebook.sop.draft.save` with at least one SOP field (include every field you want to keep; it replaces your draft as a whole). If you already have a draft, saving preserves its pinned `baseVersionId` so a stale draft is never silently rebased; pass `baseVersionId` explicitly after reconciling to rebase.
3. `notebook.sop.proposal.submit`:
   - With no SOP fields (or `fromDraft: true`), it submits your saved draft (refused if its reviewable body is empty).
   - With SOP fields, it submits them directly. Inline submit replaces the whole SOP body, while omitted governed channels (`applicability`, `dependencies`, `evidence`) keep their live values. Do not send fields and `fromDraft: true` together.
   - Pass `expectedVersionId` (the `currentVersionId` you read) so the submit fails with `STALE_BASE` (HTTP 409) when the SOP changed since you read it. Read again, reconcile, and retry.
   - `expectedSavedAt` (draft submit only) fails with `DRAFT_CHANGED` (HTTP 409) when your draft was saved again elsewhere.
4. `notebook.sop.proposal.withdraw` with the `proposalId` from `pendingProposals`. Only the person who submitted it can withdraw. `withdrawn: false` means it was already decided.
5. `notebook.sop.draft.discard` removes your draft. `discarded: false` means you had none.

## Lifecycle and the approval boundary

`lifecycle` from `notebook.sop.get` is one of `draft` (nothing approved yet), `in_review` (a proposal is pending), `approved` (a version is published) or `superseded` (archived).

You cannot approve, reject or publish. Tell the user what you submitted, give them the `webUrl`, and say that an approver must review it in Notebook. After approval, `notebook.sop.get` returns the published `definition`, `process` and `checklist` (with server-minted `stepId`s), and `approvedVersionNumber`.

## Errors

| Error | Meaning | What to do |
| --- | --- | --- |
| 403 `FORBIDDEN` | You used a markdown write on an SOP, or you may not edit/propose/withdraw it | Use the SOP operations. Do not retry the markdown write |
| 404 `NOT_FOUND` | The SOP, draft or proposal is missing or hidden from you | Check the id. Do not guess |
| 409 `CONFLICT` (`STALE_BASE`, `DRAFT_CHANGED`) | The SOP or your draft changed | Read with `notebook.sop.get`, reconcile, retry |
| 409 `CONFLICT` (idempotency) | The `requestId` was used with different input | Use a new `requestId` for a new SOP |
| 409 `INVALID_STATE` | The page is not an SOP | Convert it with `notebook.sop.convert` first |
| 400 `VALIDATION_ERROR` | A field is invalid, for example an unknown team id, empty body/draft, or bad dependency/evidence reference | Fix the field named in the message |
