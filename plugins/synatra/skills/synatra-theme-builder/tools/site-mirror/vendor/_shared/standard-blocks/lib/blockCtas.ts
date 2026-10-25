/**
 * Dependency-free CTA read model for the platform standard blocks.
 *
 * WHY THIS FILE EXISTS: a theme package is compiled in isolation — its
 * `bun install` runs in an extracted directory with only the theme's own
 * dependencies — so `@shared/types` cannot be resolved from inside a theme.
 * `_shared/` is copied in at compile time, which makes it the only way to give
 * the theme renderer the platform's CTA logic.
 *
 * IT IS THEREFORE A MIRROR of
 * `shared-config/types/src/products/synatra/cmsBlockReadNormalizer.ts`, which
 * remains the canonical source. Plan §5 permits a mirror ONLY when gated by
 * shared fixture conformance tests: `__tests__/blockCtas.conformance.test.ts`
 * runs the shared `CMS_BLOCK_CTA_FIXTURES` through BOTH implementations and
 * fails on any divergence. Change the canonical file first, then mirror here.
 */

export type CmsBlockCtaVariant = "primary" | "secondary" | "link";

export interface CmsBlockCta {
  label: string;
  href: string;
  variant: CmsBlockCtaVariant;
}

const CTA_ARRAY_BLOCK_TYPES = ["hero", "cta"] as const;
const VARIANTS: ReadonlySet<string> = new Set(["primary", "secondary", "link"]);

function isCtaArrayBlockType(type: string): boolean {
  return (CTA_ARRAY_BLOCK_TYPES as readonly string[]).includes(type);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Renderable iff the label has non-whitespace content; href never gates it. */
export function isRenderableCta(label: unknown): boolean {
  return asString(label).trim().length > 0;
}

function resolveCtaHref(value: unknown): string {
  const href = asString(value).trim();
  return href.length > 0 ? href : "#";
}

function resolveVariant(value: unknown, index: number): CmsBlockCtaVariant {
  const variant = asString(value);
  if (VARIANTS.has(variant)) return variant as CmsBlockCtaVariant;
  return index === 0 ? "primary" : "secondary";
}

function ctasFromLegacyHero(data: Record<string, unknown>): CmsBlockCta[] {
  const out: CmsBlockCta[] = [];
  if (isRenderableCta(data.ctaLabel)) {
    out.push({
      label: asString(data.ctaLabel),
      href: resolveCtaHref(data.ctaHref),
      variant: "primary",
    });
  }
  if (data.secondaryCtaHidden !== true && isRenderableCta(data.secondaryCtaLabel)) {
    out.push({
      label: asString(data.secondaryCtaLabel),
      href: resolveCtaHref(data.secondaryCtaHref),
      variant: "secondary",
    });
  }
  return out;
}

function ctasFromLegacyCtaBlock(data: Record<string, unknown>): CmsBlockCta[] {
  const label = isRenderableCta(data.buttonLabel) ? data.buttonLabel : data.ctaLabel;
  if (!isRenderableCta(label)) return [];
  const href =
    asString(data.buttonHref).trim().length > 0 ? data.buttonHref : data.ctaHref;
  return [{ label: asString(label), href: resolveCtaHref(href), variant: "primary" }];
}

/**
 * Canonical CTA list for a block. Precedence is SHAPE-based: a `ctas` array
 * wins even when empty, so an author who deleted every button does not get them
 * back from the legacy flat fields. No version is consulted — that is what lets
 * a theme bundle render both shapes without one being transported to it.
 */
export function readBlockCtas(type: string, data: unknown): CmsBlockCta[] {
  if (!isCtaArrayBlockType(type) || !isPlainObject(data)) return [];

  if (Array.isArray(data.ctas)) {
    return data.ctas
      .filter((item) => isPlainObject(item) && isRenderableCta(item.label))
      .map((item, index) => {
        const cta = item as Record<string, unknown>;
        return {
          label: asString(cta.label),
          href: resolveCtaHref(cta.href),
          variant: resolveVariant(cta.variant, index),
        };
      });
  }

  return type === "hero" ? ctasFromLegacyHero(data) : ctasFromLegacyCtaBlock(data);
}
