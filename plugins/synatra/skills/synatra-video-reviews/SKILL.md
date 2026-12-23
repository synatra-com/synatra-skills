---
name: synatra-video-reviews
description: "Read and work on Synatra video reviews: list a project's video reviews, read a review with its versions (cuts), read the comments on a version or on the footage, leave feedback or a reply, mark comments addressed, and export comments as Premiere Pro XML or DaVinci Resolve EDL timeline markers. Use when a user asks what the client said about a cut, wants open video feedback summarised or answered, or wants review comments as markers in their edit."
---

# Synatra Video Reviews

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

Before any write, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-video-reviews --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## What a video review is

A video review belongs to a project. It holds the footage (sources), the versions (cuts) an editor submits, and comments. People work on it in Synatra on the project's video review page; clients and freelance editors may join it through the portal.

- `videoReviews.list` lists the reviews on projects the caller can read. Filter by `projectId` (resolve the project with `synatra-projects` first), `status` or a title `search`.
- `videoReviews.get` returns one review as the caller sees it: its sources, its versions, the caller's `audience` and `capabilities` (whether they may comment, upload or approve).
- `videoReviews.versions.list` lists the versions alone. The highest `versionNumber` is the latest cut.

Everything is read and written with the caller's own access, exactly as in the app. A review or comment the caller cannot see answers **404**, the same as one that does not exist; do not guess ids or retry with another id.

## Create and prepare a review

- Resolve the project with `synatra-projects`, then call `videoReviews.create` with `projectId` and `title`. Read the new review to get its revision.
<!-- mcp:omit -->
- To upload a local source, choose a UUID for `uploadSessionId`. Show the workspace, review id, local path, file name, MIME type, exact byte count and session id for approval. Then run:

  ```bash
  "$SYNATRA_CLI" workflow video-review-upload --env "$SYNATRA_WORKSPACE" --review-id REVIEW-ID --upload-session-id SESSION-UUID --file /path/to/footage.mp4 --content-type video/mp4 --confirm yes --json
  ```

  The helper creates the upload session, sends 8 MiB Azure blocks, commits the block list and confirms the upload. Reuse the same UUID and unchanged file to resume. If the result is still `sealing`, rerun the command to continue confirming.
<!-- /mcp:omit -->
<!-- mcp:only
- To upload a local source, choose a UUID for `uploadSessionId`. Show the workspace, review id, local path, file name, MIME type, exact byte count and session id for approval. The upload needs a shell or another client that can PUT the file. If there is none, ask the person to upload it in Synatra.
-->

- For a direct upload, use `videoReviews.uploads.create` for the signed link and confirmation token. Put Block and Put Block List against the signed URL. Renew an expiring link with `videoReviews.uploads.renewUrl`. Repeat `videoReviews.uploads.confirm` on `sealing` or `VIDEO_REVIEW_SEAL_RETRY` until the result is `uploaded`. Keep signed URLs and confirmation tokens out of chat and logs. Use `videoReviews.uploads.cancel` to abandon an unfinished upload.
- For an existing project file, use `videoReviews.sources.add` with its attachment id, role and the current revision. A playable file added without a duration goes to intake for measurement.
- Read `videoReviews.get` and find the source with `sourceState: "intake"`. Accept it with `videoReviews.sources.accept`, its source id, the role (`video`, `synced` or `supporting`) and the current revision. Leave `durationMs` out to use the server’s measurement. Retry `VIDEO_REVIEW_DURATION_PENDING` after the worker has had time to measure the file. A source that went to intake before server measurement existed has no measurement; `VIDEO_REVIEW_DURATION_INVALID` then means you must pass `durationMs`. Report `VIDEO_REVIEW_DURATION_UNSUPPORTED` or `VIDEO_REVIEW_DURATION_FAILED` if measurement ends without a duration.

## Assign, submit and decide

- Find the named reviewer with `videoReviews.assignmentCandidates`. Follow the cursor until you have a unique eligible match. Pass that candidate's `userId` as `reviewerUserId` to `videoReviews.assignments.set`, with the current revision. Omitting `ownerUserId` keeps the current owner. Changing the reviewer or owner of a submitted review returns it to draft, so submit it again.
- Call `videoReviews.submitForReview` with the current revision once the material is prepared. The review enters `internal_review` and Synatra sends the existing internal review notification.
- For work awaiting the caller’s decision, pass `{"reviewer":"me"}` to `videoReviews.list`. It returns only reviews in `internal_review`, so do not add another `status`. Read each review before presenting it for a decision. The nominated reviewer calls `videoReviews.setReady` with the current revision and `ready: true` to approve or `ready: false` to return it to draft.
- After a stale revision error, read the review again. Show the updated payload and get approval before retrying a write.

## Comments

There are two kinds of comment, and each can have replies:

- **Version feedback** sits on one version: `versionId`, with `startMs` (and `endMs` for a range) in milliseconds from the start of that version, or no time for a note on the whole cut.
- **Footage markers** sit on the review's sources: `spans`, each with a `sourceId` from `videoReviews.get` and `startMs`/`endMs` in that source's own time.
- A **reply** has `parentId` set to the comment it answers. Replies go one level deep: reply to the top-level comment, not to another reply.

`videoReviews.annotations.list` returns one version's feedback when you pass `versionId`, and the footage markers when you omit it. Top-level comments and replies come back together in creation order; group replies under their `parentId`. Pages hold up to 100 comments (default 50); while `hasMore` is true, pass `nextCursor` as `cursor` to read the rest before reporting a complete list.

A comment with `drawingShapeCount` has a drawing on its frame. The drawing is visible in the app only; tell the user to open the review to see it.

`addressed` marks a top-level comment as dealt with. When summarising open feedback, leave out addressed comments unless the user asks for everything.

## Writing

Comment writes need the user's approval of the exact text and target first.

- `videoReviews.annotations.create` leaves version feedback (`text`, `versionId`, optional `startMs`/`endMs`), a footage marker (`text`, `spans`) or a reply (`text`, `parentId`, nothing else). Times must lie within the version or source; the server refuses a time past the end.
- `videoReviews.annotations.setAddressed` marks a top-level comment addressed (`addressed: true`) or opens it again (`false`). Replies cannot be addressed.

The caller can comment only when `capabilities.contribute` is true for that review; otherwise the write answers 404. Write in the voice of the user. Comments are visible to everyone the comment's audience reaches (for a client, the client side of the review), so never paste internal notes into a reply to a client comment.

## Marker export

`videoReviews.export` returns `{ fileName, contentType, body }`: the comments the caller can see as timeline markers. Save `body` to `fileName` and tell the user how to import it.

- `format`: `premiere-xml` (Premiere Pro: File → Import, then copy the markers onto the edit) or `resolve-edl` (DaVinci Resolve: right-click the timeline → Timelines → Import → Timeline Markers from EDL).
- `fps`: the edit's frame rate, one of 24, 25, 30, 48, 50, 60, 23.976, 29.97 or 59.94. Ask the user if you do not know it; a wrong rate puts markers on the wrong frames.
- `dropFrame` only at 29.97 or 59.94. `startTimecode` is where the timeline starts, for example `01:00:00:00`.
- `versionId` exports that version's feedback; without it the footage markers are placed on the combined footage timeline.
- Addressed comments are left out unless `includeResolved` is true.

Comments on the same frame merge into one marker, and replies are written into their comment's marker. An export refused with a `VIDEO_REVIEW_EXPORT_*` code (for example an unknown footage duration, or a timeline of 24 hours or more) cannot be fixed by retrying; report it.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation videoReviews.list --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID"}' --json
"$SYNATRA_CLI" request --operation videoReviews.get --env "$SYNATRA_WORKSPACE" --input '{"reviewId":"REVIEW-ID"}' --json
"$SYNATRA_CLI" request --operation videoReviews.versions.list --env "$SYNATRA_WORKSPACE" --input '{"reviewId":"REVIEW-ID"}' --json
"$SYNATRA_CLI" request --operation videoReviews.annotations.list --env "$SYNATRA_WORKSPACE" --input '{"reviewId":"REVIEW-ID","versionId":"VERSION-ID"}' --json
"$SYNATRA_CLI" request --operation videoReviews.annotations.create --env "$SYNATRA_WORKSPACE" --input '{"reviewId":"REVIEW-ID","versionId":"VERSION-ID","startMs":12500,"text":"Hold this shot a beat longer."}' --confirm yes --json
"$SYNATRA_CLI" request --operation videoReviews.annotations.create --env "$SYNATRA_WORKSPACE" --input '{"reviewId":"REVIEW-ID","parentId":"COMMENT-ID","text":"Done in v4."}' --confirm yes --json
"$SYNATRA_CLI" request --operation videoReviews.annotations.setAddressed --env "$SYNATRA_WORKSPACE" --input '{"reviewId":"REVIEW-ID","annotationId":"COMMENT-ID","addressed":true}' --confirm yes --json
"$SYNATRA_CLI" request --operation videoReviews.export --env "$SYNATRA_WORKSPACE" --input '{"reviewId":"REVIEW-ID","versionId":"VERSION-ID","format":"resolve-edl","fps":"25"}' --json
```

## Reporting

Report times as timecode or minutes and seconds into the cut, and dates in tenant-aware formatting, never a hard-coded locale. Name the version by its `versionNumber`. Report ids as ids. Do not claim a comment was posted or addressed unless the call returned it; state any refusal plainly with what the user can do next.
