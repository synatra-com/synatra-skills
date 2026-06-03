---
name: synatra-theme-builder
description: "End-to-end workflow for spinning up a new Synatra-hosted marketing site by mirroring a live reference URL (Webflow, Framer, hand-rolled, …). Covers theme scaffold, brand mirroring, asset migration off the legacy CDN, content seeding, preview publish, and structured visual parity verification. Wraps the lower-level Synatra CMS HTTP API (see the synatra-cms skill — the API path prefix is still `/api/v1/atomicnebula/cms/...` during the rebrand)."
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

> **Naming note.** Synatra is the new brand for the product that shipped as Atomic Nebula. The assistant skills are now named `synatra-*` (this builder wraps the `synatra-cms` primitives), but the backend CMS HTTP routes still mount under `/api/v1/atomicnebula/cms/...` and the `atomicnebula-webhook` plugin keeps its name until the API-side renames land.

## When to use

- Migrating a tenant's marketing site from a third-party builder (Webflow, Framer, Squarespace) onto Synatra-hosted CMS.
- Standing up a new themed marketing site that should visually match a reference design or live URL.
- Rebuilding an existing Synatra site to track upstream design changes on a reference URL.

## When NOT to use

- For one-off content edits to an existing live site — use the `synatra-cms` skill or the workspace UI directly.
- For deep platform changes to the CMS API, renderer runtime, or publisher service — those are repo-level engineering changes, not theme builds.
- For production publishes. **This skill never deploys to production.** Preview channel only. Production rollout is a separate operator action that the user explicitly authorises.

## Inputs

- A **reference URL** the site should visually match (e.g. `https://go.spidergroup.com/`).
- A **theme slug** for `repo-themes/<slug>/` (kebab-case).
- A **CMS site** in the target Synatra workspace (slug + id). Create one via the `synatra-cms` skill if it doesn't exist yet.
- API credentials in `~/.config/circeaura/assistant-workspaces.json` for the target workspace. `dev` (local) and `staging` (the beta deployment) are configured; `--workspace dev` is the default. Use `staging` for a pre-prod soak — still preview-only, never production.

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
> Copy `repo-themes/synatra-starter/` as your starting point.

Create the on-disk theme package and content seed.

```
repo-themes/<slug>/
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
[`docs/products/atomic-nebula/features/cms/theme-authoring-guide.md`](../../docs/products/atomic-nebula/features/cms/theme-authoring-guide.md).

Conventions worth keeping:

- Use CSS custom properties for every typography token (`--<slug>-h1-size`, `--<slug>-h1-line`, `--<slug>-h1-weight`, …). Live sites tend to ship a scale; mirror it.
- All asset references go through `/assets/<id>.<ext>` URL form with a sibling `<key>AssetId` field, e.g.:
  ```ts
  backgroundImageUrl: "/assets/abf116f1-….jpg",
  backgroundImageAssetId: "abf116f1-…",
  ```
  Any field whose key matches `assetId` or `*AssetId` is automatically copied to the published R2 bucket by the publisher.
- The renderer template should treat block data as the source of truth. Never inline tenant copy in JSX.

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

The script is idempotent — re-runs skip URLs already in the asset map. If the assistant API key 401s, refresh `~/.config/circeaura/assistant-workspaces.json` and re-run.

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

**The theme compiles before it can render.** `sync-theme` uploads + confirms,
which enqueues a compile in the renderer. Watch `packageCompiledStatus` go
`pending → building → ready` (a `failed` carries `packageCompiledError`); the
preview won't render the theme until `ready`:

```bash
npx convex data an_cms_themes --env-file=.env.<env> --limit 5 | grep <slug>
```

If it sticks at `building` or `failed`, see the debugging catalogue in the
[theme-authoring guide](../../docs/products/atomic-nebula/features/cms/theme-authoring-guide.md#7-how-to-debug-a-theme)
(missing required components, `astro` major mismatch, `_shared`, slug mismatch).

When changing seed structure (renaming a field, moving from `headlineLineOne` + `headlineLineTwo` to a single `headline`), always run apply-seed with `--wipe`. Without it the merge semantics leave stale fields in place and you'll keep rendering the old shape.

To group blocks into A+ layout bands (full-bleed sections that own background/layout), give a page a `sections: [{ layout?, blocks: [...] }]` array instead of (or alongside) flat `blocks`. Page-level `blocks` render first as ungrouped bands, then each `section` in order. `--wipe` clears sections too. See the manifest shape in the [`synatra-cms`](../synatra-cms/SKILL.md) skill.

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

## Tooling reference

| Script | Purpose |
|---|---|
| `scripts/cms/migrate-external-assets.ts` | Pull external CDN URLs into Synatra CMS, rewrite the seed |
| `scripts/cms/apply-site-seed.ts`         | Push the content seed into Convex |
| `scripts/cms/sync-theme.ts`              | Zip + upload the theme package, optionally trigger publish |
| `scripts/cms/upload-asset.ts`            | One-off asset upload (when you don't want to edit the seed yet) |
| `scripts/cms/visual-parity.ts`           | Side-by-side structured layout diff (Playwright) |

All scripts read API credentials from `~/.config/circeaura/assistant-workspaces.json`. The `dev` workspace key is the default.

## Failure modes worth remembering

- **API key 401 on every endpoint** — assistant key was revoked or rotated server-side. Refresh `assistant-workspaces.json` before continuing.
- **Published page renders old data** — apply-seed merged instead of replacing. Re-run with `--wipe`.
- **Asset 404 after publish** — publisher couldn't find an `*AssetId` reference for that URL, so the blob wasn't copied to R2. Confirm the field name ends with `AssetId` and that the asset exists in `assets` storage (not stuck in the upload-pending state).
- **CSS change didn't take effect** — Astro scoped CSS doesn't reach DOM elements created by inline `<script>`. Use inline `style` attributes on JS-created elements OR portal modals to `document.body` to escape transformed containing blocks.
- **Image loads as gradient placeholder** — the legacy CDN URL points to a placeholder asset, not the real photo. Inspect live's DOM for the actual `<img src=…>` or CSS `background-image: url(…)` — sometimes the live page uses a different (responsive) variant than the one referenced from naive scraping.
- **Helper + first call site in the same Convex push** — under heavy load Convex can deploy the call-site before the helper. For cron-fed code-paths, split the PR.

## Useful related skills

- [`synatra-cms`](../synatra-cms/SKILL.md) — low-level CMS HTTP API reference (sites, pages, blocks, themes, assets, manifests, publish queue). Used internally by every script above.
- [`synatra-capture`](../synatra-capture/SKILL.md) — write durable session captures back into Synatra's shared context layer when a theme build produces decisions or non-obvious findings worth keeping.
