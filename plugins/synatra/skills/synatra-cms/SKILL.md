---
name: synatra-cms
description: "Create and manage Synatra CMS websites through the assistant HTTP API: sites, pages, page types and SEO metadata, blocks, templates, themes, media assets, manifest seeding, and preview or production publish queueing. Use --env <workspace> when targeting a configured workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "🌐",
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

# Synatra CMS Skill

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-cms --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Read [references/website-guide.md](references/website-guide.md) for the V2 workflow and the design and layout body formats. It is published with the plugin, and the operation descriptions link to its public copy for agents without this skill.

Use the canonical CLI operations to create and maintain CMS websites end to end.

## Page type and structured data

Set the page type deliberately when creating or importing a website page. Use
`seoMetadata.type: "article"` for editorial content, including case studies,
customer stories and insights; use `"page"` for home, about, contact, service
and other ordinary website pages. For a V2 page, set this through
`cms.pages.update` after `cms.pages.createV2`; the canonical blog publishing
flow already sets article type.

Article type enables generated `BlogPosting` JSON-LD. Supply a genuine public
author, original publication date and meaningful update date where known; never
substitute a project's launch date or a platform publish timestamp. Read the
page first and merge changes into its existing `seoMetadata`: the supplied
object replaces that whole field. Verify the generated markup on preview
before a separately authorised production release. See
[the website guide](references/website-guide.md#page-settings-and-structured-data)
for the request example and validation steps.

## Authentication

The CLI launcher resolves the explicitly selected workspace and credential. Use
the generated reference for the exact permission attached to each operation;
never construct authorization headers or call a legacy CMS surface directly.

## Moving a website's domain group

Use the generated canonical operations via `"$SYNATRA_CLI" request --operation`; there
is no separate transfer CLI. Start with `cms.domains.transfer.prepare`. It is
read-only: inspect both sites, every primary/alias/apex hostname, destination
preview, blockers, and the returned site/domain revisions. Only classic → V2
in the same workspace, or return to its retained classic site, is supported.

Before `cms.domains.transfer.execute`, obtain authorization for the exact whole
group and for publishing the destination's current saved production content.
The destination generated production URL can change during preparation. A
classic → V2 transfer is a plain move: it does not capture or republish the
classic site, which keeps serving its last output on its generated host. Pass the exact prepared `domainIds`,
`expectedHostingRevisions: {source, destination}`, and
`expectedAssignmentRevisions: [{domainId, revision}]`. Keep one `operationId`
for the same confirmed intent across a lost response. A changed intent needs a
new ID and fresh confirmation. Transfer preserves DNS, TLS and domain IDs;
never substitute remove/add/provision operations.

Use `cms.domains.transfer.get` with the returned source site/job binding to
track durable status and current ownership, including after job-history
cleanup. `cms.domains.transfer.resume` requires CMS write and publish, just as
execute does. It resumes the existing receipt; it cannot unlock running or
uncertain external I/O. Surface `needs_attention` and its evidence honestly.
Never blindly retry an unknown TLS/routing write or infer global propagation
from provider readback. Completion includes a fifteen-minute grant/reconciliation
grace; it does not promise zero downtime.

To reverse, prepare a new operation from the V2 source to the retained classic
destination with `reverseOf` set to the completed forward **operation ID**.
Use fresh revisions and a new operation ID; do not replay the forward request. A reverse
publishes the classic site, so it needs the classic renderer.

## CLI Helper

Prefer the bundled helper for routine CMS work:

```bash
skills/synatra-cms/scripts/synatra-cms.sh --env <workspace> <command> [options]
```

The helper uses the canonical CLI compatibility transport. Every write also
requires `--confirm yes` after user approval.

The helper uses the shared Synatra workspace resolver and prints JSON through `jq`. Use its first-class commands; do not construct a raw endpoint escape hatch:

```bash
# List sites.
skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" sites-list

# Pull a full editable site workspace: metadata, active theme metadata, content
# manifest, raw export bundle, update scripts, and theme.zip when available.
skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" site-pull SITE-ID \
  --out ./cms-site

# Push edited content back into the site. This uses the exported
# content-manifest.json and can wipe/recreate all CMS pages/blocks/sections.
skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes site-push-content SITE-ID \
  --dir ./cms-site \
  --wipe-existing

# Push an edited theme package back to the same tenant-owned theme.
skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes theme-package-upload THEME-ID \
  --zip ./cms-site/theme.zip

# Create a route area and assign a landing page to it.
route_area_id="$(skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes route-area-create SITE-ID \
  --name "Landing pages" \
  --slug landing-pages | jq -r .id)"

skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes page-create SITE-ID \
  --title "Iron Maiden" \
  --slug iron-maiden \
  --route-area-id "$route_area_id" \
  --template-key landing/default \
  --is-landing-page true \
  --status published

# Clear a page's route area.
skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes page-update SITE-ID PAGE-ID --clear-route-area

```

Run `skills/synatra-cms/scripts/synatra-cms.sh help` for the full command list. Production publish is guarded:

```bash
skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes site-publish SITE-ID \
  --channel production \
  --confirm production
```

## Endpoint Order

Typical **classic** site creation flow: create or choose a theme; create the
site; create route areas and pages; add blocks or apply a template; upload
media assets; publish preview; validate it; then separately approve production
publish. For full bootstrap content, prefer `cms.sites.applyContent` with a
manifest over many individual writes.

A **V2** site (`builder: "v2"`) has no theme, blocks, sections or manifest and
does not use `cms.sites.publish`. Its flow is documents and a release: see
"Website builder V2 documents" below.

For a full edit round trip, prefer `site-pull` over ad hoc reads. It writes:

- `site.json` — current site metadata.
- `theme.json` — current active theme metadata (`system-default` if the site has no explicit theme).
- `theme.zip` — current active theme package when the theme has an uploaded package.
- `content-manifest.json` — editable content shape accepted by `site-apply-content` / `site-push-content`.
- `raw-export-bundle.json` — renderer/export diagnostics, including flat pages, blocks, sections, route areas, navigation, assets, and theme package fields.
- `push-content.sh` and `push-theme.sh` — local convenience scripts for pushing the pulled artifacts back.

Use preview export by default. Pass `--environment production` only when you specifically want the published-page subset rather than the current draft+published editor view.

For campaign landing pages, create the page with `isLandingPage: true`. Landing pages are excluded from homepage eligibility and site navigation trees:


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

Use the generated route-area operations for method, path, permission, and body support. The helper provides list/create/update/archive commands; treat its validation and the server response as authoritative until these operations receive field-level runtime contracts.

Assigning pages to route areas:

- Use `cms.pages.create` or `cms.pages.update` with `routeAreaId`; use JSON `null` on update to clear it.
- Only top-level pages may set `routeAreaId`. Child pages inherit their parent path, so create or update the route area on the top-level page.
- The route area must belong to the same site as the page.
- Page slug uniqueness is scoped by site, parent, and route area. Moving a page into a route area can fail if another active page already uses the same slug there.


## Sections (A+ layout)

A **section** is a full-bleed band that owns layout/background and groups an ordered run of blocks on a page. A block is assigned to a section via its `sectionId`; blocks with no (or a dangling) `sectionId` render as their own implicit single-block band, so content is never lost.

Routes (all scoped to a page; the API key's tenant always wins over any `tenantId` in the body):

Use the generated section operations for method, path, permission, and body support. Section layout updates are replacement operations, so read the current layout first and preserve every value that should remain.

Assigning blocks to sections:

- Create a block with an optional `sectionId`, or use `cms.blocks.moveToSection` after creation. Omitting `sectionId` detaches the block; omitting `displayOrder` appends it.

A `sectionId` that names a section on a different page is rejected (HTTP 400).

## Theme Package Upload

1. Create the theme with `cms.themes.create`.
2. Request an upload URL with `cms.themes.packageUploadUrl`.
3. Upload the zip to the returned `sasUrl`.
4. Confirm with `cms.themes.packageConfirm` and the returned blob path.
5. Activate or update the theme with `cms.themes.update` when ready.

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
whatever compiled bundle exists at that moment, so `cms.sites.publish`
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

1. Create an asset record with `cms.assets.create`.
2. Request an upload URL with `cms.assets.uploadUrl`.
3. Upload the binary to the returned `sasUrl`.
4. Confirm with `cms.assets.confirmUpload`.
5. Reference the asset ID from CMS block data where a block supports `sourceType: "asset"`.

## Website builder V2 documents

### Blog articles and shared presentation

Enable the blog with `cms.blog.settings.update`, then create articles with
`cms.blog.import`. Keep one stable `blog.importId` per source article. Setting
`publishToCms: true` prepares the article page and the canonical blog index;
enabling the blog alone does not create those pages. A website release is still
required to publish the output.

Use `cms.blog.articles.get` to read canonical content, including the latest saved
collaborative body and `bodyVersion`. Use `cms.blog.articles.update` to edit an
article by `contentItemId`, including UI-created articles. Supply that version as
`expectedBodyVersion` when replacing `bodyMarkdown`; on 409, re-read and reconcile
before retrying. Optional `publishToCms: true` refreshes the page/projection through
the normal publishing path. It requires publish permission and defaults to preview.

`cms.blog.articles.delete` soft-deletes the canonical article and archives all of
its website publications, including other sites; disclose that scope before an
authorised deletion. It retains document/design history and requires write and
publish. Existing static releases change only after each affected site is released
again. Do not use this operation for a site-only unpublish.

The reusable article template is the `blogArticle` component definition, not a
separate template page. Edit that definition for shared article presentation and
`blogList` for the canonical index's cards/pagination. Preserve `contentSource`
and content bindings. A page's surrounding content is local to that page; edit a
shared component or layout when future articles should inherit the design. Never
copy a sourced page as a way to create a new article. Use the document design
operations for presentation and the blog operations for canonical text/metadata.

The repository's complete walkthrough is
`docs/products/synatra/features/cms/v2-blog-authoring.md`; consult the generated
operation reference for exact inputs and permissions.

### General V2 document workflow

A site's `builder` field (on `cms.sites.get` / `cms.sites.list`) decides which
operations apply. Missing or `"classic"` means the classic block builder: use
the page, block, section and manifest operations above. `"v2"` means the V2
website builder, whose content is typed **documents** (page, component, layout,
design, email) edited through `cms.documents.*`. A `"frozen"` site is being
migrated and accepts neither. Classic operations stay for classic sites; V2
document operations refuse a site that is not `"v2"` (403
`CMS_SITE_BUILDER_NOT_V2`).

1. **Discover.** `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-cms --json`
   shows which `cms.documents.*` operations this credential can call. Building
   pages needs cms:write; seeding components and design changes also need
   cms:themes:write.
2. **Check the site.** Read it with `cms.sites.get` and confirm `builder` is `"v2"`.
3. **Start from the starter kit.** A site made with `cms.v2.sites.create`
   already has the standard components, a design document (breakpoints and
   utility classes such as `container`, `section`, `grid-3`, `button`,
   `card`), a layout (header navigation and footer) and draft Home, About,
   Contact and Privacy pages built from the components. List them with
   `cms.documents.list` and `cms.pages.list` and edit them rather than
   creating duplicates. Colours and fonts come from the attached brand kit
   (or neutral defaults); change them by attaching a kit, not by editing
   components. For an older V2 site without components, seed them with
   `cms.documents.seedStandardComponents` (`{"siteId": "…", "operationId": "seed-<site>"}`);
   a repeat is a no-op and reports `created` and `existing` keys.
4. **Create a page** with `cms.pages.createV2` (`title`, optional `slug`,
   `routeAreaId`, `parentPageId`, `layoutId`, `sourcePageId`). Use a same-site
   `sourcePageId` as a reusable template: the new page gets an independent
   body and shares its existing components, styles and layout. Supplying
   `layoutId` explicitly overrides the copied layout. It returns `pageId`, the page's
   `documentId` and `editRevision: 1`. Change title, slug, route area or SEO
   later with `cms.pages.update`, but not its `status`: a V2 page has no
   per-page publish state, so a status change is refused (403
   `CMS_SITE_BUILDER_V2`). Every page of the site goes out together in a
   release (step 8). Delete with `cms.pages.deleteV2`.
5. **Read the component definitions** from `cms.documents.list` with
   `kind: "component"`. Each item carries `definition.props` (`key`, `type`,
   `contentEditable`, `required`); only `contentEditable` props can be set by
   content operations. A very large definition comes back as
   `definitionTruncated: true`; read it with `cms.documents.get`.
   The visual editor opens definitions from the component selector or a
   navigator double-click. Definitions own their classes, props and bindings;
   page instances own their content. Breaking prop changes are refused while
   the component is in use; changing `apiVersion` does not bypass that check.
   Semantic container tags, easing tokens, and responsive interaction styles
   use the same typed document model as the visual inspector.
6. **Apply content operations** with `cms.documents.applyContentOperations`.
   Read the document first (`cms.documents.get`) and send its
   `draftEditRevision` as `expectedEditRevision`; a stale one is a 409
   `CMS_REVISION_CONFLICT`, so re-read and rebuild the batch. Use a fresh
   `operationId` per change; retrying the same id with the same batch replays
   instead of applying twice. A batch is all or nothing (at most 100
   operations). A new page holds only its `root` node. `setText` targets a
   `Text` node already in the page tree; component instance props change with
   `setProp`:

   ```json
   {
     "siteId": "SITE-ID",
     "documentId": "PAGE-DOCUMENT-ID",
     "expectedEditRevision": 1,
     "operationId": "about-hero-1",
     "operations": [
       {
         "op": "insertInstance",
         "nodeId": "about-hero",
         "componentId": "HERO-COMPONENT-DOCUMENT-ID",
         "parentId": "root",
         "props": { "heading": "About us", "actionLabel": "Contact" }
       },
       { "op": "setProp", "nodeId": "about-hero", "propPath": ["heading"], "value": "About Cook Solutions" }
     ]
   }
   ```

   The other operations are `setRichText`, `setImage`, `setVideo`,
   `setPoster`, `setAlt`, `setLink`, `setForm`, `setProp`, `moveInstance`, `removeInstance` and the
   `arrayItemInsert` / `arrayItemMove` / `arrayItemRemove` family for list props.
   Blog article/list instances carry a `contentSource`, so content operations
   cannot override their resolved fields. Edit canonical articles through the
   blog operations. Publishing an article to a V2 site creates its page and
   index documents on first use; subsequent publications preserve the design.
   Use `blogArticle`/`blogList` component definitions for presentation. Place
   the sourced list directly on the canonical blog index page; pagination
   exports `/page/N` routes under that page. A release pins the article body
   version, metadata and list size (1–50 per page, within the site's 1,000-page
   release limit including ordinary pages and generated listing pages). Preview
   articles remain excluded from live releases. Unsupported article nodes
   fail explicitly; tables and embedded widgets are not supported yet. A
   link never blocks a release: an unsafe one (`javascript:`, credentials,
   control characters) is removed and its text kept; any other link, even a
   relative or empty one, publishes as written. Both come back as release
   `warnings`, so tell the user which article links to check.
7. **Checkpoint** a good state with `cms.documents.createCheckpoint`
   (`operationId`, optional `name`). List checkpoints with
   `cms.documents.listRevisions` and read one with `cms.documents.getRevision`.
8. **Render, then release.** A V2 site does not use `cms.sites.publish` or a
   page `status`; it publishes a **release** that pins every document at one
   revision. The CLI wraps the request and the wait in one command:

   ```bash
   "$SYNATRA_CLI" workflow cms-release --env "$SYNATRA_WORKSPACE" --site-id <siteId> --channel preview --confirm yes --json
   ```

   It returns the `releaseId`, the final `status` and the release record, or
   `complete: false` with the last status when `--timeout-seconds` (default
   1200) passes first. Pass `--operation-id` to replay a request whose
   response was lost, and `--no-wait` to return after the request alone. The
   calls it makes are:
   - Check a page first with `cms.v2.pages.render` (`siteId`, `pageId`,
     optional `revision`: `draft`, the default, or a checkpoint number). It
     returns the page `html`, the site `css`, render `warnings` and the asset
     and form ids the page uses, without publishing anything.
   - Request the release with `cms.v2.releases.request`
     (`{"siteId": "…", "channel": "preview", "operationId": "release-<site>-<n>"}`,
     cms:publish). It checkpoints every website document, pins them in a
     manifest, queues the build and returns `releaseId`, the pointer
     `generation`, the manifest hash, the document count and `warnings`
     (article links that may not work, or were removed as unsafe: article
     `title`, `href`, `problem`, `removed`). Report every warning to the
     user; the release still goes ahead. A retry with
     the same `operationId` replays (`replayed: true`); the same id on the
     other channel is refused, so use a fresh id per release.
   - Poll `cms.v2.releases.get` (`siteId`, `releaseId`) every few seconds.
     `status` moves `queued` → `building` → `uploaded` → `published`, or
     `failed` with `error` and `errorCode`. A published release carries
     `completedAt` and the `targetUrl` it serves on. A release not yet
     `published` after 20 minutes is failed by the reaper; request a new one.
   - `cms.v2.releases.list` shows the newest 20 releases per channel, and
     `cms.v2.pointer.get` shows which release each channel serves
     (`confirmedReleaseId`) against the newest requested one
     (`desiredReleaseId`). They differ only while a build is in flight.
   - Use `channel: "preview"` unless the user explicitly asks for
     `production`. The rendered HTML links its runtime script and `site.css`
     with `?r=<releaseId>`, so a visitor's cache never mixes two releases.

### Email documents (campaign content)

Campaign emails are V2 `email` documents on a V2 site. They render with the
site's design and components into table-based, inline-styled HTML and a
plain-text twin; Campaigns sends that render. Author them here, then attach
one to a campaign with the synatra-campaigns skill.

1. **Create** with `cms.documents.create` (cms:write plus cms:themes:write):
   `{"siteId": "…", "kind": "email", "name": "Spring offer", "operationId": "email-spring-1",
   "body": {"kind": "email", "subject": "Spring offer for {{contact.firstName}}",
   "preheader": "Ends Friday", "canvasWidth": 600,
   "tree": {"rootId": "root", "nodes": {"root": {"id": "root", "kind": "Section", "classIds": [], "attrs": {}, "children": []}}},
   "classes": []}}`.
   `subject` is 1–200 characters; `preheader` is optional.
2. **Build the content** with `cms.documents.applyContentOperations` exactly as
   for a page (`insertInstance`, `setText`, `setRichText`, `setImage`,
   `setLink`, …), or replace the body with `cms.documents.saveDesign`. Email
   cannot use forms, embeds, navigation, tabs, accordions, video, carousels,
   marquees or modals; validation refuses them.
3. **Rules a send enforces.** Do not author an unsubscribe or preference link:
   Campaigns adds each recipient's own link and refuses a document that has
   one. Links to site pages resolve only for published pages. Images must be
   confirmed media. Personalise with the campaign merge tokens listed in the
   synatra-campaigns skill (`{{contact.firstName}}` and so on); they pass
   through the render and resolve per recipient at send time.
4. **Check the render** by attaching the document to a draft campaign and
   reading `campaigns.get`: its `subject`, `body` and `readiness`
   (`contentFingerprint`, `renderWarnings`, `renderError`,
   `unresolvedAssetIds`) are the exact send render.
5. People edit the same document in the app: website › site › Pages, under
   **Emails** (or **Edit in designer** on the campaign). Subject and preview
   text are in the email's settings.

Structure, classes, styles, layouts and component bodies are design, changed by
replacing a whole body with `cms.documents.saveDesign` (cms:themes:write). Do
not use it for copy edits.

Video the client owns goes in the media library, not on a third-party host:
upload the MP4 or WebM with the `synatra-media` skill, then use a `Video` node
(`video` and `poster` asset references, `title`, `controls`; autoplay must be
muted). Always set a poster: without one, phones show a black frame. For a
lightbox or "watch the video" tile, put the `Video` inside a `Modal` and set
the Modal's `image` (with `setImage`) to the thumbnail its button shows; the
Modal `label` stays the button's accessible name. If the
source site plays the video from Vimeo or YouTube, ask for the original file
(Vimeo and YouTube both let the owner download it) instead of embedding the
player. Use an `Embed` node (`provider` `googleMaps`, `youtube` or `vimeo`, a
`url` of that provider, and a `title`) only for maps and for video a third
party controls. For a "book a call" pop-up, put an `Embed` with provider
`synatraBooking` and the workspace's public meetings link
(`https://meetings.synatra.app/<handle>/<slug>`) in a `Modal`. Raw HTML embeds
are not supported.

Motion and design hooks need no custom code. Set them in the design body: effects
go on a node's `effects`, and every effect is off when the visitor asks for
reduced motion.

- `reveal`: `fade`, `slide-up` or `blur` (a hero that fades in from a blur).
  It plays once, when the element first scrolls into view.
- `splitText` on a `Text` node: `words` or `letters`. The heading builds piece
  by piece when it scrolls into view; screen readers still read one string.
- `scroll`: `parallax` drifts an element as the page scrolls (put the image in
  a frame with overflow hidden; it is scaled 112%). `progress` grows an element
  from the top as it passes through the viewport (a timeline line). Both are
  CSS only and stay static in browsers without scroll-driven animations.
- `scrollSpy: true` on a container of in-page links (`url` values `#<id>`,
  pointing at sections with that `attrs.id`): the link for the section in view
  gets `aria-current`, and the container gets `--sn-progress` (0 to 1), for
  example a line with `height: calc(var(--sn-progress) * 100%)`.
- The class state `current` (`states.current`) styles the current item: the
  scroll-spy link, the selected tab or a link to the current page. The style
  panel has no control for it; set it in the design body.
- Generated parts are styled by design classes named after them:
  `sn-carousel-track`, `sn-carousel-slide`, `sn-carousel-previous`,
  `sn-carousel-next`, `sn-marquee-track`, `sn-marquee-toggle`, `sn-tab` and
  `sn-modal-open`. A carousel shows one slide per view; give
  `sn-carousel-slide` a `flex` basis (per breakpoint), for example
  `0 0 calc(33.333% - 1rem)`, to show several cards in view.

Analytics and site code for V2 sites: set `brandSettings.googleAnalyticsId` /
`googleTagManagerId` with `cms.sites.update` and the snippets are generated;
do not paste Google snippets as custom code. Other code goes in
`customHeadCode` / `customBodyEndCode` on `cms.sites.update` (needs
cms:themes:write; `""` clears). A `<script src>` must be an absolute
`https://` URL and every element, tag and comment must be closed, or the update is refused
with `CMS_CUSTOM_CODE_INVALID`.

A checkpoint is not a release. Do not call `cms.sites.publish` for a V2 site:
publish it with a release (step 8). Until a release is `published`, tell the
user the content is saved as a draft and not yet live. In the web app, a V2
site opens in the V2 editor (website › site › Pages), which edits content and
pages and publishes the same releases.

## Publish Flow

Preview and production publish are queued separately:


Use preview first for all site and landing-page changes. Obtain separate user approval before invoking the generated production-publish operation.

If you publish right after a theme upload, the endpoint may return `409 COMPILE_NOT_READY` — the active theme is still compiling. Wait for `packageCompiledStatus === "ready"` (see [Theme Package Upload](#theme-package-upload)) and retry.
