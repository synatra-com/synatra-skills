---
name: synatra-theme-builder
description: "End-to-end workflow for spinning up a new Synatra-hosted marketing site by mirroring a live reference URL (Webflow, Framer, hand-rolled, …). Covers theme scaffold, brand mirroring, asset migration off the legacy CDN, content seeding, preview publish, and structured visual parity verification. Wraps the lower-level Synatra CMS HTTP API (see the synatra-cms skill — the API path prefix is still `/api/v1/synatra/cms/...` during the rebrand)."
metadata:
  {
    "openclaw":
      {
        "emoji": "🎨",
        "requires": { "bins": ["bun", "node", "npx"] },
      },
  }
---

# Synatra Theme Builder

Build a brand-faithful Synatra marketing site by mirroring an existing live site and migrating it onto the platform. This skill is the higher-level workflow on top of the raw [`synatra-cms`](../synatra-cms/SKILL.md) HTTP primitives.

> **Naming note.** Synatra is the new brand for the product that shipped as Synatra. The assistant skills are now named `synatra-*` (this builder wraps the `synatra-cms` primitives), but the backend CMS HTTP routes still mount under `/api/v1/synatra/cms/...` and the `synatra-webhook` plugin keeps its name until the API-side renames land.

## When to use

- Migrating a tenant's marketing site from a third-party builder (Webflow, Framer, Squarespace) onto Synatra-hosted CMS.
- Standing up a new themed marketing site that should visually match a reference design or live URL.
- Rebuilding an existing Synatra site to track upstream design changes on a reference URL.

## When NOT to use

- For one-off content edits to an existing live site — use the `synatra-cms` skill or the workspace UI directly.
- For a **V2 site** (`builder: "v2"` on `cms.sites.get`). This skill builds classic sites: theme package, blocks, sections, seed manifest and `cms.sites.publish`. A V2 site has none of those; it is built from documents and published as a release through `cms.v2.releases.request`. Follow "Website builder V2 documents" in the `synatra-cms` skill instead.
- For deep platform changes to the CMS API, renderer runtime, or publisher service — those are repo-level engineering changes, not theme builds.
- For production publishes. **This skill never deploys to production.** Preview channel only. Production rollout is a separate operator action that the user explicitly authorises.

## Inputs

- A **reference URL** the site should visually match (e.g. `https://go.spidergroup.com/`).
- A **theme slug** for `~/code/themes/<slug>/` (kebab-case). Pass
  `--theme-dir <path>` when the source lives somewhere else.
- A **CMS site** in the target Synatra workspace (slug + id). Create one via the `synatra-cms` skill if it doesn't exist yet.
- A workspace alias in `~/.config/circeaura/assistant-workspaces.json` with a stored `credentialProfile` for the target workspace. The CMS scripts invoke the canonical `synatra-cli`, which exchanges that credential for a short-lived workspace token and sends the generated compatibility headers. `dev` is the default; use `staging` for a pre-prod soak — still preview-only, never production.

## Environment safety

- **Default workspace is `dev`.** Never pass `--env-file=.env.production` or any production credential unless the user explicitly authorises a production action. The pipeline targets local dev Convex by default.
- **Preview publishes only.** `--publish preview`, never `--publish production`. Treat production publish as a separate operator runbook the user invokes after a staging soak.
- **Never deploy Convex.** `npx convex dev --once` is fine for local build verification. `npx convex deploy --env-file=.env.staging|.env.production` is forbidden inside this skill.

## Pipeline overview

```
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────────┐
│ 1. Scaffold      │   │ 2. Mirror brand  │   │ 3. Migrate assets    │
│    theme dir     │──▶│    + content     │──▶│    off legacy CDN    │
└──────────────────┘   └──────────────────┘   └──────────────────────┘
                                                       │
                                                       ▼
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────────┐
│ 6. Iterate to    │   │ 5. Preview       │   │ 4. Apply seed +      │
│    parity        │◀──│    publish       │◀──│    sync theme        │
└──────────────────┘   └──────────────────┘   └──────────────────────┘
```

## 1. Scaffold the theme

> **A theme is a block-rendering component set, not a captured website.** You
> mirror the reference site's *design* into reusable blocks — you do **not**
> scrape its pages into HTML. The renderer compiles your components into an
> importable runtime and composes pages from blocks. Capturing HTML into
> `src/pages/[...slug].astro` produces a static site that will **not** compile.
> Copy the bundled starter at
> `skills/synatra-theme-builder/tools/site-mirror/templates/starter/` into
> `~/code/themes/<slug>/` as your starting point.

Create the on-disk theme package and content seed.

```
~/code/themes/<slug>/
  package.json                 # astro ^5.x only (+ allowlisted dev deps); no postinstall
  astro.config.mjs             # minimal — the renderer drives the real build
  cms-theme.manifest.json      # themeSlug, version, supportedBlockTypes, customBlocks
  src/
    layouts/BaseLayout.astro                 # REQUIRED — <html> shell + brand tokens
    components/MarketingBlockRenderer.astro  # REQUIRED — renders each block by type
    components/SiteHeader.astro              # OPTIONAL — emitted only if present
    components/SiteFooter.astro              # OPTIONAL — emitted only if present

scripts/cms/seeds/<slug>.ts   # content manifest exported as default
```

There is intentionally **no `src/pages/`** — the compiler generates the runtime
entry and full-page wrapper. Delegate standard blocks (hero, cta, richText,
image, …) to `_shared/standard-blocks/StandardBlocks.astro` and implement only
your custom blocks. Full contract, lifecycle, testing, and debugging:
[**theme-authoring-guide.md**](./theme-authoring-guide.md) (in this skill).

Conventions worth keeping:

- Use CSS custom properties for every typography token (`--<slug>-h1-size`, `--<slug>-h1-line`, `--<slug>-h1-weight`, …). Live sites tend to ship a scale; mirror it.
- All asset references go through `/assets/<id>.<ext>` URL form with a sibling `<key>AssetId` field, e.g.:
  ```ts
  backgroundImageUrl: "/assets/abf116f1-….jpg",
  backgroundImageAssetId: "abf116f1-…",
  ```
  Any field whose key matches `assetId` or `*AssetId` is automatically copied to the published R2 bucket by the publisher.
- The renderer template should treat block data as the source of truth. Never inline tenant copy in JSX.
- **HTML output hygiene** — block/header/footer components must use `<style is:global>` with theme-prefixed (BEM) selectors, not Astro's default scoped `<style>` (which stamps `data-astro-cid-*` on every element including every `<svg>`/`<path>`); and repeated icons (a check used on every list item) belong in a single hidden `<symbol>` sprite in `BaseLayout`'s `<body>`, referenced from blocks via `<use href="#…" />`. See `theme-authoring-guide.md` §4.6 + the §8 anti-pattern. The bundled starter (`tools/site-mirror/templates/starter/`) ships these correctly.

## 2. Mirror brand + content

Pull the reference URL apart and replicate it.

- **Typography:** open the live site in DevTools and copy computed `font-family`, `font-size`, `line-height`, `font-weight`, `letter-spacing` for h1–h6, body, eyebrows, button labels. Adobe Typekit kits served via `<link rel="stylesheet" href="https://use.typekit.net/<kit-id>.css">` work directly from our origins.
- **Colours:** sample the live `color` and `background-color` for each surface. Note transparency overlays separately (e.g. linear-gradient overlays on hero).
- **Layout:** view the live's DOM tree for the hero, header, content sections. Note container widths, gaps, paddings, and which elements anchor top vs bottom (often a flex column with `margin-top: auto` on the bottom group).
- **Copy:** transcribe headline, subhead, eyebrow, CTAs, etc. into the seed manifest.

## 3. Migrate assets off the legacy CDN

The reference site usually pulls images and video from a third-party host (`cdn.prod.website-files.com`, `images.squarespace-cdn.com`, etc.). On cutover those go dark. Migrate them up-front:

```bash
# Dry run — inventory URLs only
bun scripts/cms/migrate-external-assets.ts \
  --seed <slug> \
  --workspace dev \
  --dry-run

# Real run — uploads each URL, persists a map at
# scripts/cms/external-asset-map.<slug>.json, rewrites the seed file
# in place to use /assets/<id>.<ext> paths with sibling <key>AssetId fields.
bun scripts/cms/migrate-external-assets.ts \
  --seed <slug> \
  --workspace dev
```

Defaults to `cdn.prod.website-files.com` only. Pass `--hosts host1,host2,…` to extend.

The script is idempotent — re-runs skip URLs already in the asset map. If credential exchange 401s, re-authenticate the workspace's `credentialProfile` with `synatra-cli` and re-run.

Video played from Vimeo or YouTube is not a file URL, so the script cannot migrate it. If the client owns the video, ask for the original file (the owner can download it from Vimeo or YouTube), upload it to the media library with the `synatra-media` skill, and use a Synatra video block (in a pop-up where the source site opens one) with a poster image. Keep a Vimeo or YouTube embed only for video a third party controls.

## 4. Apply seed + sync theme

Push content first, then theme. The publish step rebuilds Astro against whatever is currently in Convex, so content must be fresh before the build.

```bash
# Push content (use --wipe when removing fields or changing structural shape;
# without --wipe the API merges and old fields can persist).
bun scripts/cms/apply-site-seed.ts \
  --seed <slug> \
  --site-slug <site-slug> \
  --workspace dev \
  --wipe

# Push theme + trigger preview publish.
bun scripts/cms/sync-theme.ts \
  --theme <slug> \
  --site <siteId> \
  --workspace dev \
  --publish preview
```

**The theme compiles before it can render, and publishing snapshots a static
render of whatever bundle exists at that instant.** `sync-theme` uploads +
confirms, which only *enqueues* a compile in the renderer — publishing before the
compile finishes freezes the generic unthemed fallback (and the snapshot does
**not** self-heal when the compile later finishes; you'd have to publish again).
Two guards make the first publish correct:

- **`sync-theme --publish preview|production` now waits for the compile
  automatically.** After confirm it polls the theme until
  `packageCompiledStatus === "ready"` *for the current package* before it calls
  publish, and aborts with a clear error if the compile fails. You no longer need
  to watch the status by hand on the publish path.
- The generated CMS publish operation is also guarded server-side.
  rejects with `409 COMPILE_NOT_READY` (retryable) — or `409 THEME_COMPILE_FAILED`
  — when the site's active theme isn't compiled-and-ready for its current package,
  so the editor "Publish" button and the `synatra-cms` skill can't snapshot a
  fallback either.

For an upload-only run (`--publish none`) the compile still runs in the
background — watch it reach `ready` yourself:

```bash
npx convex data synatra_cms_themes --env-file=.env.<env> --limit 5 | grep <slug>
#   packageCompiledStatus: pending → building → ready (or failed)
```

If it sticks at `building` or `failed`, see the debugging catalogue in the
[theme-authoring guide](./theme-authoring-guide.md#7-how-to-debug-a-theme)
(missing required components, `astro` major mismatch, `_shared`, slug mismatch).

When changing seed structure (renaming a field, moving from `headlineLineOne` + `headlineLineTwo` to a single `headline`), always run apply-seed with `--wipe`. Without it the merge semantics leave stale fields in place and you'll keep rendering the old shape.

To group blocks into A+ layout bands (full-bleed sections that own background/layout), give a page a `sections: [{ layout?, blocks: [...] }]` array instead of (or alongside) flat `blocks`. Page-level `blocks` render first as ungrouped bands, then each `section` in order. `--wipe` clears sections too. See the manifest shape in the [`synatra-cms`](../synatra-cms/SKILL.md) skill.

**Full-bleed bands — flat `blocks` get a 1280px wrapper.** Page-level `blocks`
are wrapped in the platform's default **1280px max-width container**
(`BLOCK_LAYOUT_FALLBACK.maxWidth = 1280` in the platform `_shared/blockLayout.ts`),
so a block that paints a full-bleed background (gradient hero, coloured band)
renders **inset** with ~80px gutters at a 1440 viewport — a visual-parity `rect`
miss like `1280×… @(80,…)` vs the reference's `1440×… @(0,…)`. To span the
viewport, wrap the band's blocks in a section with `layout.maxWidth: 0` (→ no
max-width) and zero padding, and let the block's own inner container constrain
the content:

```ts
const FULL_BLEED = { maxWidth: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 } };
// wrap each page's blocks:  sections: [{ layout: FULL_BLEED, blocks }]
```

## 4b. Re-theming a site that already has a theme

The `synatra-cms` "create a site" flow assumes a fresh site. When you are
**migrating onto an existing site** — common: a workspace often already has a
placeholder `<slug>` site bound to a different theme — the documented
publish path is not enough. `apply-seed` validates every custom block against
the site's **active** theme (`assertBlockTypeAllowedForSite`), and
`sync-theme --site … --publish` snapshots whatever theme the site is bound to.
So you must re-point the site at your new theme first. There is **no wrapper
script** for this; use the `synatra-cms` site-update operation (the only
way to set the site→theme binding — the seed manifest has no `themeId` field):


**Ordering trap.** `PATCH {themeId}` is rejected
(`assertThemeSupportsExistingSiteBlocks`) while the site still holds **custom**
blocks the new theme doesn't declare — which the old theme's pages always do.
The guard *skips deleted pages*, so the clean sequence is:

1. `sync-theme --theme <slug> --publish none` — creates + compiles the new theme; note its theme id.
2. Use the generated CMS page-delete operation for each existing page (tombstones the old custom blocks). Standard/theme-agnostic blocks don't need this.
3. Use the generated CMS site-update operation with the new theme ID.
4. `apply-seed --wipe` — custom blocks now validate against the new active theme.
5. `sync-theme --theme <slug> --site <id> --publish preview`.

## 5. Preview publish lives at

`https://dev--<site-slug>--preview.synatra.tech/` for the dev workspace. Append `?bust=<n>` to force a fresh fetch — and remember that Cloudflare may serve cached HTML for ~30s after publish completes.

Never push `--publish production`. If the user explicitly asks for a production publish, treat it as a separate operator action that they invoke themselves.

## 6. Iterate to visual parity

Run the structured layout diff to see exactly which properties still diverge from the reference:

```bash
bun scripts/cms/visual-parity.ts \
  --manifest scripts/cms/parity/<slug>.json \
  --out parity-<slug>.md \
  [--screenshots --out-dir parity/]
```

> Prereq: `visual-parity.ts` (and any Playwright render of a JS/SPA reference)
> drives Playwright Chromium. If you see `Executable doesn't exist …
> chromium_headless_shell-<n>`, run `npx playwright install chromium` once. A
> JS-rendered reference (React/Vue SPA) renders fine under Playwright — and its
> JS bundle is often the cleanest source of the exact copy + (Tailwind-class)
> design spec, better than scraping the DOM.

The manifest is a small JSON file naming selector pairs for each section you care about (hero, headline, eyebrow, primary CTA, video tile, creds row, header pill, …):

```json
{
  "ours":   "https://dev--<slug>--preview.synatra.tech/",
  "theirs": "https://live.example.com/",
  "sections": {
    "hero":            { "ours": ".sg-hero",          "theirs": ".hero-section" },
    "hero-headline":   { "ours": ".sg-hero__headline", "theirs": "h1.hero-h1" },
    "hero-eyebrow":    { "ours": ".sg-hero .sg-eyebrow", "theirs": ".eyebrow" },
    "hero-primary-cta": { "ours": ".sg-hero__cta",     "theirs": ".btn-primary" }
  }
}
```

Output is a markdown report with one diff table per section: rect (w×h @ x,y), font-family, font-size, font-weight, line-height, letter-spacing, color, background-color, background-image, display, gap, justify-content, align-items, padding, margin. Mismatches are marked `✗`. Use this to drive the next change — don't eyeball screenshots and guess.

When live's selector is unknown, start with a broad query like `header, [class*="nav"]` and refine after the first run shows which element matched.

## 7. site-mirror — automated, pixel-verified mirroring (self-contained tool)

`tools/site-mirror/` (in this skill) automates this whole loop and adds the
pieces the manual flow lacks: **component generation**, a **fully-local Astro
build** (no Convex), and **true pixel diffing**. It's the Option-C hybrid:
deterministic capture + componentizer for the easy 90%, LLM repair only on the
regions pixelmatch flags. See `tools/site-mirror/README.md` for the architecture.

It is **self-contained and runs outside the circeaura repo** — it carries a
committed `vendor/` snapshot (the bundled `@circeaura/cms-theme-compile` +
platform `_shared`) and its own `package.json`, so `bun install` is the only
setup. Refresh the snapshot from a checkout with `./sync-vendor.sh`.

All gates render an existing theme + seed **locally** via the same
`compileThemeSource` + `draftPage` path the platform uses (no Convex), then
compare against the live source. **Run them structure-first** — each is more
deterministic than the pixel diff that ends the chain, so a regression is caught
by the cheapest gate that can prove it, and you tune against structure/CSS, not a
drift-noisy page %:

```bash
cd tools/site-mirror && bun install && bunx playwright install chromium

# 1. STRUCTURE + CSS — automated entry point; decompose both pages into bands,
#    align semantically (ignores ids / auto-classes / numbering / exact copy /
#    framework wrapper noise — only hierarchy + CSS count), gate on order + CSS.
bun cli.mjs parity    --theme <theme-dir> --seed <seed.ts> --manifest <worklist.json> [--page <key>]
# 2. STYLES — computed-style + geometry diff per worklist selector pair.
bun cli.mjs styles    --theme <theme-dir> --seed <seed.ts> --manifest <worklist.json> [--page <key>]
# 3. INTERACTIONS — drive hover/click/keyboard/scroll, assert on state.
bun cli.mjs behaviors --theme <theme-dir> --seed <seed.ts>
# 4. PIXELS — full-page diff vs live; confirmatory only (drift-dominated).
bun cli.mjs verify    --theme <theme-dir> --seed <seed.ts> --reference <live-url>
```

Key finding baked into the tool: full-page pixelmatch is dominated by **cumulative
vertical drift** (small per-band height diffs accumulate), which is *why* `verify`
is last and confirmatory. The actionable gates are **parity** (right chunks in
order + per-band CSS, hand-selector-free) and **styles** (precise per-pair). All
browser gates run with animations forced off + poll-until-state, so they don't
flake. `--reference` is overridable, so the gates are theme-agnostic. Capture →
componentize → repair → upload stages are specified in the README.

## Tooling reference

| Script | Purpose |
|---|---|
| `scripts/cms/migrate-external-assets.ts` | Pull external CDN URLs into Synatra CMS, rewrite the seed |
| `scripts/cms/apply-site-seed.ts`         | Push the content seed into Convex |
| `scripts/cms/sync-theme.ts`              | Zip + upload the theme package from `~/code/themes/<slug>` (or `--theme-dir`); on `--publish`, wait for the compile to reach `ready`, then publish |
| `scripts/cms/upload-asset.ts`            | One-off asset upload (when you don't want to edit the seed yet) |
| `scripts/cms/visual-parity.ts`           | Side-by-side structured layout diff (Playwright) |
| `tools/site-mirror/` (in this skill)     | Self-contained tool: local Astro build + four structure-first gates (`parity` · `styles` · `behaviors` · `verify`); generate/upload stages in progress. Runs outside the repo. |

All `scripts/cms/*` use the workspace alias and `credentialProfile` in `~/.config/circeaura/assistant-workspaces.json` through the canonical `synatra-cli` transport. The `dev` workspace is the default. `tools/site-mirror` needs no credentials for its local `verify` loop; only its (future) upload stage does.

## Failure modes worth remembering

- **Credential exchange 401 on every endpoint** — the stored personal credential was revoked or rotated. Re-authenticate its `credentialProfile`; do not put an API key into `assistant-workspaces.json`.
- **`apply-seed` 400 `ArgumentValidationError` / "Too small" on `.manifest.themeSettings`** — `cmsThemeSettingsValidator` is strict: `schemaVersion`, `headerLinks`, `headerPrimaryCta`, `footerColumns` (**≥1 entry**, each with `heading` + ≥1 link) and `footerLegalText` are **required**, and **unknown keys are rejected**. There is no slot for a footer tagline, social links, or arbitrary footer link lists — put socials in `brandSettings.socialLinks` and the tagline in `brandSettings.footerText`, and render any bespoke footer entirely inside the theme's `SiteFooter` (still send one throwaway `footerColumns` entry to satisfy the validator). See `convex/cms/validators.ts`.
- **`PATCH {themeId}` 4xx "does not support existing custom block type(s)"** — re-pointing a site to a new theme is blocked while it still holds the old theme's custom blocks. Delete the existing pages first (the guard skips deleted pages). See *4b. Re-theming a site that already has a theme*.
- **Published page renders old data** — apply-seed merged instead of replacing. Re-run with `--wipe`.
- **Asset 404 after publish** — publisher couldn't find an `*AssetId` reference for that URL, so the blob wasn't copied to R2. Confirm the field name ends with `AssetId` and that the asset exists in `assets` storage (not stuck in the upload-pending state).
- **CSS change didn't take effect** — Astro scoped CSS doesn't reach DOM elements created by inline `<script>`. Use inline `style` attributes on JS-created elements OR portal modals to `document.body` to escape transformed containing blocks.
- **Image loads as gradient placeholder** — the legacy CDN URL points to a placeholder asset, not the real photo. Inspect live's DOM for the actual `<img src=…>` or CSS `background-image: url(…)` — sometimes the live page uses a different (responsive) variant than the one referenced from naive scraping.
- **Helper + first call site in the same Convex push** — under heavy load Convex can deploy the call-site before the helper. For cron-fed code-paths, split the PR.

## Useful related skills

- [`synatra-cms`](../synatra-cms/SKILL.md) — low-level CMS HTTP API reference (sites, pages, blocks, themes, assets, manifests, publish queue). Used internally by every script above.
- [`synatra-capture`](../synatra-capture/SKILL.md) — write durable session captures back into Synatra's shared context layer when a theme build produces decisions or non-obvious findings worth keeping.
