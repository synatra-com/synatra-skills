#!/usr/bin/env bun
/**
 * site-mirror CLI.
 *
 * Working command today: `verify` — render an existing theme + seed *locally*
 * (no Convex) via the Stage-3 harness, then pixel-diff every page against the
 * live reference and write a report + diff heatmaps. This is the
 * build-locally-and-prove-it-matches loop; `generate` (capture→componentize→
 * repair) and `upload` are the next stages (see README).
 */
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { seedToPayload } from "./lib/seed-to-payload.mjs";
import { serveDir, comparePages } from "./lib/compare.mjs";
import { pagePathFor } from "./lib/page-path.mjs";

// Self-contained: the worker + vendored _shared travel with this dir, so the
// tool runs outside the circeaura repo.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const VENDOR_SHARED = path.join(HERE, "vendor", "_shared");

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) out[a.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    else out._.push(a);
  }
  return out;
}

async function loadManifest(seedPath) {
  const mod = await import(pathToFileURL(path.resolve(seedPath)).href);
  if (mod.default) return mod.default;
  const key = Object.keys(mod).find((k) => /SiteContentManifest$/.test(k));
  if (key) return mod[key];
  const obj = Object.values(mod).find((v) => v && typeof v === "object" && Array.isArray(v.pages));
  if (!obj) throw new Error(`No site content manifest export found in ${seedPath}`);
  return obj;
}

function renderLocally(jobPath, outDir) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      "bun",
      [path.join(HERE, "render-worker.mjs"), "--in", jobPath, "--out", outDir],
      { cwd: HERE, stdio: ["ignore", "pipe", "inherit"] },
    );
    let stdout = "";
    proc.stdout.on("data", (d) => (stdout += d));
    // Without this, a spawn failure (e.g. `bun` not on PATH) emits an unhandled
    // 'error' and the promise never settles.
    proc.on("error", reject);
    proc.on("exit", (code) => {
      if (code !== 0) return reject(new Error(`render worker exited ${code}`));
      const last = stdout.trim().split("\n").pop();
      try {
        resolve(JSON.parse(last));
      } catch {
        reject(new Error(`render worker produced no JSON result (last stdout line: ${JSON.stringify(last)})`));
      }
    });
  });
}

async function cmdVerify(args) {
  for (const req of ["theme", "seed", "reference"]) {
    if (typeof args[req] !== "string") throw new Error(`missing required --${req} <value>`);
  }
  const themeDir = path.resolve(args.theme);
  const seedPath = path.resolve(args.seed);
  const reference = String(args.reference).replace(/\/+$/, "");
  const outDir = path.resolve(typeof args.out === "string" ? args.out : "tmp/site-mirror/out");
  const width = Number.isFinite(Number(args.width)) ? Number(args.width) : 1440;
  const slug = typeof args.slug === "string" ? args.slug : path.basename(themeDir);

  const manifest = await loadManifest(seedPath);
  const payload = seedToPayload(manifest, { siteSlug: slug });
  const job = { themeDir, sharedDir: VENDOR_SHARED, payload };

  await mkdir(outDir, { recursive: true });
  const renderOut = path.join(outDir, "site");
  const jobPath = path.join(outDir, "job.json");
  await writeFile(jobPath, JSON.stringify(job));

  console.log(`\n▶ rendering ${slug} locally (no Convex)…`);
  const r = await renderLocally(jobPath, renderOut);
  console.log(`  rendered ${r.pages.length} pages → ${renderOut}`);

  console.log(`\n▶ pixel-diffing vs ${reference} @ ${width}px…`);
  const srv = await serveDir(renderOut);
  const pages = payload.pages.map((p) => ({ name: p.slug, path: pagePathFor(p) }));
  let results;
  try {
    results = await comparePages({ ours: srv.origin, theirs: reference, pages, width });
  } finally {
    await srv.close();
  }

  const diffDir = path.join(outDir, "diffs");
  await mkdir(diffDir, { recursive: true });
  const lines = [
    "# site-mirror verify report", "",
    `- theme: \`${themeDir}\``, `- reference: ${reference}`, `- viewport: ${width}px`,
    "- **structural %** = real layout/colour divergence (4× downscale, ignores text-AA + sub-pixel drift); **raw %** = exact pixelmatch.",
    "", "| page | structural % | raw % | top region | status |", "|---|---|---|---|---|",
  ];
  // Verdict is driven by the structural ratio; raw is informational.
  let worst = 0;
  for (const res of results) {
    await writeFile(path.join(diffDir, `diff-${res.name}.png`), res.diffPng);
    await writeFile(path.join(diffDir, `structural-${res.name}.png`), res.structuralDiffPng);
    const sPct = res.structuralRatio * 100;
    const rPct = res.diffRatio * 100;
    worst = Math.max(worst, sPct);
    const top = res.regions[0] ? `${res.regions[0].w}×${res.regions[0].h}@${res.regions[0].x},${res.regions[0].y}` : "—";
    const status = sPct < 0.5 ? "✅" : sPct < 2 ? "⚠️" : "❌";
    lines.push(`| ${res.name} | ${sPct.toFixed(3)}% | ${rPct.toFixed(2)}% | ${top} | ${status} |`);
    console.log(`  ${res.name.padEnd(16)} struct ${sPct.toFixed(3).padStart(7)}%  raw ${rPct.toFixed(2).padStart(6)}%  ${status}`);
  }
  const reportPath = path.join(outDir, "report.md");
  await writeFile(reportPath, lines.join("\n") + "\n");
  console.log(`\n  report → ${reportPath}`);
  console.log(`  diffs  → ${diffDir} (diff-*.png raw, structural-*.png downscaled)`);
  console.log(`\n${worst < 0.5 ? "✅ structurally pixel-perfect" : worst < 2 ? "⚠️ close — see regions" : "❌ divergent — see regions"} (worst structural ${worst.toFixed(2)}%)\n`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (cmd === "verify") return cmdVerify(args);
  console.log(`site-mirror — pixel-perfect Astro theme mirroring

Usage:
  bun tools/site-mirror/cli.mjs verify --theme <dir> --seed <file.ts> --reference <url> [--out <dir>] [--width 1440] [--slug <slug>]

Commands:
  verify    Render a theme+seed locally and pixel-diff it against a live reference.
            (generate / upload stages: see tools/site-mirror/README.md)
`);
}

main().catch((e) => {
  console.error("site-mirror failed:", e?.stack || e);
  process.exit(1);
});
