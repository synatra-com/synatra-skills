---
name: synatra-cms
description: "Create and manage Synatra CMS V2 websites: sites, pages, documents, releases, SEO metadata, route areas, media, domains, redirects, blog and settings. Use --env <workspace> when targeting a configured workspace."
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
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-cms --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Read [references/website-guide.md](references/website-guide.md) for the V2 workflow and the design and layout body formats. It is published with the plugin, and the operation descriptions link to its public copy for agents without this skill.

Use the available CMS operations to create and maintain CMS websites end to end.

## Builders

Every new site is a V2 site (`builder: "v2"`): see "Website builder V2
documents" below. The classic block builder (`builder` missing or
`"classic"`) is retired. Do not create, edit, export or publish classic sites,
pages, blocks, sections, templates or themes. If a task names a classic site,
tell the user that it must be rebuilt as a V2 site.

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

<!-- mcp:omit -->
## Authentication

The CLI launcher resolves the explicitly selected workspace and credential. Use
the generated reference for the exact permission attached to each operation;
never construct authorization headers or call a legacy CMS surface directly.
<!-- /mcp:omit -->

## Website domains

Use the `cms.sites.domains` operations to manage the hostnames of one website.
Reading needs CMS read access. Every change needs CMS publish access.

To put a hostname online:

1. Find the workspace domain with `workspace.domains.list`. If the domain is not
   there, add it first with `workspace.domains.create`.
2. Connect the hostname with `cms.sites.domains.connect`. A root domain such as
   `example.com` can only redirect to the primary domain. Set `redirectOnly` to
   make another hostname redirect too.
3. Give the person every record in `dnsRecords` to add at their DNS provider.
   Read the list again later: a certificate can ask for one more TXT record.
4. Wait until `dnsStatus` is `valid` and `tlsStatus` is `active`. Synatra checks
   every few minutes. `cms.sites.domains.check` checks now.
5. Make a production release of the website. Until then `servingStatus` is
   `needs_production_release` and the hostname answers 404.

`cms.sites.domains.setPrimary` chooses the canonical hostname. The live website
changes at its next production release.

**Removing a hostname takes it offline at once.** `cms.sites.domains.remove`
deletes its Cloudflare hostname, certificate and routing without a release.
Name the exact hostname and website, and get a person's approval first. To move
a hostname to another website, remove it, connect it to the other website, wait
for DNS and TLS, then release. It is offline from the removal until that
release, so agree the time first. If a removal fails, list the domains before
you try again: the hostname can still be listed but already be offline.

## Domain transfers

Moving a domain group from a classic site is retired: do not start a new
transfer with `cms.domains.transfer.prepare`, `execute` or `resume`. To read
the status and current ownership of an existing transfer, use
`cms.domains.transfer.get` with its source site and job binding. Report
`needs_attention` and its evidence honestly, and ask a person what to do.

<!-- mcp:omit -->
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

# Create a route area and move an existing landing page into it.
route_area_id="$(skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes route-area-create SITE-ID \
  --name "Landing pages" \
  --slug landing-pages | jq -r .id)"

skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes page-update SITE-ID PAGE-ID \
  --route-area-id "$route_area_id" \
  --is-landing-page true

# Clear a page's route area.
skills/synatra-cms/scripts/synatra-cms.sh --env "$SYNATRA_WORKSPACE" --confirm yes page-update SITE-ID PAGE-ID --clear-route-area

```

Run `skills/synatra-cms/scripts/synatra-cms.sh help` for the full command list.
Create V2 pages and publish releases through MCP or the canonical CLI as described in
"Website builder V2 documents"; the helper has no page-create or publish
command.
<!-- /mcp:omit -->
<!-- mcp:only
## Calls

```text
cms_sites_list({})
cms_routeAreas_create({"siteId":"SITE-ID","name":"Landing pages","slug":"landing-pages"})
cms_pages_update({"siteId":"SITE-ID","pageId":"PAGE-ID","routeAreaId":"ROUTE-AREA-ID","isLandingPage":true})
cms_pages_update({"siteId":"SITE-ID","pageId":"PAGE-ID","routeAreaId":null})
```
-->

For campaign landing pages, set `isLandingPage: true` on the page. Landing
pages are excluded from homepage eligibility and site navigation trees.

## Route Areas

A **route area** is a typed top-level URL prefix for CMS pages. Use it for content groups such as landing pages, blogs, case studies, or product areas. A route area with slug `landing-pages` makes a page with slug `iron-maiden` resolve under `/landing-pages/iron-maiden`.

Use the `cms.routeAreas.*` operations. Each is scoped to a site, and the credential's workspace always wins over any `tenantId` in the input. Treat the live schema and the server response as authoritative.

Assigning pages to route areas:

- Use `cms.pages.createV2` or `cms.pages.update` with `routeAreaId`; use JSON `null` on update to clear it.
- Only top-level pages may set `routeAreaId`. Child pages inherit their parent path, so create or update the route area on the top-level page.
- The route area must belong to the same site as the page.
- Page slug uniqueness is scoped by site, parent, and route area. Moving a page into a route area can fail if another active page already uses the same slug there.

## Media Asset Upload

1. Create an asset record with `cms.assets.create`.
2. Request an upload URL with `cms.assets.uploadUrl` (`assetId`, `contentType`).
3. PUT the raw bytes to the returned `uploadUrl`, sending each `headers` entry as a header.
4. Confirm with `cms.assets.confirmUpload` (`assetId`, optional `contentType` and `size`).
5. Reference the asset ID from a V2 document node (`setImage`, `setVideo` or `setPoster`).

On MCP the tools are `cms_assets_create`, `cms_assets_uploadUrl` and
`cms_assets_confirmUpload`. A theme package (a zip) follows the same pattern:
`cms_themes_packageUploadUrl` (`themeId`, `contentType: "application/zip"`)
returns `uploadUrl`, `headers` and `blobPath`; PUT the zip, then call
`cms_themes_packageConfirm` with `themeId` and that `blobPath`. Step 3 needs a
shell (for example `curl -sS --fail -X PUT --data-binary @hero.jpg -H '<name>: <value>' '<uploadUrl>'`).
A hosted chat client with no shell cannot finish it; ask the person to upload
the file in the Synatra web app instead. The upload URL is a
temporary write credential: do not show or store it.

## Website builder V2 documents

### Blog articles and shared presentation

Enable the blog with `cms.blog.settings.update`, then create articles with
`cms.blog.import`. Keep one stable `blog.importId` per source article. Setting
`publishToCms: true` prepares the article page and the canonical blog index;
enabling the blog alone does not create those pages. A website release is still
required to publish the output.

When you import or migrate an article that was already published somewhere else,
set `blog.originalPublishedAt` to its original publication time (epoch
milliseconds, from the source page's date). A production publish then shows that
date. Without it, the article is dated the day it first goes live on this site,
which also counts it as new marketing output for that month. To correct an
article that already went live with the wrong date, import it again with the same
`importId`, `originalPublishedAt` and `publishToCms: true` for production.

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

Consult the generated operation reference for exact inputs and permissions.
<!-- mcp:omit -->
The repository's complete walkthrough is
`docs/products/synatra/features/cms/v2-blog-authoring.md`.
<!-- /mcp:omit -->

### General V2 document workflow

A site's `builder` field (on `cms.sites.get` / `cms.sites.list`) must be
`"v2"`. A V2 site's content is typed **documents** (page, component, layout,
design, email) edited through `cms.documents.*`. Document operations refuse a
site that is not `"v2"` (403 `CMS_SITE_BUILDER_NOT_V2`). A `"frozen"` site is
being migrated; wait until the move finishes.

1. **Discover.** Check that the `cms.documents.*` operations are available. Building
   pages needs cms:write; seeding components and design changes also need
   cms:themes:write.
2. **Check the site.** Read it with `cms.sites.get` and confirm `builder` is `"v2"`.
3. **Start from the starter kit.** A site made with `cms.v2.sites.create`
   already has the standard components, a design document (breakpoints and
   utility classes such as `container`, `section`, `grid-3`, `button`,
   `card`), a layout (header navigation and footer) and draft Home, About,
   Contact and Privacy pages built from the components. List them with
   `cms.documents.list` and `cms.pages.list` and edit them rather than
   creating duplicates. Colours and fonts come from the site's brand settings
   (or neutral defaults); change them with `brandSettings` on
   `cms.sites.update`, not by editing components. For an older V2 site without components, seed them with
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
   `setPoster`, `setAlt`, `setCaption`, `setLink`, `setForm`, `setProp`, `moveInstance`, `removeInstance` and the
   `arrayItemInsert` / `arrayItemMove` / `arrayItemRemove` family for list props.
   A raw Image's optional `caption` stays separate from its `alt`: use
   `{ "op": "setCaption", "nodeId": "photo", "value": "Image credit" }`, or
   an empty string to clear it. It remains a schemaVersion 1 document. Batch
   `setImage`, `setAlt` and `setCaption` in one apply request to save them in one
   revision. Non-empty captions render below the image on web pages and in
   both HTML and plain-text email; omitted or empty captions add no markup.
   Component captions use `setProp` with the definition's caption prop path.
   New standard `hero`, `emailHeader`, `emailHero` and `emailImage` definitions
   bind that text prop to the Image's `caption` target. Web `image` and
   `gallery` already expose captions through text bindings. Existing sites
   keep their copied definitions, so inspect the definition before setting a
   caption prop. Do not put disclosure text in alt text or migrate definitions.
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
   To undo a bad page change, check the checkpoint with `cms.v2.pages.render`
   (`revision`), then call `cms.documents.restoreRevision` (`revision`,
   `expectedEditRevision`, `operationId`; needs cms:themes:write). It replaces
   the page draft only and keeps the replaced draft as a new checkpoint. The
   layout, design, components and page settings stay as they are now, and
   nothing goes live until the next release.
8. **Render, then release.** A V2 site does not use `cms.sites.publish` or a
   page `status`; it publishes a **release** that pins every document at one
   revision. Before asking for approval for a `production` release, tell the
   user that it is site-wide and pins every website document, so all pending
   drafts go live together. Read `cms.v2.pointer.get` (or `cms.sites.get`) for
   the confirmed production release, then use `cms.pages.list` and
   `cms.documents.list` (for each website kind) to check `updatedAt` and
   revision fields for changes since that release. List every other pending
   page or document in the approval request. If these read-only operations
   cannot establish which drafts the release will include, say so clearly in
   the approval request and ask whether to proceed with that uncertainty.
   Never disclose this scope only after publishing.

<!-- mcp:omit -->
   The CLI wraps the request and the wait in one command:

   ```bash
   "$SYNATRA_CLI" workflow cms-release --env "$SYNATRA_WORKSPACE" --site-id <siteId> --channel preview --confirm yes --json
   ```

   It returns the `releaseId`, the final `status` and the release record, or
   `complete: false` with the last status when `--timeout-seconds` (default
   1200) passes first. Pass `--operation-id` to replay a request whose
   response was lost, and `--no-wait` to return after the request alone. The
   workflow is CLI-only; on MCP make the calls yourself (`cms_v2_pages_render`,
   `cms_v2_releases_request`, then `cms_v2_releases_get` every 5 seconds until
   `status` is `published` or `failed`, for at most 20 minutes). The calls are:
<!-- /mcp:omit -->
<!-- mcp:only
   Call `cms_v2_pages_render`, `cms_v2_releases_request`, then
   `cms_v2_releases_get` every 5 seconds until `status` is `published` or
   `failed`, for at most 20 minutes:
-->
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
(`https://meetings.synatra.app/<handle>/<slug>`) in a `Modal`. `googleMaps`
takes a Google Maps embed URL or a Google My Maps share or embed link. Raw HTML
embeds are not supported.

For any other website (a client portal, a flip-book) use `provider: "custom"`
with the page `url`, a `title` and `heightPx` (160 to 2000; the frame does not
resize itself). The website's origin must first be approved with
`customEmbedOrigins` on `cms.sites.update` (needs cms:themes:write):
`[{ origin: "https://portal.example.com", allowForms: true }]`. The list
replaces the whole stored list, so read the site first and send every origin to
keep; `[]` clears it. Origins are exact `https://` hosts: a subdomain needs its own
entry, and ports, IP addresses, the site's own domains and Synatra hosts are
refused with `CMS_UNSAFE_URL`. Set `allowForms` only when the framed page
submits a form. Approve an origin only when the user asks for that website.
An unapproved or removed origin renders a titled placeholder and a render
warning; live pages keep the frame until the next publish. Custom frames get no
camera, location, clipboard, payment, pop-up or fullscreen access, and a website
that refuses framing (`X-Frame-Options` or CSP `frame-ancestors`) stays blank,
so check the published page.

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
do not paste Google snippets as custom code. Other site-wide code goes in
`customHeadCode` / `customBodyEndCode` on `cms.sites.update` (needs
cms:themes:write; `""` clears). A `<script src>` must be an absolute
`https://` URL and every element, tag and comment must be closed, or the update is refused
with `CMS_CUSTOM_CODE_INVALID`.

- For page-scoped custom code (and deferred head scripts), use
  `customCodeSnippets` on `cms.sites.update` (same `cms:themes:write`
  permission; `[]` clears; up to 50 snippets, 64 KiB each, 256 KiB total).
  Each snippet has `{ id, name, placement: "head" | "bodyEnd", loading?:
  "blocking" | "defer", scope, code, enabled? }`. `scope` is `{ kind: "all" }`,
  `{ kind: "pages", pageIds: [...] }`, `{ kind: "routeArea", routeAreaId }`, or
  `{ kind: "blogArticles" }`. `loading: "defer"` is supported on `head`
  snippets and keeps `defer` on extracted scripts; consent bootstrap always
  stays synchronous. Snippets matching no published page in a release are not
  uploaded, and page-scoped snippets never leak onto `404.html`.

`llms.txt` for V2 sites: set `discovery.llmsMode` to `"generated"` or
`"custom"` on `cms.sites.update` (existing sites with a non-empty `llmsTxt`
default to `"custom"` until switched). In `"generated"` mode, the release
prepends optional `discovery.llmsIntro` (Markdown introduction and key pages)
above the live index of published pages (grouped by top-level nav section or
route area) and Blog articles (grouped under the Blog index label, newest
first, using clean titles without SEO suffixes; `noindex` and paginated
`/page/2+` routes are omitted from `llms.txt`).

Semantic Blog articles: set `tag: "article"` on a component container (the
standard `blogArticle` component sets this on its root). Use `Text` with
`tag: "time"` and a `"date"` binding (e.g. `dateIso`, `publishedDate`, or
`modifiedDate`) to server-render `<time datetime="YYYY-MM-DD">` formatted in
the site locale; `blogArticle` also provides `readingTimeLabel`,
`hasReadingTime`, `hasModifiedDate`, `hasAuthor`, and `authorLink`.
`BlogPosting.headline` automatically uses the clean article/page title.

A checkpoint is not a release. Do not call `cms.sites.publish` for a V2 site:
publish it with a release (step 8). Until a release is `published`, tell the
user the content is saved as a draft and not yet live. In the web app, a V2
site opens in the V2 editor (website › site › Pages), which edits content and
pages and publishes the same releases.
