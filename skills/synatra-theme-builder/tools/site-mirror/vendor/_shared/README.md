# `_shared/` — Standard CMS blocks (shared package)

Themes inherit a baseline set of 13 standard blocks (`hero`, `cta`, `form`,
`image`, `gallery`, `richText`, `featureList`, `testimonial`, `pricing`,
`faq`, `columns`, `divider`, `spacer`) from this directory. Theme authors
only need to ship Astro components for the bespoke blocks their theme
introduces; standard blocks render via
`_shared/standard-blocks/StandardBlocks.astro`.

This matches the "default modules" model used by HubSpot, Webflow, and
Gutenberg: the platform owns the rendering of platform-wide blocks; themes
contribute their own additions and their own styling tokens.

## Layout

```
repo-themes/_shared/
  CmsText.astro             # inline-editable plain-text field helper
  standard-blocks/
    StandardBlocks.astro    # 13-block switch — the shared renderer
    types.ts                # STANDARD_BLOCK_TYPES + type guard
    lib/
      richText.ts           # ProseMirror → HTML helper

~/code/themes/<slug>/      # example external theme workspace
  src/components/
    MarketingBlockRenderer.astro  # imports StandardBlocks via ../../../
```

## Theme contract

A theme's `MarketingBlockRenderer.astro` (or equivalent entry component)
delegates to `<StandardBlocks />` for anything it doesn't render itself:

```astro
---
import StandardBlocks from "../../../_shared/standard-blocks/StandardBlocks.astro";
const { type, data } = Astro.props;
const THEME_OVERRIDES = ["hero"]; // optional — types the theme renders natively
---

{type === "myCustomBlock" && (<section>…</section>)}

<!-- Always delegate at the end; pass `overrides` if the theme overrides any
     standard block to avoid double-rendering. -->
<StandardBlocks type={type} data={data} overrides={THEME_OVERRIDES} />
```

## Deployment requirement

The publisher (`api/src/services/cms/cmsAstroRenderer.service.ts`) resolves
`_shared/` at runtime relative to the theme project directory. Any local
theme workspace that uses standard blocks should either carry a sibling
`_shared/` copy or bundle `_shared/` inside the theme zip. If it doesn't,
the publisher refuses to render pages that use standard blocks (it won't
silently drop them).

For uploaded zip themes, bundling `_shared/` inside the theme root is the
most portable shape because the compile/publish workers can pick it up from
`<projectDir>/_shared/` without relying on a repo checkout.

## Inline-editable text (`CmsText`)

Plain-text fields become editable on the CMS canvas (HubSpot-style) by carrying
`data-cms-field` annotations. Use `CmsText.astro` rather than writing the
attributes by hand, and keep it **inside** the block's styled element so the
theme's scoped CSS still matches:

```astro
---
import CmsText from "../../../_shared/CmsText.astro";
---
<h2 class="sg-x__headline">
  <CmsText field="headline" value={data.headline} fallback="Default copy" />
</h2>
```

Plain text only. Rich text uses the modal editor; images/links/enums and array
(repeater) item fields stay in the inspector. The full contract, the edit-flow
wiring, the "make a new field editable" steps, and the limitations (no dotted
paths yet) are in **`docs/agents/cms-inline-editing.md`** — read it before adding
editable fields.

## Adding a new standard block

1. Add a Zod schema in
   `shared-config/types/src/products/synatra/cms.ts` and register it in
   `cmsStandardBlockSchemas`.
2. Add the block type to `CMS_LEGACY_BLOCK_TYPES` in the same file.
3. Add a `{type === "newBlock" && …}` branch in `StandardBlocks.astro`.
4. Add a contract test in
   `api/src/services/cms/__tests__/cmsAstroRenderer.contract.integration.test.ts`
   asserting that every inspector field reaches the published HTML via a
   unique sentinel string.
