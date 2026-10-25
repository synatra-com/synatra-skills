/**
 * Canvas-owned scalar copy on reserved standard blocks (CMS block data contract §8.1).
 *
 * These five fields are edited inline on the preview canvas via `<CmsText>` in
 * the platform `StandardBlocks.astro`. The inspector must therefore NOT offer a
 * second control for a field the canvas is already rendering — the canvas write
 * is a server-side field merge while the bespoke panel controls write `data`
 * wholesale, so two live controls means the panel can carry a stale copy.
 *
 * But hiding unconditionally is worse than the duplication: an ABSENT field
 * renders no annotation, so there would be nothing to click and no way to add
 * it. Visibility is therefore a function of the DATA, not just the field:
 *
 *   renderable content  -> canvas owns it, hide the panel control
 *   absent / empty      -> nothing on canvas to click, keep the panel control
 *
 * ...and of whether THIS site's canvas can edit the field.
 *
 * `canvasAnnotationsAvailable` means specifically: **the bound compiled-theme
 * iframe artifact carries these `<CmsText>` annotations**. It is false for every
 * pre-v4 artifact, because those bundles predate the annotation adoption.
 *
 * It does NOT mean "there is no canvas editing anywhere". Package-less and
 * themeless sites render the designer canvas in React, where `CanvasEditable`
 * already provides inline editing (see `CmsHeroBlock.tsx`). Those sites simply
 * do not go through this iframe path. The flag exists so we never hide a panel
 * control for a COMPILED-THEME site whose artifact cannot yet be edited inline.
 *
 * SINGLE SOURCE: this file lives inside `standard-blocks/`, which the compiler
 * copies wholesale into `_platform/`. The platform renderer imports it as
 * `./lib/canvasFields` and the web inspector imports this same file, so the
 * renderer's rules and the panel's visibility rules cannot drift apart.
 */

/** Scalar keys the canvas owns, per reserved block type. Array items are NOT here. */
export const CMS_CANVAS_OWNED_FIELDS: Readonly<Record<string, readonly string[]>> = {
  hero: ["eyebrow", "headline", "subheadline"],
  cta: ["headline", "body"],
};

export interface CmsCanvasFieldContent {
  /** The text the canvas renders for this field (may come from a legacy alias). */
  value: string;
  /** Does the canvas render something clickable for this field right now? */
  renders: boolean;
}

const asString = (value: unknown): string | null =>
  typeof value === "string" ? value : null;

/**
 * Resolve what the canvas renders for a canvas-owned field.
 *
 * MIRRORS `repo-themes/_shared/standard-blocks/StandardBlocks.astro`. The CTA
 * `body` rule is property/type-based, NOT truthiness, and the distinction is
 * load-bearing:
 *
 *   - `body` absent or non-string -> fall back to legacy `description`
 *   - `body: ""`                  -> an EXPLICIT clear; do NOT fall back,
 *                                    otherwise clearing the field inline would
 *                                    resurrect legacy `description` text
 *
 * (The bespoke panel control used to use `body || description`, which had
 * exactly that truthiness bug; CMS block data contract §8.1 defines it with this resolver, so
 * the panel and the renderer now agree by construction.)
 */
export function resolveCmsCanvasFieldContent(
  blockType: string,
  fieldKey: string,
  data: Record<string, unknown> | undefined | null,
): CmsCanvasFieldContent {
  const source = data ?? {};

  if (blockType === "cta" && fieldKey === "body") {
    const own = asString(source.body);
    const value = own !== null ? own : (asString(source.description) ?? "");
    return { value, renders: value.length > 0 };
  }

  const value = asString(source[fieldKey]) ?? "";
  return { value, renders: value.length > 0 };
}

/**
 * Should the inspector hide its bespoke control for this field?
 *
 * True only when the canvas both CAN edit it (annotated artifact) and IS
 * rendering something to click. Fail-open: when annotations are unavailable the
 * panel keeps the control, because a field with no surface at all is the worse
 * failure.
 */
export function isCmsCanvasOwnedFieldHiddenFromInspector(args: {
  blockType: string;
  fieldKey: string;
  data: Record<string, unknown> | undefined | null;
  canvasAnnotationsAvailable: boolean;
}): boolean {
  if (!args.canvasAnnotationsAvailable) return false;
  const owned = CMS_CANVAS_OWNED_FIELDS[args.blockType];
  if (!owned || !owned.includes(args.fieldKey)) return false;
  return resolveCmsCanvasFieldContent(args.blockType, args.fieldKey, args.data)
    .renders;
}
