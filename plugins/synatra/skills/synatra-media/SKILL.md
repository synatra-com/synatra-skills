---
name: synatra-media
description: "Upload images, PDFs and videos to the Synatra media library (Studio → Media) and get a permanent public link for emails, web pages and social posts. Use when a user needs a hosted image URL for email HTML, wants to add files to the media library, find or reuse a media file, change its alt text, or delete one."
metadata:
  {
    "openclaw":
      {
        "emoji": "🖼️",
        "requires": { "bins": ["jq", "curl"] },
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

# Synatra Media Library

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-media --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## What the media library is

The media library holds the files a workspace publishes: email images, website images, PDFs and videos. People see it in Synatra under **Studio → Media**.

**Every file in the library is public by link.** Anyone who has a file's `publicUrl` can open it, and the link never expires. Upload only files that the user means to publish. Never upload private documents, customer data or anything with credentials in it; for files that belong on a record, use `synatra-attachments` instead.

Allowed files: PNG, JPEG, GIF, WebP and PDF up to 25 MB each, and MP4 and WebM video up to 200 MB each. For a website video, export H.264 MP4 at 720p or 1080p. SVG and HTML are refused because the files are served from Synatra's own domain.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Before an upload, check that the local file exists, and record its name, size and type. If the user may have uploaded it before, list the library with a search first and reuse the existing item.
3. Tell the user the file will get a public link, then upload only after approval.
4. Report the outcome: file name, title, alt text and the `publicUrl`.
5. To put an image in email HTML, use the `publicUrl` as the `src` and the item's `altText` as the `alt`. Do not use a temporary upload link in an email.

## Upload lifecycle

An upload is complete only after all four steps succeed:

1. `media.create` with the file name, MIME type and exact size in bytes (plus optional title and alt text). It returns the item with `status: "uploading"`.
2. `media.uploadUrl` with that `assetId`. It returns a one-hour `uploadUrl`, `uploadMethod` (`PUT`) and `uploadHeaders`.
3. PUT the raw file bytes to `uploadUrl` and send every header in `uploadHeaders`.
4. `media.confirmUpload` with the same `assetId`. The server checks that the stored file has the declared size and type, and returns the item with `status: "ready"` and its `publicUrl`.

Call the operations in order (CLI: the bundled `upload` command runs all four steps). Step 3 needs an HTTP client that can PUT a file (for example a shell with `curl`). If confirm reports that the upload is not verified, PUT the exact file again before a second confirm. Do not create a second item for the same file.

The upload link is a temporary write credential. Do not show it to the user, put it in notes, or reuse it after it expires. The `publicUrl` is the link to share.

## Changing and deleting

- `media.update` changes the title, alt text, description or tags. The file and its link do not change. To replace a file, upload the new file as a new item.
- `media.delete` removes the file. Its public link stops working, also in emails and pages that already use it. Confirm with the user before a delete, and mention any place you know uses the file.

<!-- mcp:omit -->
## Helper examples

```bash
# Upload a file and print its public link
skills/synatra-media/scripts/synatra-media.sh --env "$SYNATRA_WORKSPACE" --confirm yes upload --file ./fly-icon.png --alt "Cluster fly icon"

# Find existing images
skills/synatra-media/scripts/synatra-media.sh --env "$SYNATRA_WORKSPACE" list --type image --search fly

# Show one item
skills/synatra-media/scripts/synatra-media.sh --env "$SYNATRA_WORKSPACE" get MEDIA-ID

# Change the alt text
skills/synatra-media/scripts/synatra-media.sh --env "$SYNATRA_WORKSPACE" --confirm yes update MEDIA-ID --alt "Close-up of a cluster fly"

# Delete (the public link stops working)
skills/synatra-media/scripts/synatra-media.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete MEDIA-ID
```
<!-- /mcp:omit -->
<!-- mcp:only
## Calls

```text
media_create({"fileName":"fly-icon.png","mimeType":"image/png","size":48213,"altText":"Cluster fly icon"})
media_uploadUrl({"assetId":"MEDIA-ID"})
media_confirmUpload({"assetId":"MEDIA-ID"})
media_list({"type":"image","search":"fly"})
media_update({"assetId":"MEDIA-ID","altText":"Close-up of a cluster fly"})
```
-->

Common actionable server errors include `VALIDATION_ERROR` (unsupported type, size over the limit for the file's type, missing fields), `NOT_FOUND`, `ALREADY_UPLOADED`, `UPLOAD_NOT_VERIFIED` and `APPROVAL_REQUIRED`.
