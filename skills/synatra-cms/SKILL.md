---
name: synatra-cms
description: "Create and manage Synatra CMS websites through the assistant HTTP API: sites, pages, blocks, templates, themes, media assets, manifest seeding, and preview or production publish queueing. Use --env <workspace> when targeting a configured workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "🌐",
        "requires": { "bins": ["curl", "jq"] },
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

# Synatra CMS Skill

Use the canonical Convex HTTP API at `/api/v1/synatra/cms` to let API-key-authenticated agents create and maintain CMS websites end to end.

## Authentication

Resolve workspace credentials via `skills/shared/resolve-env.sh` or the configured assistant workspace file. Send the API key as:

```bash
Authorization: Bearer $SYNATRA_API_KEY
Content-Type: application/json
```

CMS keys must include baseline `synatra:api:access` plus the route permission:

- `synatra:cms:read` for reads.
- `synatra:cms:write` for site, page, route area, block, section, template, asset, and manifest writes.
- `synatra:cms:publish` for publish queueing.
- `synatra:cms:themes:write` for theme CRUD and package uploads.

Do not call the old Azure `/api/v1/public/cms` surface; this Convex API is canonical.

## CLI Helper

Prefer the bundled helper for routine CMS work:

```bash
skills/synatra-cms/scripts/synatra-cms.sh [--env <workspace>] <command> [options]
```

The helper uses the shared Synatra workspace resolver, sends the bearer API key, prints JSON through `jq`, and supports both first-class commands and a raw endpoint escape hatch:

```bash
# List sites.
skills/synatra-cms/scripts/synatra-cms.sh sites-list

# Pull a full editable site workspace: metadata, active theme metadata, content
# manifest, raw export bundle, update scripts, and theme.zip when available.
skills/synatra-cms/scripts/synatra-cms.sh --env dev site-pull SITE-ID \
  --out ./cms-site

# Push edited content back into the site. This uses the exported
# content-manifest.json and can wipe/recreate all CMS pages/blocks/sections.
skills/synatra-cms/scripts/synatra-cms.sh --env dev site-push-content SITE-ID \
  --dir ./cms-site \
  --wipe-existing

# Push an edited theme package back to the same tenant-owned theme.
skills/synatra-cms/scripts/synatra-cms.sh --env dev theme-package-upload THEME-ID \
  --zip ./cms-site/theme.zip

# Create a route area and assign a landing page to it.
route_area_id="$(skills/synatra-cms/scripts/synatra-cms.sh route-area-create SITE-ID \
  --name "Landing pages" \
  --slug landing-pages | jq -r .id)"

skills/synatra-cms/scripts/synatra-cms.sh page-create SITE-ID \
  --title "Iron Maiden" \
  --slug iron-maiden \
  --route-area-id "$route_area_id" \
  --template-key landing/default \
  --is-landing-page true \
  --status published

# Clear a page's route area.
skills/synatra-cms/scripts/synatra-cms.sh page-update SITE-ID PAGE-ID --clear-route-area

# Call any CMS endpoint that is not ergonomic as a named command.
skills/synatra-cms/scripts/synatra-cms.sh request GET /sites/SITE-ID/route-areas
```

Run `skills/synatra-cms/scripts/synatra-cms.sh help` for the full command list. Production publish is guarded:

```bash
skills/synatra-cms/scripts/synatra-cms.sh site-publish SITE-ID \
  --channel production \
  --confirm production
```

## Endpoint Order

Typical site creation flow:

1. Create or choose a theme: `POST /themes`, then package upload if needed.
2. Create a site: `POST /sites`.
3. Create any route areas: `POST /sites/{siteId}/route-areas`.
4. Create pages: `POST /sites/{siteId}/pages`. For pages under a route area, send that top-level page's `routeAreaId`.
5. Add blocks: `POST /sites/{siteId}/pages/{pageId}/blocks`, or apply a template.
6. Upload media through `/assets` and reference asset IDs in block data.
7. Publish preview first: `POST /sites/{siteId}/publish` with `{ "channel": "preview" }`.
8. Publish production only after preview validation.

For full bootstrap content, prefer `PUT /sites/{siteId}/content` with a manifest instead of many one-off page/block calls.

For a full edit round trip, prefer `site-pull` over ad hoc reads. It writes:

- `site.json` — current site metadata.
- `theme.json` — current active theme metadata (`system-default` if the site has no explicit theme).
- `theme.zip` — current active theme package when the theme has an uploaded package.
- `content-manifest.json` — editable content shape accepted by `site-apply-content` / `site-push-content`.
- `raw-export-bundle.json` — renderer/export diagnostics, including flat pages, blocks, sections, route areas, navigation, assets, and theme package fields.
- `push-content.sh` and `push-theme.sh` — local convenience scripts for pushing the pulled artifacts back.

Use preview export by default. Pass `--environment production` only when you specifically want the published-page subset rather than the current draft+published editor view.

For campaign landing pages, create the page with `isLandingPage: true`. Landing pages are excluded from homepage eligibility and site navigation trees:

```bash
curl -s -X POST -H "Authorization: Bearer $SYNATRA_API_KEY" \
  -H "Content-Type: application/json" \
  "$SYNATRA_BASE_URL/api/v1/synatra/cms/sites/{siteId}/pages" \
  -d '{
    "title": "Spring Campaign",
    "slug": "spring-campaign",
    "routeAreaId": "cms_route_area_id",
    "templateKey": "landing/default",
    "isLandingPage": true,
    "status": "draft"
  }' | jq .
```

## Manifest Shape

```json
{
  "wipeExisting": true,
  "manifest": {
    "siteName": "Example Site",
    "seoTitle": "Example",
    "seoDescription": "Example description",
    "seoImage": "asset-id-or-url",
    "themeSettings": {},
    "brandSettings": {},
    "pages": [
      {
        "title": "Home",
        "slug": "home",
        "isHomepage": true,
        "isLandingPage": false,
        "status": "published",
        "blocks": [
          {
            "type": "hero",
            "data": {
              "headline": "Hello",
              "subheadline": "Welcome"
            }
          }
        ],
        "sections": [
          {
            "layout": { "maxWidth": 1040, "background": { "color": "#0B1A3F" } },
            "blocks": [
              { "type": "richText", "data": { "documentId": "" } },
              { "type": "cta", "data": { "label": "Get started", "href": "/signup" } }
            ]
          }
        ]
      }
    ]
  }
}
```

Standard block types are validated by platform schemas. Custom block types are accepted only when the selected active theme declares them in its `customBlocks` metadata.

Manifest pages may set `isLandingPage: true` for campaign pages. Do not combine `isLandingPage: true` with `isHomepage: true`; if no page is explicitly marked as the homepage, the seeder chooses the first top-level non-landing page. A manifest containing only landing pages will not create a homepage automatically.

Manifest pages may set `routeAreaSlug` to attach a top-level page to a route area exported in `manifest.routeAreas`. Only top-level pages can set `routeAreaSlug`; child pages inherit normal parent paths through `parentSlug`.

> **Sections in the manifest.** A page's `blocks` are ungrouped (each renders as its own implicit band); a page's `sections` group blocks into A+ layout bands that own the background/layout. Both are optional. Ordering shares one axis: page-level `blocks` render first, then `sections` in array order, and blocks inside a section keep their array order within that band. `wipeExisting: true` also clears existing sections. To retarget sections after seeding, use the imperative section endpoints below.

## Route Areas

A **route area** is a typed top-level URL prefix for CMS pages. Use it for content groups such as landing pages, blogs, case studies, or product areas. A route area with slug `landing-pages` makes a page with slug `iron-maiden` resolve under `/landing-pages/iron-maiden`.

Routes (all scoped to a site; the API key's tenant always wins over any `tenantId` in the body):

- `GET /sites/{siteId}/route-areas` — list active route areas in display order. Add `?includeArchived=true` to include archived records.
- `POST /sites/{siteId}/route-areas` — create. Required body `{ "name": "Landing pages" }`. Optional fields: `slug`, `description`, `showInNavigation`.
- `PATCH /sites/{siteId}/route-areas/{routeAreaId}` — update. Optional fields: `name`, `slug`, `description`, `showInNavigation`, `navLabelOverride`, `displayOrder`.
- `DELETE /sites/{siteId}/route-areas/{routeAreaId}` — archive. This fails while active pages still reference the route area.

Assigning pages to route areas:

- On create: `POST /sites/{siteId}/pages` accepts optional `routeAreaId`.
- On update: `PATCH /sites/{siteId}/pages/{pageId}` accepts `routeAreaId`; send JSON `null` to clear it.
- Only top-level pages may set `routeAreaId`. Child pages inherit their parent path, so create or update the route area on the top-level page.
- The route area must belong to the same site as the page.
- Page slug uniqueness is scoped by site, parent, and route area. Moving a page into a route area can fail if another active page already uses the same slug there.

```bash
route_area_id="$(curl -s -X POST -H "Authorization: Bearer $SYNATRA_API_KEY" \
  -H "Content-Type: application/json" \
  "$SYNATRA_BASE_URL/api/v1/synatra/cms/sites/{siteId}/route-areas" \
  -d '{ "name": "Landing pages", "slug": "landing-pages" }' | jq -r .id)"

curl -s -X POST -H "Authorization: Bearer $SYNATRA_API_KEY" \
  -H "Content-Type: application/json" \
  "$SYNATRA_BASE_URL/api/v1/synatra/cms/sites/{siteId}/pages" \
  -d "{
    \"title\": \"Iron Maiden\",
    \"slug\": \"iron-maiden\",
    \"routeAreaId\": \"$route_area_id\",
    \"templateKey\": \"landing/default\",
    \"isLandingPage\": true,
    \"status\": \"published\"
  }" | jq .
```

## Sections (A+ layout)

A **section** is a full-bleed band that owns layout/background and groups an ordered run of blocks on a page. A block is assigned to a section via its `sectionId`; blocks with no (or a dangling) `sectionId` render as their own implicit single-block band, so content is never lost.

Routes (all scoped to a page; the API key's tenant always wins over any `tenantId` in the body):

- `GET /sites/{siteId}/pages/{pageId}/sections` — list sections in display order.
- `POST /sites/{siteId}/pages/{pageId}/sections` — create. Optional body `{ "layout": { … }, "insertAtOrder": <n> }`. Omit `insertAtOrder` to append.
- `PATCH /sites/{siteId}/pages/{pageId}/sections/{sectionId}` — update layout. **Full replace, not merge:** the `layout` you send wholly replaces the stored layout (omit `layout` entirely to leave it untouched). Always send the complete layout object.
- `DELETE /sites/{siteId}/pages/{pageId}/sections/{sectionId}` — soft-delete; child blocks are detached (kept, ungrouped), not deleted.
- `POST /sites/{siteId}/pages/{pageId}/sections:reorder` — body `{ "orderings": [{ "sectionId": "…", "displayOrder": 0 }, …] }`. Unknown/foreign section ids are ignored.

Assigning blocks to sections:

- On create: `POST …/blocks` accepts an optional `sectionId` in the body.
- After create: `POST /sites/{siteId}/pages/{pageId}/blocks/{blockId}/move` with `{ "sectionId": "…", "displayOrder": <n> }`. Omit `sectionId` to detach the block (make it ungrouped); omit `displayOrder` to append it to the end of the page order.

A `sectionId` that names a section on a different page is rejected (HTTP 400).

## Theme Package Upload

1. Create the theme: `POST /themes`.
2. Request an upload URL:
   `POST /themes/{themeId}/package/upload-url` with optional `{ "contentType": "application/zip" }`.
3. Upload the zip to the returned `sasUrl`.
4. Confirm:
   `POST /themes/{themeId}/package/confirm` with `{ "blobPath": "<returned blobPath>" }`.
5. Activate or update the theme when ready with `PATCH /themes/{themeId}`.

Confirmation validates the uploaded zip before it becomes publishable. A theme
is a **block-rendering component set** (not a static site), so the package must
contain `package.json`, `astro.config.mjs`, `cms-theme.manifest.json`,
`src/layouts/BaseLayout.astro`, and `src/components/MarketingBlockRenderer.astro`.
(`SiteHeader`/`SiteFooter` are optional; `src/pages/[...slug].astro` is **not**
required — it is the old static-site shape and the renderer never reads it.) It
must not bundle `node_modules`, `dist`, `.astro`, `.build-data`, `.git`,
traversal paths, symlinks, or package lifecycle scripts such as `postinstall`.
Only the allowlisted build dependencies are accepted (`astro`, `@astrojs/check`,
`typescript`, `vitest`), and `astro` must match the renderer's major
(currently `^5.x`). If validation fails, fix the theme and request a fresh
upload URL.

**After confirm, the theme is compiled, not published immediately.** The
renderer compiles the package into an importable runtime; track
`packageCompiledStatus` (`pending` → `building` → `ready`, or `failed` with
`packageCompiledError`). A theme only renders once `ready`.

**Publish waits for the compile.** Publishing snapshots a *static* render using
whatever compiled bundle exists at that moment, so `POST /sites/{id}/publish`
refuses to snapshot a not-yet-compiled theme: it returns `409 COMPILE_NOT_READY`
(retryable) — or `409 THEME_COMPILE_FAILED` — when the site's active theme isn't
compiled-and-ready for its current package. Wait for
`packageCompiledStatus === "ready"` and retry. See the
[theme-authoring guide](../synatra-theme-builder/theme-authoring-guide.md)
for the full contract, lifecycle, testing, and debugging — and the bundled
starter at `skills/synatra-theme-builder/tools/site-mirror/templates/starter/`
for a minimal conformant example.

Theme packages own custom block renderers, defaults, labels, and generic inspector field metadata.

## Media Asset Upload

1. Create an asset record: `POST /assets` with at least `{ "title": "Image alt/title" }`.
2. Request an upload URL:
   `POST /assets/{assetId}/upload-url` with optional `{ "contentType": "image/png" }`.
3. Upload the binary to the returned `sasUrl`.
4. Confirm:
   `POST /assets/{assetId}/confirm-upload` with optional `{ "contentType": "image/png", "size": 12345 }`.
5. Reference the asset ID from CMS block data where a block supports `sourceType: "asset"`.

## Publish Flow

Preview and production publish are queued separately:

```bash
curl -s -X POST -H "Authorization: Bearer $SYNATRA_API_KEY" \
  -H "Content-Type: application/json" \
  "$SYNATRA_BASE_URL/api/v1/synatra/cms/sites/{siteId}/publish" \
  -d '{ "channel": "preview" }' | jq .
```

Use preview first for all site and landing-page changes. Production publish requires the same endpoint with `{ "channel": "production" }` and the `synatra:cms:publish` permission.

If you publish right after a theme upload, the endpoint may return `409 COMPILE_NOT_READY` — the active theme is still compiling. Wait for `packageCompiledStatus === "ready"` (see [Theme Package Upload](#theme-package-upload)) and retry.

## Core Routes

- `GET/POST /sites`
- `GET/PATCH/DELETE /sites/{siteId}`
- `POST /sites/{siteId}/publish`
- `GET /sites/{siteId}/export`
- `PUT /sites/{siteId}/content`
- `GET/POST /sites/{siteId}/route-areas`
- `PATCH/DELETE /sites/{siteId}/route-areas/{routeAreaId}`
- `GET/POST /sites/{siteId}/pages`
- `GET/PATCH/DELETE /sites/{siteId}/pages/{pageId}`
- `GET/POST /sites/{siteId}/pages/{pageId}/blocks`
- `PATCH/DELETE /sites/{siteId}/pages/{pageId}/blocks/{blockId}`
- `POST /sites/{siteId}/pages/{pageId}/blocks:reorder`
- `POST /sites/{siteId}/pages/{pageId}/blocks/{blockId}/move`
- `GET/POST /sites/{siteId}/pages/{pageId}/sections`
- `PATCH/DELETE /sites/{siteId}/pages/{pageId}/sections/{sectionId}`
- `POST /sites/{siteId}/pages/{pageId}/sections:reorder`
- `GET/POST /templates`
- `GET/PATCH/DELETE /templates/{templateId}`
- `POST /templates/{templateId}/apply`
- `GET/POST /themes`
- `GET/PATCH/DELETE /themes/{themeId}`
- `POST /themes/{themeId}/package/upload-url`
- `POST /themes/{themeId}/package/download-url`
- `POST /themes/{themeId}/package/confirm`
- `GET/POST /assets`
- `POST /assets/{assetId}/upload-url`
- `POST /assets/{assetId}/confirm-upload`
