# Synatra websites: a guide for agents

This guide explains how to build, change and publish a Synatra website through
the Synatra MCP server or the packaged command line. It is public, so an agent without
the `synatra-cms` skill can download it. The operation descriptions in the
capability registry are the source of truth for each operation's input; this
guide explains how the operations fit together.

Operation names below are MCP tool names. The operation key has dots: for
example `cms_v2_releases_request` is `cms.v2.releases.request`.

## 1. Find out which builder the site uses

Read the site with `cms_sites_get` or `cms_sites_list`. Its `builder` field
decides which operations apply:

| `builder` | Meaning | Use |
| --- | --- | --- |
| `v2` | The current website builder. Content is typed documents. | `cms_documents_*`, `cms_pages_createV2`, `cms_pages_deleteV2`, `cms_v2_*` |
| `classic` or absent | The older block builder. It is retired. | None. Do not edit or publish it; tell the person that the site must be rebuilt as a V2 site. |
| `frozen` | The site is moving between builders. | Neither; wait until the move finishes. |

A document operation on a classic site returns 403 `CMS_SITE_BUILDER_NOT_V2`.
Create new sites with `cms_v2_sites_create`.

## 2. The V2 workflow

1. **Read.** List documents with `cms_documents_list` (one `kind` per call:
   `page`, `component`, `layout`, `design` or `email`). Read one with
   `cms_documents_get`. Note its `draftEditRevision`.
2. **Change the draft.** Use `cms_documents_applyContentOperations` for content
   (text, images, links, component props). Use `cms_documents_saveDesign` for
   structure and styles (classes, the layout's header and footer, component
   definitions). Both take `expectedEditRevision` and an `operationId`.
   - A stale revision returns 409 `CMS_REVISION_CONFLICT`. Read again and
     rebuild the change.
   - A retry with the same `operationId` replays the first result.
3. **Release to preview.** Call `cms_v2_releases_request` with
   `channel: "preview"`, then poll `cms_v2_releases_get` until `status` is
   `published` or `failed`. Open the preview URL and check the change, on a
   phone-width screen as well as a desktop.
4. **Release to production.** Before asking for approval, explain that a
   production release is site-wide and pins every website document, so all
   pending drafts go live together. Read `cms_v2_pointer_get` (or
   `cms_sites_get`) and use `cms_documents_list` for each website kind plus
   `cms_pages_list` to check for pages or documents updated since the
   confirmed production release. List every other pending draft in the
   approval request. If these read-only operations cannot determine which
   drafts will be included, say so in the request and ask whether to proceed
   with that uncertainty. Call `cms_v2_releases_request` with
   `channel: "production"` only when a person has approved that scope. The
   whole site goes live together; a V2 page has no per-page publish state.

Drafts are never public. Only a release changes what visitors see.

### Page settings and structured data

Page settings belong to the page row, not its content document. Use
`cms_pages_update` for title, SEO title/description/image and `seoMetadata`.
After `cms_pages_createV2`, explicitly set `seoMetadata.type`:

- `"article"` for editorial content such as case studies, customer stories and
  insights. The renderer generates `BlogPosting` JSON-LD and article metadata.
- `"page"` for ordinary website pages such as home, about, contact and service
  pages. This does not generate article markup.

The canonical blog publishing flow already sets article type; use the blog
operations for blog-owned metadata rather than changing its website projection.

1. Read the page with `cms_pages_get`. Preserve its existing `seoMetadata`
   properties: supplying `seoMetadata` replaces the whole object, not just the
   properties you include. Change only the fields needed for the task.
2. Call `cms_pages_update` with the merged metadata. For example, if the existing
   metadata contains only an image description, changing the type would send:

   ```json
   {
     "siteId": "SITE-ID",
     "pageId": "PAGE-ID",
     "seoMetadata": {
       "type": "article",
       "imageAlt": "Existing image description"
     }
   }
   ```

   Supply the genuine public `author`, `publishedDate` and `modifiedDate` where
   known. Dates use `YYYY-MM-DD`; they describe original publication and a
   meaningful content update. Do not invent them or use a project's launch
   date, an import date or the platform's release timestamp as a substitute.
   Keep the social image and description relevant to the page. Do not paste a
   second article into `seoMetadata.jsonLd` when article type already generates
   it; that field is for additional structured data.
3. Read the page back to confirm the metadata was saved. Read the output from
   `cms_v2_pages_render`, then check the released preview HTML: article pages
   should contain the expected `BlogPosting`, publisher, headline and supplied
   author/dates/image. Check breadcrumbs and page URLs too. A saved setting or
   an analyser grade alone does not prove the generated markup is complete.

Saving metadata does not release the website. Keep preview protected from
indexing; a production release still needs the person's approval.

## 3. Change a design or layout safely

`cms_documents_saveDesign` replaces the whole draft body. Do not build a body
from nothing:

1. Read the document with `cms_documents_get`.
2. Take `envelope.body` from the response and change only what you need.
3. Send the whole body back with the `draftEditRevision` that you read.

### Design document (`kind: "design"`)

```json
{
  "kind": "design",
  "breakpoints": [
    { "id": "base", "maxWidth": null },
    { "id": "tablet", "maxWidth": 991 },
    { "id": "mobile", "maxWidth": 767 }
  ],
  "variables": [{ "id": "color-primary", "name": "color-primary", "type": "color", "value": "#0b1a3f" }],
  "classes": [
    {
      "id": "site-nav",
      "name": "site-nav",
      "declarations": {
        "base": { "display": "flex", "gap": "30px" },
        "mobile": { "gap": "0" }
      },
      "states": { "hover": { "color": "var(--color-text)" } }
    }
  ],
  "fonts": [{ "family": "Inter", "source": "google", "weights": [400, 600] }]
}
```

- `declarations` is keyed by breakpoint (`base`, `tablet`, `mobile`). A
  breakpoint rule applies at and below its `maxWidth`.
- `states` is keyed by `hover`, `focus`, `focus-visible`, `active` or
  `current`. `breakpointStates` holds state rules for `tablet` and `mobile`.
- A variable becomes the CSS custom property `--<name>`. Use it as
  `var(--color-primary)`.
- CSS properties are allowlisted. Layout, box, typography, colour, border,
  background, transform, transition and filter properties are allowed. Values
  cannot load a resource: `url()` is refused.
- Class names start with a letter and use letters, digits, `-` and `_`.

### Layout document (`kind: "layout"`)

A layout has a `header` and a `footer`. Each is a tree:
`{ "rootId": "header-root", "nodes": { "<id>": { … } } }`. Every node has
`id`, `kind`, `classIds` (class `id`s from the design), `attrs` and, for
containers, `children` (node ids in order). Content nodes carry `props`.

A `Nav` node with `props.mobileBreakpoint: "mobile"` collapses behind a
toggle at that breakpoint. The renderer adds two classes that you can style in
the design: `sn-nav-toggle` (the toggle button) and `sn-nav-menu` (the menu).
A common mobile header:

- `site-header-inner` at `mobile`: `flex-wrap: nowrap` and `position: relative`,
  so the logo and the toggle share one row.
- `sn-nav-menu` at `mobile`: `position: absolute`, `top: 100%`, `left: 0`,
  `right: 0`, a background and a `z-index`, so the open menu is a panel under
  the header.
- Links that appear only in the mobile menu: a class with `base`
  `display: none` and `mobile` `display: block`.

## 4. Other parts of a site

- **Redirects.** `cms_redirects_create`, `_update` and `_delete` change saved
  rules only. Call `cms_redirects_sync` for each channel to apply them.
- **Blog articles.** Articles are Notebook content. Create or update them with
  `cms_blog_import` or `cms_blog_articles_update` with `publishToCms: true`,
  then release the site. Edit the article design through the `blogArticle` and
  `blogList` component definitions.
- **Render one page without releasing.** `cms_v2_pages_render` returns the HTML,
  the site CSS and warnings for one page.
- **Checkpoints.** `cms_documents_createCheckpoint` saves a named restore point.
  A release checkpoints every document automatically.
- **Restore a page.** `cms_documents_restoreRevision` puts a page's content back
  to a retained checkpoint and keeps the replaced draft as a new checkpoint, so
  a restore can be undone the same way. It works on pages only. The layout,
  design, components and page settings stay current. It is refused when the
  checkpoint needs a component, image, form, linked page or style that is gone,
  or shows different blog content. Release the site to publish the result.
- **Domains.** `cms_sites_domains_list` shows each hostname, the DNS records to
  add and what it still needs. After `cms_sites_domains_connect`, wait for DNS
  and TLS, then make a production release: until then the hostname answers 404.
  `cms_sites_domains_remove` takes a live hostname offline at once, with no
  release. Ask a person first.
- **Classic domain transfers.** Moving domains from a classic site is retired; do not start a
  new transfer. To read the status of an existing transfer, use
  `cms_domains_transfer_get`.

## 5. Safety

- Ask a person before a production release or a delete.
- Never invent ids. Read them from list and get operations.
- If a write returns an approval link, show it to the person and retry the same
  call after they approve.
