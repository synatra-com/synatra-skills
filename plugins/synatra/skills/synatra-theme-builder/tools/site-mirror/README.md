# site-mirror

A multi-layered tool that mirrors a live site onto a **pixel-perfect Synatra CMS
Astro theme** by *generating real reusable components* (not HTML dumps),
**building the Astro locally**, proving it matches the original with three
comparison signals, and only then uploading.

> Status: **foundation built & validated** (local render harness + pixel
> compare). Generative stages (capture → componentize → repair) are specified
> below and scaffolded. This is the Option-C (hybrid) architecture.

## Why it exists

The manual `synatra-theme-builder` flow works but is hand-driven: a human reads
the source, writes components, and eyeballs parity. `site-mirror` automates the
loop and adds the missing pieces — *component generation*, a *fully-local build*,
and *true pixel diffing* — so the output is provably pixel-perfect before it ever
touches a workspace.

## The three styles it fuses (+ pixel diff)

| Style | Reused from | Role here |
|---|---|---|
| Computed-style / geometry diff | `scripts/cms/visual-parity.ts` | Gate B — *why* pixels differ (font/padding/rect), per selector |
| DOM/HTML capture | `lachlan-synatra-site-transition-lab` philosophy | Capture stage — never lose content |
| Bundle/class extraction → bespoke components | the manual starter-theme build | Componentizer — real Astro components |
| **Pixel diff** (pixelmatch + region clustering) | *new (`lib/compare.mjs`)* | Gate C — ground truth + *where* on screen |

## Pipeline (5 stages)

```
1 Capture ─▶ 2 Componentize ─▶ 3 Local build ─▶ 4 Compare (3 gates) ─▶ 5 Upload
   (Playwright)   (Option C)       (no Convex)      A build  B style  C pixel    (sync-theme,
                                                                        │          preview only)
                                                          repair ◀──────┘ (failing regions only)
```

### Stage 3 — Local build harness ✅ (the linchpin, built & validated)

`render-worker.mjs` (in this tool dir) renders a theme + content
manifest to static HTML **entirely locally, no Convex**, by reusing the exact
production path:

- `compileThemeSource()` (the *same* compile `sync-theme` / the renderer run) —
  packageHash is just `sha256(zip)`, `sharedBundleDir` points at the vendored
  platform `_shared` snapshot.
- extract + `import()` the compiled `runtime.mjs`.
- `AstroContainer.renderToString(runtime.draftPage, { props: { bundle } })` per
  page — the same `draftPage` wrapper the published site uses (`mode: "publish"`).

It resolves `astro` from the tool's own `node_modules` (matching the version the
compiled runtime externalizes) and runs the compile under `./.work`. Driven by
`lib/seed-to-payload.mjs` (seed → `CmsExportPayload`). Validated: compiles +
renders all 6 `circeaura` pages locally and **standalone** (only the vendored
bundle + tool deps), byte-faithful (gradient, CSS, images, fonts).

### Stage 4 — Compare ✅ (built & validated)

`lib/compare.mjs` serves the local output over HTTP (so root-relative `/images/*`
and theme CSS resolve), screenshots ours vs the live source at a fixed viewport,
runs **pixelmatch**, and **clusters differing pixels into bounding-box regions**
so repair can target the exact band/component.

- Gate A: render produced HTML (implicit).
- Gate B: `visual-parity.ts` computed-style/rect diff from a selector manifest.
- Gate C: pixelmatch ratio + regions.

**Finding from validating against `circeaura` (measured, not assumed):**
full-page pixelmatch reports 3.6–10% even though the gradient/layout/colour
match cleanly and the pages look identical. The heatmap shows the diff is
**text-glyph edges + a vertically-shifted footer** — i.e. **cumulative vertical
drift**: the theme's cards are ~8px taller than the source's, which accumulates
and pushes every band below out of alignment. The 9-selector computed-style
check (Gate B) never caught this; the pixel gate did. So the tool's real value
is confirmed: it surfaces sub-visual divergence the spot-check misses.

Two corollaries, both validated:
- A 4× **downscale** (`structuralDiffPng`) does **not** fix this — it *amplifies*
  text-misalignment (averaging "text vs shifted-text" blocks differ more), so the
  structural % came out *higher* (5.6 vs 4.6 on home). Downscale only helps pure
  AA, not positional drift.
- The correct metric is **per-band anchored comparison**: extract each band's
  bounding box on both sides and diff each band aligned to its own top, so a band
  that is merely shifted scores ~0 while a band with wrong content scores high.
  This is the next Gate-C refinement (it also needs the source-side segmentation
  the Capture stage produces). The region clusters already localize the drift.

### The four verification gates (structure-first) ✅ built

The per-band refinement above is now realized as four runnable gates. Run them
in order — each is more deterministic than the pixel diff that ends the chain,
so a failure is caught by the cheapest gate that can prove it:

| Gate | Command | Level | What it proves |
|---|---|---|---|
| **parity** | `cli.mjs parity` | STRUCTURE + CSS | Auto-decomposes both pages into bands, aligns them **semantically** (Needleman–Wunsch over robust feature vectors), then gates on *right-chunks-in-order* + per-band heading CSS/geometry. Deliberately **ignores ids, auto-generated classes** (Webflow `w-*`, Astro cids), **numbering, exact copy, and framework wrapper noise** — only **hierarchy + CSS** count. The automated entry point; needs no hand-authored selectors. |
| **styles** | `cli.mjs styles` | STYLES | Computed-style + geometry diff per **worklist selector pair** (the `--manifest` chunk-map). Precise where the ours↔live mapping is already known. |
| **behaviors** | `cli.mjs behaviors` | INTERACTIONS | Drives real hover / click / keyboard / scroll with Playwright and asserts on resulting state (mega-menu hover-travel, plain-link items, click-outside close, scroll-shrink, slider nav, video modal) — the interaction surface a static diff can't see. |
| **verify** | `cli.mjs verify` | PIXELS | Full-page pixelmatch vs live. **Confirmatory only** — the full-page % is dominated by cumulative vertical drift + text-AA, so it is the *last* word, not the gate you tune against. |

Determinism is shared across the browser-driven gates: each context is created
with `reducedMotion:"reduce"` plus an injected `*{transition:none;animation:none}`,
and every assertion **polls until a condition holds** rather than sleeping a fixed
time — so a slow ResizeObserver or reveal-on-scroll can't flake the result.

The `--manifest` worklist is the per-page **chunk-map**:
`{ pages: { <key>: { path, bands: [{ ours, theirs, ... }] } } }`. `parity` reads
the page path from it and decomposes automatically; `styles` reads the explicit
per-band `ours`/`theirs` selectors. `--reference` defaults to the live source and
is overridable, so the gates are theme-agnostic (no machine paths baked in).

### Stages 1, 2, 5 — Capture / Componentize / Repair / Upload (specified)

- **Capture** (`lib/capture.mjs`): per page + breakpoint, dump the DOM tree +
  per-node computed styles + screenshots; for SPA sources, also extract copy +
  Tailwind classes from the JS bundle (the cleanest design spec — proven during
  the manual circeaura build).
- **Componentize** (`lib/componentize.mjs`): cluster repeated DOM subtrees (the 6
  identical cards → one `Card` component + props/variants), lift text/icons/links
  into seed fields, convert Tailwind classes → scoped CSS, emit a theme workspace
  at `~/code/themes/<slug>` (or another requested output dir) plus
  `scripts/cms/seeds/<slug>.ts`. Deterministic first pass.
- **Repair** (`lib/repair.mjs`): the Option-C agent loop — feed each failing
  Gate-C region (source crop + Gate-B style diff for that band) to an LLM for
  *component-scoped* fixes, rebuild via Stage 3, re-diff that band, regression-guard
  so a fix can't worsen another band. Loop until under threshold or N iterations.
- **Upload**: reuse `scripts/cms/sync-theme.ts` + `apply-site-seed.ts`. **Preview
  channel only**, and for a site already bound to another theme, the re-theme
  sequence from `synatra-theme-builder` §4b (delete pages → PATCH themeId → seed).

## Running outside the circeaura repo (portability)

This tool is **self-contained**: it carries everything the local-render harness
needs as a committed `vendor/` snapshot, so it runs anywhere with `bun install`.
It is **not** a circeaura workspace member (root globs are `apps/*`, `packages/*`,
`shared-config/*`, `tools/*`); it has its own `node_modules` + `bun.lock`.

```
skills/synatra-theme-builder/tools/site-mirror/
  package.json            # own deps: astro@5.18, jszip, playwright, pixelmatch, pngjs
  cli.mjs  lib/*.mjs  render-worker.mjs
  sync-vendor.sh          # refresh vendor/* from an in-repo checkout
  vendor/
    cms-theme-compile.mjs  # bundled @circeaura/cms-theme-compile (@shared/types + zod inlined)
    _shared/               # snapshot of platform repo-themes/_shared (standard blocks)
    PROVENANCE.json
```

- The render worker resolves `astro` from the tool's *own* `node_modules` and
  runs the compile sub-build under `./.work`, so it never reaches into the repo.
- The only repo-local pieces are vendored. Refresh them from a checkout with
  `./sync-vendor.sh [REPO_ROOT]` when the platform compile or `_shared` change
  (it bundles the compile package + copies `_shared`; provenance recorded).
- Upload (when built) targets the `synatra-cms` HTTP API + `assistant-workspaces.json`,
  both already repo-independent.
- `--theme` / `--seed` point at the content being mirrored (anywhere on disk),
  not at the repo.

## Usage — the four gates (structure-first)

```bash
cd skills/synatra-theme-builder/tools/site-mirror
bun install                      # first time, or after copying the tool elsewhere
bunx playwright install chromium # one-time: the tool's own browser

# 1. Structure + CSS — the automated entry point (no hand-authored selectors)
bun cli.mjs parity    --theme <theme-dir> --seed <seed.ts> --manifest <worklist.json> [--page <key>]

# 2. Computed-style + geometry per worklist selector pair
bun cli.mjs styles    --theme <theme-dir> --seed <seed.ts> --manifest <worklist.json> [--page <key>]

# 3. Hover / click / keyboard / scroll assertions
bun cli.mjs behaviors --theme <theme-dir> --seed <seed.ts>

# 4. Full-page pixel diff vs live (confirmatory; drift-dominated)
bun cli.mjs verify    --theme <theme-dir> --seed <seed.ts> --reference <url> [--width 1440]
```

`--reference` defaults to the live SpiderGroup source for `parity`/`styles`;
pass `--reference <url>` to aim any gate at a different site. Output lands under
`tmp/site-mirror/<gate>` (git-ignored) unless `--out` is given.

## Files (all under `skills/synatra-theme-builder/tools/site-mirror/`)

| Path | Stage | Status |
|---|---|---|
| `render-worker.mjs` | 3 local render worker | ✅ |
| `lib/seed-to-payload.mjs` | 3 seed → payload | ✅ |
| `lib/compare.mjs` | 4 pixel compare + regions (reduced-motion + step-scroll) | ✅ |
| `parity.mjs` | gate: structure + CSS (auto-decompose + semantic align) | ✅ |
| `styles.mjs` | gate: computed-style + geometry per selector pair | ✅ |
| `behaviors.mjs` | gate: hover/click/keyboard/scroll assertions + `renderTheme()` | ✅ |
| `quick.mjs` / `perband.mjs` | dev helpers: single-page + per-band anchored shots | ✅ |
| `cli.mjs` | orchestrator (parity · styles · behaviors · verify) | ✅ |
| `sync-vendor.sh` + `vendor/` | portability snapshot | ✅ |
| `lib/capture.mjs` | 1 capture | ▢ specified |
| `lib/componentize.mjs` | 2 componentizer | ▢ specified |
| `lib/repair.mjs` | 4→2 repair loop | ▢ specified |

## Guardrails

Preview channel only — never `--publish production`. Local build/compare needs
no Convex; only the final upload touches a workspace. Tool deps are pure-JS
(`pixelmatch`, `pngjs`) + `astro` + `playwright`.
