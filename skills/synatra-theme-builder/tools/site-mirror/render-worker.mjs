#!/usr/bin/env node
/**
 * site-mirror local render worker.
 *
 * Renders a CMS theme + content manifest to static HTML *entirely locally* —
 * no Convex, no upload — by reusing the exact production path:
 *   compileThemeSource()  (same compile the renderer/sync-theme runs)
 *     → extract + import the compiled runtime.mjs
 *     → AstroContainer.renderToString(runtime.draftPage, { bundle })  (the same
 *       draftPage wrapper the published site uses)
 *
 * Runs from THIS tool dir so its bare imports resolve the tool's own `astro`
 * (5.x) — the same one the compiled runtime externalizes, so the runtime's
 * `import("astro/...")` shares the container's astro instance.
 *
 * Usage:
 *   bun render-worker.mjs --in <payload.json> --out <dir>
 *
 * payload.json: { themeDir, sharedDir?, payload: <CmsExportPayload> }
 * where CmsExportPayload mirrors apps/cms-renderer/src/lib/siteExport.ts.
 */
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, writeFile, cp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import JSZip from "jszip";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { compileThemeSource } from "./vendor/cms-theme-compile.mjs";
import { pagePathFor } from "./lib/page-path.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COMPILED_MANIFEST_NAME = "cms-theme.compiled.manifest.json";
const HOST_ASTRO_VERSION = "5.18.1";
// The vendored standard-blocks bundle — default shared dir for standalone runs.
const VENDOR_SHARED = path.join(HERE, "vendor", "_shared");
// Keep the compile work + extracted runtime UNDER the tool dir so the compiled
// runtime.mjs (which externalizes `astro`) resolves THIS tool's astro via
// upward node_modules lookup — not the os tmpdir, where it would fail.
const WORK_DIR = path.join(HERE, ".work");

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}
const log = (m) => process.stderr.write(`[site-mirror-render] ${m}\n`);

// ── 1. zip the theme source dir (files at zip root), like sync-theme but
//       leaving _shared out — we pass it via sharedBundleDir instead.
async function zipThemeDir(themeDir) {
  const zip = new JSZip();
  const SKIP = new Set(["node_modules", ".astro", "dist", ".git"]);
  async function walk(absDir, relDir) {
    for (const entry of await readdir(absDir, { withFileTypes: true })) {
      if (SKIP.has(entry.name)) continue;
      const abs = path.join(absDir, entry.name);
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(abs, rel);
      else zip.file(rel, await readFile(abs));
    }
  }
  await walk(themeDir, "");
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

// ── 2. extract + import the compiled runtime (mirrors themes/loader.ts).
async function loadRuntime(compiledZip) {
  const zip = await JSZip.loadAsync(compiledZip);
  const manifestEntry = zip.file(COMPILED_MANIFEST_NAME);
  if (!manifestEntry) throw new Error("compiled manifest missing from zip");
  const manifest = JSON.parse(await manifestEntry.async("string"));
  await mkdir(WORK_DIR, { recursive: true });
  const cacheDir = await mkdtemp(path.join(WORK_DIR, "rt-"));
  for (const [name, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    const target = path.join(cacheDir, name);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, await entry.async("nodebuffer"));
  }
  const entryPath = path.join(cacheDir, manifest.runtimeEntry);
  const mod = await import(pathToFileURL(entryPath).href);
  const exp = manifest.runtimeExports;
  const stylesheetFiles = await findCss(path.join(cacheDir, "dist"));
  return {
    draftPage: mod[exp.draftPage],
    cacheDir,
    publicDir: path.join(cacheDir, manifest.publicDir),
    stylesheetFiles,
    supportedBlockTypes: manifest.supportedBlockTypes ?? [],
  };
}

async function findCss(dir) {
  const out = [];
  async function walk(d) {
    if (!existsSync(d)) return;
    for (const e of await readdir(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) await walk(p);
      else if (e.name.endsWith(".css")) out.push(p);
    }
  }
  await walk(dir);
  return out.sort();
}

// ── 3. The compiler validates the supplied themeSlug against the theme's own
//       cms-theme.manifest.json (`expectedThemeSlug`) and hard-fails on a
//       mismatch — so the slug MUST come from that manifest, never from the
//       site name or the dir basename (which can legitimately differ).
async function readThemeSlug(themeDir) {
  try {
    const m = JSON.parse(await readFile(path.join(themeDir, "cms-theme.manifest.json"), "utf8"));
    if (typeof m.themeSlug === "string" && m.themeSlug) return m.themeSlug;
  } catch {
    /* fall through to basename */
  }
  return path.basename(themeDir);
}

async function main() {
  const inPath = arg("--in");
  const outDir = path.resolve(arg("--out", "site-mirror-out"));
  if (!inPath) throw new Error("--in <payload.json> required");

  const job = JSON.parse(await readFile(inPath, "utf8"));
  const themeDir = path.resolve(job.themeDir);
  const sharedDir = path.resolve(job.sharedDir ?? VENDOR_SHARED);
  const payload = job.payload;
  const themeSlug = await readThemeSlug(themeDir);

  // Clear prior compile work + extracted runtimes so `.work` stays bounded.
  await rm(WORK_DIR, { recursive: true, force: true });

  log(`compiling theme ${themeSlug} from ${themeDir}`);
  const sourceBuffer = await zipThemeDir(themeDir);
  const packageHash = `sha256:${createHash("sha256").update(sourceBuffer).digest("hex")}`;
  await mkdir(WORK_DIR, { recursive: true });
  const compiled = await compileThemeSource({
    sourceBuffer,
    themeId: "local",
    themeSlug,
    packageHash,
    contentType: "application/zip",
    sharedBundleDir: sharedDir,
    astroVersion: HOST_ASTRO_VERSION,
    // Run the vite/astro sub-build under the tool dir so it resolves the tool's
    // own astro (upward node_modules lookup), making the tool repo-independent.
    workRootBase: WORK_DIR,
  });
  log(`compiled ok (${compiled.fileCount} files, ${(compiled.sizeBytes / 1024) | 0}KB)`);

  const rt = await loadRuntime(compiled.compiledZip);
  const css = (
    await Promise.all(rt.stylesheetFiles.map((p) => readFile(p, "utf8").catch(() => "")))
  ).join("\n");

  const container = await AstroContainer.create();
  await mkdir(outDir, { recursive: true });

  // Copy the theme's public/ FIRST so /images/* resolve, then write pages on
  // top — a rendered page always wins over a same-named public/ file.
  if (existsSync(rt.publicDir)) {
    await cp(rt.publicDir, outDir, { recursive: true });
  }

  const navigation = payload.pages
    .filter((p) => !p.isHomepage)
    .map((p, i) => ({ title: p.title, slug: p.slug, fullPath: `/${p.slug}`, displayOrder: i }));

  const rendered = [];
  for (const page of payload.pages) {
    const pagePath = pagePathFor(page);
    let html = await container.renderToString(rt.draftPage, {
      props: {
        mode: "publish",
        bundle: {
          tenantId: payload.tenantId ?? "local",
          targetUrl: payload.targetUrl ?? "http://localhost",
          publicApiOrigin: payload.publicApiOrigin,
          site: payload.site,
          page,
          pagePath,
          blocks: payload.blocks.filter((b) => b.pageId === page.id),
          sections: (payload.sections ?? []).filter((s) => s.pageId === page.id),
          navigation,
          layoutDefaults: payload.layoutDefaults,
        },
      },
      partial: false,
    });
    // Function replacement avoids String.replace interpreting `$&`/`$1`/`$$`
    // sequences that can appear in compiled CSS.
    if (css.trim()) html = html.replace("</head>", () => `<style data-cms-theme-css>${css}</style></head>`);

    const fileDir = pagePath === "/" ? outDir : path.join(outDir, pagePath.replace(/^\//, ""));
    await mkdir(fileDir, { recursive: true });
    await writeFile(path.join(fileDir, "index.html"), html);
    rendered.push(pagePath);
  }

  log(`wrote ${rendered.length} pages → ${outDir}`);
  process.stdout.write(JSON.stringify({ ok: true, outDir, pages: rendered }) + "\n");
}

main().catch((err) => {
  process.stderr.write(`[site-mirror-render] FAILED: ${err?.stack || err}\n`);
  process.exit(1);
});
