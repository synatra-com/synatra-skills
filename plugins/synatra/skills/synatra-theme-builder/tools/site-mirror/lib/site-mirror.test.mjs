import { test, expect } from "bun:test";
import { pagePathFor } from "./page-path.mjs";
import { seedToPayload } from "./seed-to-payload.mjs";
import { clusterRegions } from "./compare.mjs";

// ── pagePathFor ──────────────────────────────────────────────────────────
test("pagePathFor: homepage + home/index slugs map to /", () => {
  expect(pagePathFor({ isHomepage: true, slug: "anything" })).toBe("/");
  expect(pagePathFor({ slug: "home" })).toBe("/");
  expect(pagePathFor({ slug: "index" })).toBe("/");
  expect(pagePathFor({ slug: "features" })).toBe("/features");
});

// ── seedToPayload ────────────────────────────────────────────────────────
const manifest = {
  siteName: "Demo",
  themeSettings: { headerLinks: [] },
  brandSettings: { primaryColor: "#000" },
  pages: [
    { slug: "home", title: "Home", isHomepage: true, blocks: [{ type: "caHero", data: { h: 1 } }] },
    {
      slug: "about",
      title: "About",
      sections: [{ layout: { maxWidth: 0 }, blocks: [{ type: "caAbout", data: {} }, { type: "caProse", data: {} }] }],
    },
  ],
};

test("seedToPayload: deterministic ids + page/block/section wiring", () => {
  const p = seedToPayload(manifest, { siteSlug: "demo" });
  expect(p.pages.map((x) => x.id)).toEqual(["page-home", "page-about"]);
  expect(p.pages[0].isHomepage).toBe(true);

  // home: one ungrouped block, no section
  const homeBlocks = p.blocks.filter((b) => b.pageId === "page-home");
  expect(homeBlocks).toHaveLength(1);
  expect(homeBlocks[0].sectionId).toBeUndefined();
  expect(homeBlocks[0].id).toBe("page-home-b0");

  // about: one section with two blocks, monotonic displayOrder, carrying sectionId
  const aboutSection = p.sections.find((s) => s.pageId === "page-about");
  expect(aboutSection.id).toBe("page-about-s0");
  const aboutBlocks = p.blocks.filter((b) => b.pageId === "page-about");
  expect(aboutBlocks.map((b) => b.displayOrder)).toEqual([0, 1]);
  expect(aboutBlocks.every((b) => b.sectionId === "page-about-s0")).toBe(true);
});

test("seedToPayload: re-run is byte-stable (deterministic)", () => {
  expect(JSON.stringify(seedToPayload(manifest, { siteSlug: "demo" }))).toBe(
    JSON.stringify(seedToPayload(manifest, { siteSlug: "demo" })),
  );
});

test("seedToPayload: themeSlug comes from manifest only (undefined when absent)", () => {
  expect(seedToPayload(manifest, { siteSlug: "demo" }).themeSlug).toBeUndefined();
  expect(seedToPayload({ ...manifest, themeSlug: "acme" }).themeSlug).toBe("acme");
});

test("seedToPayload: throws on duplicate page slug", () => {
  const dup = { pages: [{ slug: "x", title: "X" }, { slug: "x", title: "X2" }] };
  expect(() => seedToPayload(dup)).toThrow(/Duplicate page slug "x"/);
});

test("seedToPayload: throws on more than one homepage", () => {
  const two = { pages: [{ slug: "a", title: "A", isHomepage: true }, { slug: "b", title: "B", isHomepage: true }] };
  expect(() => seedToPayload(two)).toThrow(/more than one isHomepage/);
});

// ── clusterRegions ───────────────────────────────────────────────────────
test("clusterRegions: a red block becomes one bounding-box region", () => {
  const W = 96, H = 96;
  const buf = new Uint8Array(W * H * 4);
  // background opaque grey (not flagged); a 24×24 red square at (24,24)
  for (let i = 0; i < W * H; i++) {
    buf[i * 4] = 200; buf[i * 4 + 1] = 200; buf[i * 4 + 2] = 200; buf[i * 4 + 3] = 255;
  }
  for (let y = 24; y < 48; y++) {
    for (let x = 24; x < 48; x++) {
      const i = (W * y + x) * 4;
      buf[i] = 255; buf[i + 1] = 0; buf[i + 2] = 0; buf[i + 3] = 255;
    }
  }
  const regions = clusterRegions(buf, W, H, 24);
  expect(regions.length).toBe(1);
  expect(regions[0].x).toBe(24);
  expect(regions[0].y).toBe(24);
  expect(regions[0].w).toBe(24);
  expect(regions[0].h).toBe(24);
});

test("clusterRegions: no diff → no regions", () => {
  const buf = new Uint8Array(48 * 48 * 4).fill(255);
  expect(clusterRegions(buf, 48, 48, 24)).toHaveLength(0);
});
