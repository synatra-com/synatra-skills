// Behavior gate — the deterministic interaction layer `verify` (static pixel
// diff) can't cover. Renders the theme+seed (same path as `verify`), serves it,
// drives real input (hover/click/keyboard/scroll) and asserts on interactive
// STATE. Deterministic by design: animations/transitions are disabled so state
// flips are instantaneous, and every assertion POLLS until the condition holds
// (or times out) rather than sleeping a guessed duration.
//
//   bun behaviors.mjs --theme <dir> --seed <file.ts> [--out <dir>]
//   bun cli.mjs behaviors --theme <dir> --seed <file.ts>     (built-in)
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { seedToPayload } from "./lib/seed-to-payload.mjs";
import { serveDir } from "./lib/compare.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VENDOR_SHARED = path.join(HERE, "vendor", "_shared");
const HOVER_CLOSE_MS = 220; // must match SiteHeader's hover-intent close delay
const SETTLE = HOVER_CLOSE_MS + 200; // generous, fixed margin for timed closes

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++)
    if (argv[i].startsWith("--")) out[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
  return out;
}

export async function renderTheme(themeDir, seedPath, outDir) {
  const mod = await import(pathToFileURL(path.resolve(seedPath)).href + `?t=${Date.now()}`);
  const manifest = mod.default || Object.values(mod).find((v) => v && Array.isArray(v.pages));
  const payload = seedToPayload(manifest, { siteSlug: "spidergroup" });
  await mkdir(outDir, { recursive: true });
  const job = { themeDir: path.resolve(themeDir), sharedDir: VENDOR_SHARED, payload };
  const jobPath = path.join(outDir, "job.json");
  await writeFile(jobPath, JSON.stringify(job));
  await new Promise((res, rej) => {
    const p = spawn("bun", [path.join(HERE, "render-worker.mjs"), "--in", jobPath, "--out", path.join(outDir, "site")], { cwd: HERE, stdio: ["ignore", "ignore", "inherit"] });
    p.on("error", rej);
    p.on("exit", (c) => (c === 0 ? res() : rej(new Error("render-worker exited " + c))));
  });
  return path.join(outDir, "site");
}

// Poll until fn() is truthy (deterministic — no guessed sleeps).
async function waitFor(fn, { timeout = 2500, every = 25, msg = "condition" } = {}) {
  const end = Date.now() + timeout;
  for (;;) {
    if (await fn()) return;
    if (Date.now() > end) throw new Error(`timed out waiting for: ${msg}`);
    await new Promise((r) => setTimeout(r, every));
  }
}

export async function runBehaviors(origin) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  // Kill animations/transitions so every state change is instantaneous → the
  // only remaining time is real product timing (the hover-close delay).
  await ctx.addInitScript(() => {
    const s = document.createElement("style");
    s.textContent = "*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}";
    document.documentElement.appendChild(s);
  });
  const page = await ctx.newPage();
  const results = [];
  const check = async (name, fn) => { try { await fn(); results.push([true, name]); } catch (e) { results.push([false, `${name} — ${e.message}`]); } };
  const assert = (c, m) => { if (!c) throw new Error(m); };
  const opacity = (sel) => page.locator(sel).first().evaluate((el) => Number(getComputedStyle(el).opacity));
  const reset = async () => { await page.mouse.move(3, 3); await waitFor(async () => (await opacity(".sg-megamenu")) < 0.1, { msg: "menus closed", timeout: SETTLE + 400 }).catch(() => {}); };

  await page.goto(`${origin}/`, { waitUntil: "networkidle" });

  await check("header: mega-menu opens on hover and survives the trigger→panel travel", async () => {
    const trig = page.locator(".sg-header__menu-trigger", { hasText: "Pages" }).first();
    const mega = ".sg-header__menu--mega .sg-megamenu";
    await reset();
    assert((await opacity(mega)) < 0.1, "should start closed");
    await trig.hover();
    await waitFor(async () => (await opacity(mega)) > 0.9, { msg: "panel opens on hover" });
    const box = await page.locator(mega).first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y - 8);  // cross the bridge
    await page.mouse.move(box.x + 120, box.y + 60);           // into the panel
    await new Promise((r) => setTimeout(r, SETTLE));          // wait out the close delay
    assert((await opacity(mega)) > 0.9, "panel must STAY open after entering it");
    assert(await page.locator(".sg-megamenu__link", { hasText: "How We Work" }).first().isVisible(), "panel link unreachable");
  });

  await check("header: Solutions is a plain link, no dropdown (matches live)", async () => {
    await reset();
    const sol = page.locator(".sg-header__nav a.sg-header__link", { hasText: "Solutions" }).first();
    assert((await sol.count()) > 0, "Solutions should render as a plain nav link");
    assert((await sol.getAttribute("href")) === "/solutions", "Solutions should link to /solutions");
    assert((await page.locator(".sg-header__menu", { hasText: "Solutions" }).count()) === 0, "Solutions must NOT be a dropdown");
  });

  // Mega-menu dimensions captured from go.spidergroup.com @1440 (2024): the
  // panel is near-full-width (x≈24, w≈viewport−48) and the feature cards are
  // ratio≈1.61 with an 8px radius. Guards against the panel silently going back
  // to the old inset/narrow/over-rounded look.
  await check("header: mega-menu geometry matches live (full-width panel, 1.61 cards, 8px radius)", async () => {
    await reset();
    await page.locator(".sg-header__menu-trigger", { hasText: "Pages" }).first().hover();
    await waitFor(async () => (await opacity(".sg-megamenu")) > 0.9, { msg: "mega menu opens" });
    const g = await page.locator(".sg-megamenu").first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      const card = el.querySelector(".sg-megamenu__feature");
      const cr = card.getBoundingClientRect();
      return { x: r.x, w: r.width, vw: window.innerWidth, ratio: cr.width / cr.height, radius: parseFloat(getComputedStyle(card).borderTopLeftRadius) };
    });
    assert(Math.abs(g.x - 24) <= 6, `panel x=${Math.round(g.x)} should be ~24 (full-width gutters)`);
    assert(Math.abs(g.w - (g.vw - 48)) <= 24, `panel w=${Math.round(g.w)} should be ~${g.vw - 48}`);
    assert(Math.abs(g.ratio - 1.61) <= 0.1, `card ratio=${g.ratio.toFixed(2)} should be ~1.61`);
    assert(Math.abs(g.radius - 8) <= 1.5, `card radius=${g.radius}px should be ~8px`);
  });

  await check("header: click opens menu, outside-click closes it", async () => {
    await reset();
    const trig = page.locator(".sg-header__menu-trigger", { hasText: "Pages" }).first();
    const mega = ".sg-header__menu--mega .sg-megamenu";
    await trig.click();
    await waitFor(async () => (await opacity(mega)) > 0.9, { msg: "click opens" });
    await page.mouse.click(720, 760); // far outside the header
    await waitFor(async () => (await opacity(mega)) < 0.1, { msg: "outside-click closes", timeout: SETTLE + 600 });
  });

  await check("header: pill shrinks on scroll (data-scrolled)", async () => {
    await reset();
    await page.evaluate(() => window.scrollTo(0, 400));
    await waitFor(async () => (await page.locator("[data-sg-header]").getAttribute("data-scrolled")) === "true", { msg: "data-scrolled=true" });
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  await check("home: stories slider nav hides when rail fits, scrolls when it overflows", async () => {
    const rail = page.locator("[data-sg-stories-rail]").first();
    if (await rail.count() === 0) throw new Error("no stories rail");
    await rail.scrollIntoViewIfNeeded();
    const nav = page.locator("[data-sg-stories-nav]").first();
    // Poll until nav visibility is consistent with overflow (ResizeObserver is async).
    await waitFor(async () => {
      const ov = await rail.evaluate((el) => el.scrollWidth - el.clientWidth);
      const hidden = await nav.evaluate((el) => el.hidden);
      return (ov <= 4) === hidden;
    }, { msg: "nav hidden iff rail does not overflow" });
    const ov = await rail.evaluate((el) => el.scrollWidth - el.clientWidth);
    if (ov > 4) {
      const before = await rail.evaluate((el) => el.scrollLeft);
      await nav.locator("[data-direction='next']").click();
      await waitFor(async () => (await rail.evaluate((el) => el.scrollLeft)) > before, { msg: "rail scrolls on next" });
    }
  });

  await check("home: hero video tile opens a modal and closes", async () => {
    await reset();
    const trigger = page.locator("[data-sg-video-trigger]").first();
    if (await trigger.count() === 0) throw new Error("no video trigger");
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click({ force: true });
    const modal = page.locator("[data-sg-video-modal]").first();
    await waitFor(async () => (await modal.getAttribute("hidden")) === null, { msg: "modal opens" });
    await page.locator("[data-sg-video-close]").first().click();
    await waitFor(async () => (await modal.getAttribute("hidden")) !== null, { msg: "modal closes" });
  });

  await browser.close();
  return results;
}

// CLI entry (when run directly, not imported by cli.mjs).
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.theme || !args.seed) { console.error("usage: bun behaviors.mjs --theme <dir> --seed <file.ts> [--out <dir>]"); process.exit(2); }
  const outDir = path.resolve(args.out || "tmp/site-mirror/behaviors");
  const siteDir = await renderTheme(args.theme, args.seed, outDir);
  const srv = await serveDir(siteDir);
  let results;
  try { results = await runBehaviors(srv.origin); } finally { await srv.close(); }
  let fails = 0;
  for (const [ok, name] of results) { console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); if (!ok) fails++; }
  console.log(`\n${results.length - fails}/${results.length} behavior checks passed`);
  process.exit(fails ? 1 : 0);
}
