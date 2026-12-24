# Changes that need approval

Two kinds of page take drafts and proposals here:

- A **Company Update** is a governed Notebook announcement. It can ask people to acknowledge it.
- A **moderated page** is an ordinary page whose changes need approval, by its own setting or one inherited from a parent page. It cannot ask anyone to acknowledge it.

You draft a change and propose it. A person approves it in Notebook, and only then is it published and are a Company Update's acknowledgement requests sent. You can never approve.

| Goal | Operation (MCP tool) |
| --- | --- |
| Create an update under a Notebook page | `notebook.company_update.create` (`notebook_company_update_create`) |
| Read your draft, waiting proposals and past outcomes on either kind | `notebook.revision.get` (`notebook_revision_get`) |
| Save your private draft | `notebook.revision.draft.save` (`notebook_revision_draft_save`) |
| Delete your private draft | `notebook.revision.draft.discard` (`notebook_revision_draft_discard`) |
| Send it to the approvers | `notebook.revision.submit` (`notebook_revision_submit`) |
| Take back your own waiting proposal | `notebook.revision.withdraw` (`notebook_revision_withdraw`) |

For an SOP, use the `notebook.sop` operations instead. `canPropose` in `notebook.revision.get` says whether you can propose on this page.

## Moderated pages

- A live edit you may not make (`notebook.markdown.*`) fails with `403` and says that the page needs approval. Save a draft here instead. Do not look for another way to write the page.
- Someone who can edit the page live may still leave a draft or send a change for approval. Use this when they ask for a draft or a review.
- `409 INVALID_STATE` "need no approval": the page is not moderated. Use the `notebook.markdown` operations if you can edit it.
- `400 ACKNOWLEDGEMENT_NOT_SUPPORTED`: leave out `acknowledgementIntent`, or send `{"kind":"none"}`. To ask people to acknowledge the change, create a Company Update about it.
- People also edit these pages live. An edit made after your draft was saved makes it stale (`myDraft.isStale`), and submitting it fails with 409. Read the page, then save the edit again.

## Draft or submit

- Default to a draft. Give the person the `webUrl` that the save returns. It opens the page with the draft, so they can read, edit and submit it in Notebook.
- Submit only when the person asked for it, or when your reviewed coworker scope covers it. Submitting emails the approvers.
- Submitting a Company Update must say who acknowledges it: `acknowledgementIntent` `{"kind":"none"}`, or `{"kind":"selected","userIds":[],"teamIds":[],"responseMode":"read_understood"}` with at least one person or team. Ask when you do not know. Never guess an audience.

## Where a new update goes and who sees it

- `parentContentItemId` is a page you can see and propose on. You do not become its editor, or the owner of the update.
- Until it is approved, only you, the parent page's owner and its approvers can see the update.
- After approval it immediately inherits the target page’s visibility. Say so when you report a submitted update.
- `409 NO_ELIGIBLE_APPROVER`: nobody but you can approve on that page. Ask its owner to add an approver.

## Text

- `body.kind: "full_markdown"` sends the whole text. It works only before the first approval.
- On a published update or a moderated page, use `replace_section` with a heading target, `replace_paragraph` (the paragraph's exact current text, and `occurrence` when it repeats), or `append` with an optional heading target. Each starts from the live page.
- One request carries at most 20,000 characters of Markdown. Build a longer page with several `append` edits after its first approval. Company Updates and moderated pages can hold up to 100,000 characters of text. `400 VALIDATION_ERROR` with `details.failureCode`, `limit` and `measured` says which size was passed and by how much.
- Supported Markdown formatting is preserved through the proposal path, up to the shared review limit. Images, files, embeds and edit targets that Markdown cannot represent are refused with 400, never flattened. Use the Notebook editor for those changes.
- Put source links in `sources` and the reason for the change in `changeSummary`.
- To attach a local file to a Company Update that you created and that was never approved, call `notebook.company_update.attachment.create`, PUT the bytes to `upload.sasUrl` with every returned header, then call `notebook.company_update.attachment.confirm`. It is refused with 409 while a proposal waits for review and after publication.

## Retries and conflicts

- Every write needs a `requestId`. Retry with the same id and the same input: you get the first result (`replayed: true`, or `created: false` on a create), with no second draft, proposal or email. The same id with different input is a 409.
- `409 DRAFT_CHANGED`: a draft exists, or was saved again. Read it, show the person what is there, then send its `savedAt` as `expectedSavedAt`. Never overwrite a draft you have not read.
- `409 PENDING_PROPOSAL`: your proposal is still waiting. To replace it, send its id as `replacePendingProposalId`. The approvers get no second email.
- `409 CONFLICT`: the page changed since you read it. Read it again and redo the edit.

## Follow up

Read `notebook.revision.get`. `pendingProposals` lists what is waiting. `myOutcomes` shows how your proposals ended: `approved`, `rejected` with the approver's `reason`, or `withdrawn`. Act on a reason by saving and submitting a new change.
