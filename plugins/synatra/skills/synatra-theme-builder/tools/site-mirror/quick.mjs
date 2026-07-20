// Fast local loop: re-render the theme, then screenshot ONE page (ours vs
// theirs) — both above-the-fold and full-page height — so I can eyeball a
// single band without the full 13-page verify. Usage:
//   bun quick.mjs <slugPath> [refPath]
// e.g. bun quick.mjs / ;  bun quick.mjs /about ;  bun quick.mjs /solutions/productivity
import { spawn } from "node:child_process";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { seedToPayload } from "./lib/seed-to-payload.mjs";
import { serveDir } from "./lib/compare.mjs";

// Dev helper — configure via env so it stays theme-agnostic:
//   THEME_DIR, SEED_FILE (required), REFERENCE_URL (required for the live shot).
if (!process.env.THEME_DIR || !process.env.SEED_FILE || !process.env.REFERENCE_URL) {
  console.error("set THEME_DIR, SEED_FILE and REFERENCE_URL env vars. Usage: THEME_DIR=… SEED_FILE=… REFERENCE_URL=… bun quick.mjs <slugPath> [refPath]");
  process.exit(2);
}
const THEME = path.resolve(process.env.THEME_DIR);
const SEED = path.resolve(process.env.SEED_FILE);
const REF = process.env.REFERENCE_URL.replace(/\/+$/, "");
const OUT = path.resolve("tmp/site-mirror/quick");
const slugPath = process.argv[2] || "/";
const refPath = process.argv[3] || slugPath;
const VENDOR_SHARED = path.resolve("./vendor/_shared");

async function loadManifest(seedPath) {
  const mod = await import(pathToFileURL(seedPath).href + `?t=${Date.now()}`);
  return mod.default || Object.values(mod).find((v) => v && Array.isArray(v.pages));
}

const manifest = await loadManifest(SEED);
const payload = seedToPayload(manifest, { siteSlug: "spidergroup" });
await mkdir(OUT, { recursive: true });
const job = { themeDir: THEME, sharedDir: VENDOR_SHARED, payload };
const jobPath = path.join(OUT, "job.json");
await writeFile(jobPath, JSON.stringify(job));

await new Promise((res, rej) => {
  const p = spawn("bun", ["render-worker.mjs", "--in", jobPath, "--out", path.join(OUT, "site")], { stdio: ["ignore", "inherit", "inherit"] });
  p.on("exit", (c) => (c === 0 ? res() : rej(new Error("render exit " + c))));
});

const srv = await serveDir(path.join(OUT, "site"));
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ deviceScaleFactor: 1, reducedMotion: "reduce" })).newPage();
async function shoot(url, out, full) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const step = Math.max(400, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { window.scrollTo(0, y); await sleep(60); }
    window.scrollTo(0, document.documentElement.scrollHeight); await sleep(120);
    window.scrollTo(0, 0); await sleep(120);
  });
  await page.waitForTimeout(600);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: out, fullPage: full });
  return h;
}
const tag = slugPath === "/" ? "home" : slugPath.replace(/\//g, "_").replace(/^_/, "");
const oh = await shoot(`${srv.origin}${slugPath}`, `${OUT}/q-ours-${tag}-fold.png`, false);
const th = await shoot(`${REF}${refPath}`, `${OUT}/q-theirs-${tag}-fold.png`, false);
await shoot(`${srv.origin}${slugPath}`, `${OUT}/q-ours-${tag}-full.png`, true);
await shoot(`${REF}${refPath}`, `${OUT}/q-theirs-${tag}-full.png`, true);
console.log(`\n${slugPath}: ours height ${oh}  theirs height ${th}  → ${OUT}/q-*-${tag}-*.png`);
await browser.close();
await srv.close();
