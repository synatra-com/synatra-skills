/**
 * seed-to-payload — convert a CMS content seed manifest (the shape in
 * scripts/cms/seeds/*.ts) into the CmsExportPayload bundle the local render
 * worker / theme `draftPage` expects (mirrors apps/cms-renderer/src/lib/siteExport.ts).
 *
 * Deterministic synthetic ids (page-<slug>, <pageId>-s<n>, <pageId>-b<n>) so a
 * re-run produces a byte-stable payload — important for caching + diffing.
 */

export function seedToPayload(manifest, { tenantId = "local", siteSlug } = {}) {
  const slug = siteSlug ?? slugify(manifest.siteName ?? "site");
  const pages = [];
  const blocks = [];
  const sections = [];

  const seenSlugs = new Set();
  let homepageCount = 0;
  for (const p of manifest.pages ?? []) {
    if (p.isHomepage === true && ++homepageCount > 1) {
      throw new Error("Seed has more than one isHomepage page — exactly one page may be the homepage.");
    }
    const pSlug = p.slug ?? slugify(p.title);
    if (!pSlug) throw new Error(`Page "${p.title ?? "(untitled)"}" has no usable slug or title.`);
    if (seenSlugs.has(pSlug)) {
      throw new Error(`Duplicate page slug "${pSlug}" in seed — page slugs must be unique (ids/output paths collide otherwise).`);
    }
    seenSlugs.add(pSlug);
    const pageId = `page-${pSlug}`;
    pages.push({
      id: pageId,
      slug: pSlug,
      title: p.title ?? p.slug ?? "Untitled",
      description: p.description,
      status: p.status ?? "published",
      isHomepage: p.isHomepage === true,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      seoImage: p.seoImage,
    });

    let order = 0;
    // Ungrouped page-level blocks render first (matches the platform).
    for (const b of p.blocks ?? []) {
      blocks.push(mkBlock(pageId, undefined, order++, b));
    }
    // Then each section becomes a band; its blocks carry the section id.
    let sIdx = 0;
    for (const sec of p.sections ?? []) {
      const sectionId = `${pageId}-s${sIdx}`;
      sections.push({
        id: sectionId,
        pageId,
        displayOrder: sIdx,
        layout: sec.layout,
      });
      for (const b of sec.blocks ?? []) {
        blocks.push(mkBlock(pageId, sectionId, order++, b));
      }
      sIdx++;
    }
  }

  return {
    releaseId: "local",
    tenantId,
    environment: "preview",
    targetUrl: "http://localhost",
    // Informational only. The render worker reads the authoritative themeSlug
    // from the theme dir's cms-theme.manifest.json (the compiler validates it).
    themeSlug: manifest.themeSlug,
    site: {
      id: `site-${slug}`,
      tenantId,
      slug,
      name: manifest.siteName ?? slug,
      seoTitle: manifest.seoTitle,
      seoDescription: manifest.seoDescription,
      seoImage: manifest.seoImage,
      brandSettings: manifest.brandSettings ?? {},
      themeSettings: manifest.themeSettings ?? {},
    },
    pages,
    blocks,
    sections,
    navigation: [],
    assets: [],
    layoutDefaults: {},
  };
}

function mkBlock(pageId, sectionId, order, b) {
  return {
    id: `${pageId}-b${order}`,
    pageId,
    type: b.type,
    displayOrder: order,
    data: b.data ?? {},
    sectionId,
  };
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
