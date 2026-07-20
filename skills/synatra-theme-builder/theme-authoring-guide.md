---
created: 2026-06-03
title: Synatra CMS — Theme Authoring & Page Building Guide
description: The canonical, end-to-end guide for building a Synatra CMS theme and creating pages — the block-compile mental model, the theme contract, the publish/compile lifecycle, how to test, and how to debug.
tags: [cms, theme, authoring, synatra, synatra]
status: canonical
---

# Synatra CMS — Theme Authoring & Page Building Guide

This is the canonical guide for building a **Synatra CMS theme** and creating
pages with it. If you only read one CMS doc before building a theme, read this.

Start from the worked example bundled with the skill:
**`skills/synatra-theme-builder/tools/site-mirror/templates/starter/`** — a
minimal, heavily-commented theme you can copy into `~/code/themes/<slug>/`.
This guide explains the *why* behind it.

> **Naming.** Synatra is the new brand for Synatra. The backend CMS HTTP
> routes still mount under `/api/v1/synatra/cms/...` during the rebrand.

---

## 1. The mental model (read this first)

**A Synatra theme is a set of block-rendering Astro components, not a website.**

You do **not** ship finished HTML pages. You ship components that know how to
render *blocks*, and the platform composes pages out of blocks at render time.
The renderer compiles your theme into an importable component runtime (a Vite
library build) and calls your components with each block's `{ type, data }`.

```
A page  =  an ordered tree of blocks (optionally grouped into sections)
A block =  { type: "hero" | "cta" | "calloutCard" | …, data: { … } }
A theme =  components that render each block type + a page shell (BaseLayout)
```

The single most common mistake — and the reason the original `spidergroup-site`
theme never worked — is **capturing a live site's HTML into `src/pages/[...slug].astro`**.
That produces a static Astro *site*, not a block-rendering *theme*. It will not
compile through the renderer. **Mirror a design into blocks; never capture pages.**

---

## 2. The lifecycle: upload → validate → compile → render

```
author theme on disk (~/code/themes/<slug>/)
        │  bun scripts/cms/sync-theme.ts --theme <slug> --workspace <ws>
        ▼
POST /themes  ──►  upload zip to Blob  ──►  POST …/package/confirm
                                                    │
                                                    ▼
                                   validate (safety.ts contract)
                                                    │  packageCompiledStatus:
                                                    ▼      pending
                          enqueue compile  ──►  cms-renderer /compile/theme
                                                    │      building
                          bun install + Vite library build of the
                          generated runtime entry → compiled bundle
                                                    │
                                   upload compiled.zip to Blob
                                                    ▼      ready  ✅  (or failed)
render / preview:
   loader fetches compiled.zip by (tenantId, themeId, packageHash)
   → import() runtime.mjs → renders the compiled draftPage
```

Key consequences:

- **A theme only renders once `packageCompiledStatus === "ready"`.** `pending` /
  `building` means it hasn't finished; `failed` carries a `packageCompiledError`.
- **Publishing is gated on `ready`.** A publish snapshots a *static* render of
  whatever bundle exists at that instant, so publishing mid-compile would freeze
  the unthemed fallback. `sync-theme --publish` waits for the compile first, and
  `POST /sites/{id}/publish` returns `409 COMPILE_NOT_READY` until the site's
  active theme is compiled-and-ready for its current package.
- **Validation and compilation are different gates.** Validation (fast, at
  upload) checks the file/dependency contract. Compilation (in the renderer)
  actually builds your components. Both must pass.
- The renderer is **one shared container per environment**; it compiles *and*
  renders. See `docs/operations/cms-renderer-azure-setup.md`.

---

## 3. The theme contract

### Required files (validated at upload)

| File | Why |
|---|---|
| `package.json` | astro dep + scripts; deps are allowlisted |
| `astro.config.mjs` | minimal; the renderer drives the real build |
| `cms-theme.manifest.json` | slug, version, `supportedBlockTypes`, `customBlocks` |
| `src/layouts/BaseLayout.astro` | the `<html>` shell + brand tokens + `<slot/>` |
| `src/components/MarketingBlockRenderer.astro` | renders each block by `type` |

> These are enforced by `packages/cms-theme-compile/src/safety.ts`
> (`REQUIRED_FILES`) and mirrored by the `sync-theme.ts` pre-flight check. There
> is **no** `src/pages/[...slug].astro` requirement — that was the old
> static-site model and the renderer never reads it.

### Optional files

- `src/components/SiteHeader.astro`, `src/components/SiteFooter.astro` — emitted
  only when present. A landing-page-only theme can omit both.

### The compiler generates these for you (do NOT ship them)

- `src/cms-runtime-entry.ts` — the library entry that exports your components.
- `src/CmsRuntimeDraftPage.astro` — the full-page wrapper (BaseLayout + header +
  blocks + footer) used for both preview and publish.

Their source of truth is `packages/cms-theme-compile/src/runtimeEntry.ts`.

### Dependencies (allowlist)

Only `astro`, `@astrojs/check`, `typescript`, `vitest` are permitted, and
**no** `preinstall`/`install`/`postinstall`/`prepare`/`prepack`/`postpack`
scripts. Anything else is rejected at validation.

### `astro` version — must match the renderer

The compiled runtime **externalizes `astro`** and is loaded with the renderer's
own astro at render time, and the compile step drives astro via
version-specific internals. **Pin `astro` to the renderer's major (currently
`^5.7.10`).** Declaring `astro: ^6` will not work — the compiler force-pins the
theme to the host version, and astro-6-only APIs will break the build.

### `_shared/` is platform code

Themes import shared platform components via the `_shared/` sibling:

```astro
// from src/components/… (three levels up to the platform _shared bundle)
import StandardBlocks from "../../../_shared/standard-blocks/StandardBlocks.astro";
import CmsText from "../../../_shared/CmsText.astro";
```

`_shared/` (BlockLayout, blockLayout, CmsText, the standard-block library) is
**provided by the compile host** — baked into the renderer image. Don't vendor
your own copy; import the platform one.

### Manifest shape

```jsonc
{
  "schemaVersion": 1,
  "themeSlug": "synatra-starter",      // MUST match the theme record's slug on confirm
  "themeVersion": "0.1.0",
  "name": "Synatra Starter",
  "description": "…",
  "category": "marketing",
  "supportedBlockTypes": ["calloutCard"],   // your CUSTOM block types
  "customBlocks": [
    { "type": "calloutCard", "label": "Callout Card", "description": "…",
      "fields": [ { "key": "title", "label": "Title", "type": "text" }, … ] }
  ],
  "requiredSiteConfigVersion": 1
}
```

Standard blocks (`hero`, `richText`, `image`, `cta`, `gallery`, `form`, …) are
always available and need no manifest entry; `supportedBlockTypes` /
`customBlocks` are how you *add* block types.

**Field `type` values** — each renders its own inspector control:

`text`, `textarea`, `url`, `image`, `number`, `boolean`, `json`, `select`
(needs `options`), `asset` (media picker — see §4.7 and use this for any
uploaded media), and `array` (a repeater; needs `itemFields`, which may use any
of the above except `array` — no nested arrays).

---

## 4. Authoring workflow

### 4.1 Scaffold

Copy `skills/synatra-theme-builder/tools/site-mirror/templates/starter/` to
`~/code/themes/<your-slug>/` and set the `themeSlug`/`name` in the manifest and
`name` in `package.json`.

### 4.2 BaseLayout — the page shell

`BaseLayout.astro` receives `{ title, description, siteName, brand, ogImage,
siteOrigin, canonicalUrl, formHandler }`. Own the `<head>` and expose **brand
tokens as CSS variables** (`--brand-primary`, `--brand-heading-font`, …) sourced
from `brand` (the tenant's editable brandSettings) with safe fallbacks. Block
components theme themselves from those variables — they never hard-code colours.
Always sanitize brand values before interpolating into CSS.

### 4.3 MarketingBlockRenderer — render each block

Receives `{ type, data }` per block. The pattern:

```astro
{type === "calloutCard" ? (
  <MyCalloutCard data={data} />
) : (
  <StandardBlocks type={type} data={data} />   // delegate the standard library
)}
```

- **Standard blocks** → delegate to `_shared/standard-blocks/StandardBlocks.astro`.
- **Custom blocks** → render inline (or in a child component). Tag the section
  with `data-cms-block={type}` so editor/preview tooling can target it.

### 4.4 Add a custom block

1. Add it to `cms-theme.manifest.json` → `customBlocks` (+ list the `type` in
   `supportedBlockTypes`) with its editable `fields`.
2. Handle the `type` in `MarketingBlockRenderer.astro`.
3. Re-sync the theme.

### 4.5 Inline editing

Wrap editable plain-text fields in `CmsText` so they're editable on the preview
canvas and render as plain text live. Keep the styled element in your block and
put `CmsText` *inside* it (Astro scopes styles to the owning component):

```astro
<h2 class="my-block__title">
  <CmsText field="title" value={data?.title} fallback="Default headline" />
</h2>
```

See `docs/agents/cms-inline-editing.md` for the full inline-editing contract.

### 4.6 HTML output hygiene

The shipped HTML should be **clean**: no per-element `data-astro-cid-*` clutter
and no repeated SVG icon paths inlined dozens of times per page. Two rules:

**Use `<style is:global>` in block, header, and footer components.** Astro's
default `<style>` is *scoped* — it stamps a `data-astro-cid-*` attribute on every
element in the component's markup (including every `<svg>` and child `<path>`)
to gate the scoped selectors. `BaseLayout` already uses `is:global`; the rest of
your components must follow it. Without this, a single hero with a card grid can
emit hundreds of `data-astro-cid-*` attributes for zero functional benefit.

Going global means you lose Astro's selector auto-scoping, so **all selectors
must be theme-prefixed** (BEM-style). That prefix is what prevents leaks into
the `cms-*` standard-block library. For example:

```astro
<style is:global>
  .ca-hero { /* … */ }
  .ca-hero__headline { /* … */ }
  /* NEVER: h1 { … } — would leak into every block on the page */
</style>
```

When converting an existing scoped block, **unwrap any `:global(...)` to a bare
selector** — global doesn't need it, and leaving it in is a syntax error in
some Astro versions:

```diff
- .ca-prose :global(h2) { … }
+ .ca-prose h2          { … }
```

§4.5's "styled element in the block" rule still holds for `CmsText` —
the styled element lives in your block; `CmsText` goes inside it.

**Inline the same SVG path once via a sprite, reference it with `<use>`.** When
your block renders the same icon for every item in a list (checkmarks in a
feature card, arrows in a nav), defining it inline N times bloats the HTML.
Define it once as a hidden `<symbol>` at the top of `BaseLayout`'s `<body>` and
reference it from blocks:

```astro
{/* BaseLayout.astro */}
<body>
  <svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden" xmlns="http://www.w3.org/2000/svg">
    <symbol id="ca-icon-check" viewBox="0 0 20 20" fill="currentColor">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M10 18a8 8 0 100-16 …" />
    </symbol>
  </svg>
  <slot />
</body>

{/* MarketingBlockRenderer.astro */}
<svg class="ca-card__check" aria-hidden="true"><use href="#ca-icon-check" /></svg>
```

Data-driven icons (a different icon per card) still go inline — the sprite is
only for the *repeated* glyph case.

---

### 4.7 Images & assets — use `type: "asset"`

Uploaded media (logos, photos, background videos) lives in the tenant's CMS
asset library. Assets have **no permanent public URL**: the editor preview mints
a short-lived signed URL per asset, and publishing copies the blob into the
site's R2 bucket at `/assets/<id><ext>`. The two are different URLs for the same
asset, so a block must reference the asset *by id* and let the platform resolve
the URL for the surface it is rendering on.

`type: "asset"` is the supported mechanism. It renders a media picker in the
inspector and writes **two** keys onto the surrounding object:

| Key | Contains | Default |
| --- | --- | --- |
| `urlKey` | the resolved URL to render | `<key>Url` |
| `assetIdKey` | the CMS asset id — this is what makes publish copy the blob | `<key>AssetId` |

```jsonc
{ "key": "logo", "label": "Logo", "type": "asset" }
// → writes data.logoUrl (render this) + data.logoAssetId (declares the reference)
```

```astro
{data?.logoUrl && <img src={data.logoUrl} alt="" />}
```

Override the defaults only to fit an existing data shape:

```jsonc
{ "key": "background", "label": "Background", "type": "asset",
  "urlKey": "backgroundImageUrl", "assetIdKey": "backgroundImageAssetId" }
```

`asset` works at the top level and inside `array` → `itemFields`, so repeaters
(team members, logo walls) can each carry their own image.

**Always render `urlKey`, never rebuild the path by hand.** A hard-coded
`/assets/<id>.png` happens to work today — it is the published R2 layout, and
the platform copies any asset it finds referenced that way — but it is a bare
string the platform can only infer, and it cannot be resolved to a signed URL
the same way an id can. `assetIdKey` is the declaration that a publish will fail
loudly on if it breaks; a URL typed into a plain `text` field is a guess that
can only warn.

> **Why this matters:** a `/assets/<id>` URL in a plain `text` field used to
> render in the editor and 404 on the published site, because only `assetId` /
> `*AssetId` keys made the publisher copy the blob. Both sides now collect both
> forms, so this no longer breaks — but the id-bearing field is still the only
> reference the platform can verify.

Assets referenced only by external absolute URL (`https://cdn.example.com/x.png`)
are left untouched and never copied — they stay hotlinked to their origin.

---

## 5. Pages, blocks & sections

Pages are created and seeded through the CMS HTTP API (see the `synatra-cms`
skill). The shapes:

- A **page** has `blocks` (ungrouped bands) and/or `sections` (A+ layout bands
  that own background/layout and group an ordered run of blocks).
- Page-level `blocks` render first, then `sections` in order.
- Each block is `{ type, data }`. Standard types use the platform schema; custom
  types must be declared by the **active theme**.

### The theme ↔ site rule (important)

A site can only use a theme that supports the block types its pages contain.
Switching a site to a theme that doesn't declare an existing custom block type
is rejected (`assertThemeSupportsExistingSiteBlocks` in `convex/cms/sites.ts`).
This is why a site built on a captured-page theme cannot simply be repointed to
a structured theme — the content model differs and must be rebuilt on the new
theme's blocks.

Bootstrap content with a manifest (`PUT /sites/{siteId}/content`) rather than
many one-off calls. See the `synatra-cms` skill for the manifest shape and the
section endpoints.

---

## 6. How to test a theme

### 6.1 Locally — compile through the shipped package (fastest)

The most reliable local check is to run the *real* compiler on your theme. Zip
the theme, validate it, and compile it via `packages/cms-theme-compile` with
`sharedBundleDir` pointing at the platform `_shared` directory and `astroVersion` pinned to
the renderer's version. A passing run emits `dist/runtime.mjs` + CSS and returns
`runtimeExports` including `blockRenderer`, `baseLayout`, `draftPage`. (This is
exactly how the bundled starter was verified.)

Quicker structural checks:

- `bun run --cwd ~/code/themes/<slug> check` — astro type-check your components.
- Confirm the required files exist (BaseLayout + MarketingBlockRenderer).

### 6.2 On dev / staging — the real pipeline

```bash
# Upload + compile into a workspace (no site publish yet):
bun scripts/cms/sync-theme.ts --theme <slug> --workspace <dev|staging> --publish none

# Watch it reach ready (only needed for --publish none; --publish preview waits for you):
npx convex data synatra_cms_themes --env-file=.env.<staging> --limit 5 | grep <slug>
#   packageCompiledStatus: pending → building → ready
```

With `--publish preview` (or `production`), `sync-theme` polls the compile to
`ready` for you before publishing — no manual `convex data` watch needed on the
publish path.

Then select the theme for a site in the editor, seed content, and publish to
preview. Preview lives at `https://<env>--<site-slug>--preview.synatra.tech/`.

> **Workspaces** live in `~/.config/circeaura/assistant-workspaces.json`
> (`{ baseUrl, apiKey }` per workspace). `dev` and `staging` are configured; the
> `baseUrl` is the convex deployment's `.convex.site` actions host. Never target
> production from this flow.

---

## 7. How to debug a theme

### 7.1 First stop: the theme record

```bash
npx convex data synatra_cms_themes --env-file=.env.<env> --limit 5 | grep <slug>
```

- `packageValidationStatus` — did upload validation pass?
- `packageCompiledStatus` — `pending` / `building` / `ready` / `failed`.
- `packageCompiledError` — the failure message when `failed`.

### 7.2 The compile logs (Axiom)

The renderer logs every compile attempt. Query (see `docs/agents/axiom.md` for
auth):

```bash
axiom query -f json \
  "['circeaura'] | where ['service'] == 'cms-renderer' and ['path'] == '/compile/theme' \
   | project _time, ['status'], ['error'], ['compiledHash'] | sort by _time desc | limit 10"
```

A `500` with an `error` is the real compile failure; the `packageCompiledStatus`
may sit at `building` until the worker records the result.

### 7.3 Catalogue of real compile failures (and fixes)

These all surfaced bringing the renderer online — recognise them fast:

| Error (in `packageCompiledError` / Axiom) | Cause | Fix |
|---|---|---|
| `missing required file "src/components/MarketingBlockRenderer.astro"` (or BaseLayout) | Theme lacks the required block components | Add them — see the starter |
| `Theme package must include _shared/ …` | `_shared/` not present at compile | Platform bakes it; ensure the renderer image ships `_shared/`. Themes don't supply it |
| `Could not resolve "./components/SiteHeader.astro"` | Hard import of an absent optional component | Header/Footer are optional; only reference components you ship |
| `Could not resolve "./components/MarketingBlockRenderer.astro"` / `./layouts/BaseLayout.astro` | Required component genuinely missing | Add the file at the expected path |
| `new Logger(...) … undefined is not a constructor` | Theme installed a newer `astro` than the renderer; internal API moved | Pin `astro` to the renderer's major (`^5.7.10`) |
| `theme_not_found:<slug>` (render path) | Renderer running an old image / theme not compiled | Roll the renderer image; recompile the theme to `ready` |
| `CMS_THEME_COMPILER_INLINE_ENABLED is not true` | Stale pre-merge state | Recompile; the inline compiler is retired |
| validation: `package dependency "<x>" is not allowed` | Non-allowlisted dep | Remove it; only astro/@astrojs/check/typescript/vitest are allowed |
| validation: `theme manifest slug mismatch` | Manifest `themeSlug` ≠ the theme record's slug | Make them match |

### 7.4 "It published but there's no CSS"

Almost always means the live page is a **stale artifact** and the current render
is failing. Check `/render/site` (publish) and `/compile/theme` in Axiom for
`500`s, and confirm `packageCompiledStatus: ready`.

---

## 8. Anti-patterns

- ❌ Capturing a live site's HTML into `src/pages/[...slug].astro`. Mirror the
  *design* into blocks instead.
- ❌ Bumping `astro` to a new major to chase a feature. The renderer pins it.
- ❌ Vendoring `_shared/` into your theme. Import the platform copy.
- ❌ Hard-coding brand colours in components. Use the `--brand-*` CSS variables.
- ❌ Adding build deps or `postinstall` scripts. They're rejected.
- ❌ Repointing an existing site to a theme that doesn't support its blocks.
- ❌ Leaving block, header, or footer components on scoped `<style>` — they ship `data-astro-cid-*` on every element (incl. every `<svg>`/`<path>`) and bloat published HTML. Use `<style is:global>` with theme-prefixed selectors; see §4.6.

---

## 9. Reference

- **Example theme:** `skills/synatra-theme-builder/tools/site-mirror/templates/starter/`.
- **Compile contract source of truth:** `packages/cms-theme-compile/src/{safety,runtimeEntry,compile}.ts`.
- **Skills:** `skills/synatra-theme-builder` (mirror-a-site workflow),
  `skills/synatra-cms` (HTTP API for sites/pages/blocks/themes).
- **Renderer ops:** `docs/operations/cms-renderer-azure-setup.md`.
- **Pages/blocks model:** `docs/platform/architecture/cms-pages-blocks.md`.
- **Inline editing:** `docs/agents/cms-inline-editing.md`.
- **Packaging internals:** `docs/platform/infrastructure/synatra-cms-theme-packaging.md`.
