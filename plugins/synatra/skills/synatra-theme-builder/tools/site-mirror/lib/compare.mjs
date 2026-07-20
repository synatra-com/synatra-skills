/**
 * compare — the pixel-analysis half of site-mirror (gate C).
 *
 * Serves the locally-rendered theme output over HTTP (so root-relative
 * /images/* + theme CSS resolve), screenshots each page at a fixed viewport
 * against the live source with Playwright, runs pixelmatch, and clusters the
 * differing pixels into bounding-box *regions* so the repair stage can target
 * exactly which band/component is still wrong.
 *
 * Gate A (does it build/render) is implicit: the local render worker must have
 * produced HTML. Gate B (computed-style/rect diff) is the existing
 * scripts/cms/visual-parity.ts, driven from a selector manifest when available.
 * This module owns gate C (true pixel diff) + region localization.
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

/** Tiny static file server rooted at `dir`, mapping /path → /path/index.html. */
export function serveDir(dir) {
  const root = path.resolve(dir);
  const server = createServer(async (req, res) => {
    try {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]);
      // Resolve under root and reject any `..` escape (defence-in-depth; the
      // server is 127.0.0.1-only and Playwright-driven, but never trust paths).
      let fsPath = path.resolve(root, "." + (rel.startsWith("/") ? rel : `/${rel}`));
      if (fsPath !== root && !fsPath.startsWith(root + path.sep)) {
        res.writeHead(403); res.end("forbidden"); return;
      }
      if (existsSync(fsPath) && statSync(fsPath).isDirectory()) fsPath = path.join(fsPath, "index.html");
      else if (!existsSync(fsPath) && existsSync(`${fsPath}.html`)) fsPath = `${fsPath}.html`;
      if (!existsSync(fsPath)) {
        // SPA-ish fallback so /slug → /slug/index.html already handled; else 404
        res.writeHead(404); res.end("not found"); return;
      }
      const body = await readFile(fsPath);
      res.writeHead(200, { "content-type": MIME[path.extname(fsPath)] || "application/octet-stream" });
      res.end(body);
    } catch (e) {
      res.writeHead(500); res.end(String(e));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ origin: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(r)) });
    });
  });
}

async function shoot(page, url, width) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  // Scroll-reveal themes (IntersectionObserver fade-ins — both our themes and
  // most Webflow/Framer sources) keep below-the-fold bands at opacity:0 until
  // they enter the viewport. A `fullPage` screenshot does NOT scroll, so those
  // bands capture blank and dominate the diff. Step-scroll the whole page to
  // trigger every observer, then return to the top before capturing.
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const step = Math.max(400, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await sleep(60);
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await sleep(120);
    window.scrollTo(0, 0);
    await sleep(120);
  });
  await page.waitForTimeout(400);
  const buf = await page.screenshot({ fullPage: true });
  return PNG.sync.read(buf);
}

/** Pad a PNG to WxH on a white canvas (top-left anchored). */
function pad(png, W, H) {
  if (png.width === W && png.height === H) return png;
  const out = new PNG({ width: W, height: H });
  out.data.fill(255);
  for (let y = 0; y < Math.min(png.height, H); y++) {
    for (let x = 0; x < Math.min(png.width, W); x++) {
      const s = (png.width * y + x) << 2;
      const d = (W * y + x) << 2;
      out.data[d] = png.data[s];
      out.data[d + 1] = png.data[s + 1];
      out.data[d + 2] = png.data[s + 2];
      out.data[d + 3] = png.data[s + 3];
    }
  }
  return out;
}

/**
 * Box-downscale a PNG by `factor` (average each factor×factor block). Collapses
 * sub-pixel text anti-aliasing + small vertical drift so a follow-up diff
 * reflects *structural* layout/colour fidelity, not glyph-edge noise — the key
 * finding from validating against circeaura (full-page raw pixelmatch is
 * dominated by text AA + cumulative drift).
 */
function downscale(png, factor) {
  const W = Math.max(1, Math.floor(png.width / factor));
  const H = Math.max(1, Math.floor(png.height / factor));
  const out = new PNG({ width: W, height: H });
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let dy = 0; dy < factor; dy++) {
        for (let dx = 0; dx < factor; dx++) {
          const sx = x * factor + dx, sy = y * factor + dy;
          if (sx >= png.width || sy >= png.height) continue;
          const s = (png.width * sy + sx) << 2;
          r += png.data[s]; g += png.data[s + 1]; b += png.data[s + 2]; a += png.data[s + 3]; n++;
        }
      }
      const d = (W * y + x) << 2;
      out.data[d] = r / n; out.data[d + 1] = g / n; out.data[d + 2] = b / n; out.data[d + 3] = a / n;
    }
  }
  return out;
}

/** Cluster differing pixels into coarse bounding-box regions (grid-bucket merge). */
export function clusterRegions(diff, W, H, cell = 24) {
  const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
  const hot = new Uint8Array(cols * rows);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (W * y + x) << 2;
      // pixelmatch writes diffs in red (255,0,0). Count any non-transparent red.
      if (diff[i] > 200 && diff[i + 1] < 80 && diff[i + 2] < 80 && diff[i + 3] > 0) {
        hot[Math.floor(y / cell) * cols + Math.floor(x / cell)] = 1;
      }
    }
  }
  // flood-fill adjacent hot cells into regions
  const seen = new Uint8Array(cols * rows);
  const regions = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (!hot[idx] || seen[idx]) continue;
      const stack = [[r, c]];
      let minR = r, maxR = r, minC = c, maxC = c, count = 0;
      while (stack.length) {
        const [cr, cc] = stack.pop();
        const ci = cr * cols + cc;
        if (cr < 0 || cc < 0 || cr >= rows || cc >= cols || seen[ci] || !hot[ci]) continue;
        seen[ci] = 1; count++;
        minR = Math.min(minR, cr); maxR = Math.max(maxR, cr);
        minC = Math.min(minC, cc); maxC = Math.max(maxC, cc);
        stack.push([cr + 1, cc], [cr - 1, cc], [cr, cc + 1], [cr, cc - 1]);
      }
      regions.push({
        x: minC * cell, y: minR * cell,
        w: (maxC - minC + 1) * cell, h: (maxR - minR + 1) * cell,
        hotCells: count,
      });
    }
  }
  return regions.sort((a, b) => b.hotCells - a.hotCells);
}

/**
 * Compare a set of pages. `ours`/`theirs` are origins; `pages` = [{name, path}].
 * Returns per-page { diffPixels, totalPixels, diffRatio, regions, diffPng }.
 */
export async function comparePages({ ours, theirs, pages, width = 1440, threshold = 0.1 }) {
  const browser = await chromium.launch({ headless: true });
  // reducedMotion:'reduce' makes scroll-reveal themes that gate visibility on an
  // IntersectionObserver fade-in (ours + most Webflow/Framer sources honour
  // prefers-reduced-motion) paint their final, fully-revealed state immediately
  // — so a no-scroll fullPage capture isn't blank below the fold — and removes
  // animation non-determinism from the diff.
  const ctx = await browser.newContext({ deviceScaleFactor: 1, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const results = [];
  try {
    for (const p of pages) {
      const a = await shoot(page, `${ours}${p.path}`, width);
      const b = await shoot(page, `${theirs}${p.path}`, width);
      const W = Math.max(a.width, b.width), H = Math.max(a.height, b.height);
      const pa = pad(a, W, H), pb = pad(b, W, H);
      const diff = new PNG({ width: W, height: H });
      const diffPixels = pixelmatch(pa.data, pb.data, diff.data, W, H, {
        threshold,
        includeAA: false,
        diffMask: false,
      });
      const total = W * H;

      // Structural diff: downscale 4× to discount text-AA + sub-pixel drift.
      const f = 4;
      const sa = downscale(pa, f), sb = downscale(pb, f);
      const sw = sa.width, sh = sa.height;
      const sDiff = new PNG({ width: sw, height: sh });
      const sPixels = pixelmatch(sa.data, sb.data, sDiff.data, sw, sh, { threshold, includeAA: false });

      results.push({
        name: p.name,
        path: p.path,
        width: W, height: H,
        diffPixels,
        totalPixels: total,
        diffRatio: diffPixels / total,
        structuralDiffPixels: sPixels,
        structuralTotal: sw * sh,
        structuralRatio: sPixels / (sw * sh),
        regions: clusterRegions(diff.data, W, H),
        diffPng: PNG.sync.write(diff),
        structuralDiffPng: PNG.sync.write(sDiff),
      });
    }
  } finally {
    await browser.close();
  }
  return results;
}
