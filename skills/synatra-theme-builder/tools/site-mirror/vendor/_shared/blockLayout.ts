/**
 * Self-contained copy of the block-layout cascade for theme builds.
 *
 * Themes are bundled and built in isolation (zipped, no access to the
 * monorepo's `@shared/types`), so this mirrors the canonical
 * `shared-config/types/src/products/synatra/cmsLayout.ts`. The two are
 * kept identical by a drift-guard test in
 * `shared-config/types/tests/cmsLayout.test.ts` that imports this file and
 * asserts matching output. If you change one, change both — the test fails
 * loudly otherwise.
 *
 * Zod-free on purpose: themes don't depend on zod. Only the pure resolver +
 * style builder live here, not the validation schemas.
 */

export const CMS_BACKGROUND_POSITIONS = [
  "TOP_LEFT",
  "TOP_CENTER",
  "TOP_RIGHT",
  "MIDDLE_LEFT",
  "MIDDLE_CENTER",
  "MIDDLE_RIGHT",
  "BOTTOM_LEFT",
  "BOTTOM_CENTER",
  "BOTTOM_RIGHT",
] as const;

export const CMS_BACKGROUND_SIZES = ["cover", "contain", "auto"] as const;
export const CMS_VERTICAL_ALIGNMENTS = [
  "TOP",
  "MIDDLE",
  "BOTTOM",
  "SPACE_BETWEEN",
] as const;

export interface CmsBlockLayout {
  maxWidth?: number;
  padding?: { top?: number; bottom?: number; left?: number; right?: number };
  margin?: { top?: number; bottom?: number };
  verticalAlignment?: (typeof CMS_VERTICAL_ALIGNMENTS)[number];
  minHeight?: number;
  background?: {
    color?: string;
    image?: {
      url: string;
      assetId?: string;
      backgroundPosition?: (typeof CMS_BACKGROUND_POSITIONS)[number];
      backgroundSize?: (typeof CMS_BACKGROUND_SIZES)[number];
    };
    video?: { url: string; assetId?: string };
    overlay?: { color: string; opacity?: number };
  };
}

export interface CmsLayoutDefaults {
  paddingTop?: number;
  paddingBottom?: number;
  paddingX?: number;
  maxWidth?: number;
}

export const BLOCK_LAYOUT_FALLBACK = {
  paddingTop: 0,
  paddingBottom: 0,
  paddingX: 0,
  maxWidth: 1280,
} as const;

export interface ResolvedBlockLayout {
  paddingTop: number;
  paddingBottom: number;
  paddingLeft: number;
  paddingRight: number;
  maxWidth: number | null;
  minHeight: number | null;
  verticalAlignment: (typeof CMS_VERTICAL_ALIGNMENTS)[number];
  background: {
    color: string | null;
    image: {
      url: string;
      assetId?: string;
      backgroundPosition: (typeof CMS_BACKGROUND_POSITIONS)[number];
      backgroundSize: (typeof CMS_BACKGROUND_SIZES)[number];
    } | null;
    video: { url: string; assetId?: string } | null;
    overlay: { color: string; opacity: number } | null;
  };
}

function pick<T>(...vals: Array<T | undefined | null>): T | undefined {
  for (const v of vals) {
    if (v !== undefined && v !== null) return v;
  }
  return undefined;
}

export function resolveBlockLayout(
  layout: CmsBlockLayout | undefined | null,
  defaults: CmsLayoutDefaults | undefined | null,
): ResolvedBlockLayout {
  const d = defaults ?? {};
  const l = layout ?? {};

  const paddingTop =
    pick(l.padding?.top, d.paddingTop) ?? BLOCK_LAYOUT_FALLBACK.paddingTop;
  const paddingBottom =
    pick(l.padding?.bottom, d.paddingBottom) ??
    BLOCK_LAYOUT_FALLBACK.paddingBottom;
  const paddingLeft =
    pick(l.padding?.left, d.paddingX) ?? BLOCK_LAYOUT_FALLBACK.paddingX;
  const paddingRight =
    pick(l.padding?.right, d.paddingX) ?? BLOCK_LAYOUT_FALLBACK.paddingX;

  const maxWidthRaw =
    pick(l.maxWidth, d.maxWidth) ?? BLOCK_LAYOUT_FALLBACK.maxWidth;
  const maxWidth = maxWidthRaw > 0 ? maxWidthRaw : null;

  const bg = l.background ?? {};
  const image = bg.image
    ? {
        url: bg.image.url,
        assetId: bg.image.assetId,
        backgroundPosition: bg.image.backgroundPosition ?? "MIDDLE_CENTER",
        backgroundSize: bg.image.backgroundSize ?? "cover",
      }
    : null;

  return {
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    maxWidth,
    minHeight: pick(l.minHeight) ?? null,
    verticalAlignment: l.verticalAlignment ?? "TOP",
    background: {
      color: bg.color ?? null,
      image,
      video: bg.video ? { url: bg.video.url, assetId: bg.video.assetId } : null,
      overlay: bg.overlay
        ? { color: bg.overlay.color, opacity: bg.overlay.opacity ?? 0.5 }
        : null,
    },
  };
}

function cssBackgroundPosition(
  pos: (typeof CMS_BACKGROUND_POSITIONS)[number],
): string {
  const [vert, horiz] = pos.split("_");
  const v = vert === "TOP" ? "top" : vert === "BOTTOM" ? "bottom" : "center";
  const h = horiz === "LEFT" ? "left" : horiz === "RIGHT" ? "right" : "center";
  return `${h} ${v}`;
}

const VERTICAL_ALIGN_TO_JUSTIFY: Record<
  (typeof CMS_VERTICAL_ALIGNMENTS)[number],
  string
> = {
  TOP: "flex-start",
  MIDDLE: "center",
  BOTTOM: "flex-end",
  SPACE_BETWEEN: "space-between",
};

export function blockLayoutToCss(resolved: ResolvedBlockLayout): {
  section: Record<string, string>;
  content: Record<string, string>;
  overlay: Record<string, string> | null;
} {
  const section: Record<string, string> = {
    padding: `${resolved.paddingTop}px ${resolved.paddingRight}px ${resolved.paddingBottom}px ${resolved.paddingLeft}px`,
  };

  if (resolved.background.color) {
    section["background-color"] = resolved.background.color;
  }
  if (resolved.background.image) {
    section["background-image"] = `url("${resolved.background.image.url}")`;
    section["background-size"] = resolved.background.image.backgroundSize;
    section["background-position"] = cssBackgroundPosition(
      resolved.background.image.backgroundPosition,
    );
    section["background-repeat"] = "no-repeat";
  }
  if (resolved.background.video || resolved.background.overlay) {
    section.position = "relative";
  }
  if (resolved.background.video) {
    section.overflow = "hidden";
  }
  if (resolved.minHeight !== null) {
    section["min-height"] = `${resolved.minHeight}px`;
    section.display = "flex";
    section["flex-direction"] = "column";
    section["justify-content"] =
      VERTICAL_ALIGN_TO_JUSTIFY[resolved.verticalAlignment];
  }

  const content: Record<string, string> =
    resolved.maxWidth !== null
      ? { "max-width": `${resolved.maxWidth}px`, margin: "0 auto", width: "100%" }
      : { width: "100%" };

  const overlay: Record<string, string> | null = resolved.background.overlay
    ? {
        position: "absolute",
        inset: "0",
        "z-index": "0",
        "background-color": resolved.background.overlay.color,
        opacity: String(resolved.background.overlay.opacity),
        "pointer-events": "none",
      }
    : null;

  return { section, content, overlay };
}

export function styleRecordToString(record: Record<string, string>): string {
  return Object.entries(record)
    .map(([prop, value]) => `${prop}:${value}`)
    .join(";");
}

/**
 * A+ sections: group a page's blocks under their owning section.
 *
 * Each returned group is a full-bleed band. A "real" group is backed by a live
 * `an_cms_sections` row, owns its layout via `section.layout`, and may hold
 * multiple blocks. An "implicit" group wraps a single ungrouped block — a block
 * with no `sectionId`, or whose `sectionId` points at a missing/deleted section
 * (a dangling ref must never make the block vanish from the render). Implicit
 * groups fall back to the block's own `data.layout`, preserving pre-A+ per-block
 * layout behaviour.
 *
 * Ordering merges both kinds on a shared `displayOrder` key: real sections by
 * `section.displayOrder`, implicit blocks by `block.displayOrder`. With no
 * sections this collapses to the legacy flat list (blocks in displayOrder), so
 * existing pages render unchanged. Ties favour the real section, then sort by
 * id for determinism. Callers pass blocks + sections for ONE page.
 *
 * Drift-guarded copy of the canonical `cmsLayout.ts` helper — keep in sync.
 */
export interface CmsSectionLike {
  id: string;
  displayOrder: number;
  layout?: CmsBlockLayout | null;
}

export interface CmsGroupableBlock {
  id: string;
  displayOrder: number;
  sectionId?: string | null;
  data?: { layout?: CmsBlockLayout | null } | null;
}

export interface CmsBlockGroup<
  S extends CmsSectionLike,
  B extends CmsGroupableBlock,
> {
  section: S | null;
  key: string;
  layout: CmsBlockLayout | null;
  blocks: B[];
}

function compareOrderThenId(
  aOrder: number,
  aId: string,
  bOrder: number,
  bId: string,
): number {
  if (aOrder !== bOrder) return aOrder - bOrder;
  return aId < bId ? -1 : aId > bId ? 1 : 0;
}

export function groupBlocksBySection<
  S extends CmsSectionLike,
  B extends CmsGroupableBlock,
>(blocks: readonly B[], sections: readonly S[]): Array<CmsBlockGroup<S, B>> {
  const liveSectionIds = new Set(sections.map((s) => s.id));

  type Entry = {
    order: number;
    isSection: boolean;
    tieId: string;
    group: CmsBlockGroup<S, B>;
  };
  const entries: Entry[] = [];

  for (const section of sections) {
    const owned = blocks
      .filter((b) => b.sectionId != null && b.sectionId === section.id)
      .slice()
      .sort((a, b) => compareOrderThenId(a.displayOrder, a.id, b.displayOrder, b.id));
    entries.push({
      order: section.displayOrder,
      isSection: true,
      tieId: section.id,
      group: {
        section,
        key: `section:${section.id}`,
        layout: section.layout ?? null,
        blocks: owned,
      },
    });
  }

  for (const block of blocks) {
    if (block.sectionId != null && liveSectionIds.has(block.sectionId)) continue;
    entries.push({
      order: block.displayOrder,
      isSection: false,
      tieId: block.id,
      group: {
        section: null,
        key: `block:${block.id}`,
        layout: block.data?.layout ?? null,
        blocks: [block],
      },
    });
  }

  entries.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    if (a.isSection !== b.isSection) return a.isSection ? -1 : 1;
    return a.tieId < b.tieId ? -1 : a.tieId > b.tieId ? 1 : 0;
  });

  return entries.map((e) => e.group);
}
