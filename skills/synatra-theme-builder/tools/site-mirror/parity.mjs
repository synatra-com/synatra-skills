// Automated parity pipeline — structure-first, code-level comparison.
//   render → DECOMPOSE both pages into ordered bands → ALIGN them semantically
//   (heading text + a coarse, framework-agnostic shape) → STRUCTURE gate (right
//   chunks, right order) → CSS/geometry gate per matched band.
//
//   bun parity.mjs --theme <dir> --seed <file.ts> --page about
//   bun cli.mjs parity --theme <dir> --seed <file.ts> [--page <key>]
//
// IGNORED by design: ids, auto/hashed classes (Webflow w-*, astro cids), numeric
// suffixes, exact copy, and framework wrapper noise (Webflow nests everything in
// w-col/w-layout-grid → raw element counts aren't comparable). COMPARED: the
// band hierarchy as ROBUST features (role, heading, tone, height, has-form/list/
// grid) and the CSS that renders (normalized to the first font + real text nodes).
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { serveDir } from "./lib/compare.mjs";
import { renderTheme } from "./behaviors.mjs";

// Default reference URL (override with --reference). The chunk-map (--manifest)
// is theme-specific and REQUIRED — there is no machine-path default.
const REF = "https://go.spidergroup.com";
const OURS_BANDS = "header.sg-header, [data-cms-block], footer.sg-footer";
const LIVE_BANDS = ".master-navigation, .section, .master-footer";
// CSS props worth comparing on real text nodes (band wrappers don't render text).
const HEAD_PROPS = ["color","fontFamily","fontSize","fontWeight","textAlign","letterSpacing"];

const DECOMPOSE = (rootSel) => {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const all = [...document.querySelectorAll(rootSel)];
  const bands = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  const n = (el, sel) => el.querySelectorAll(sel).length;
  const toneOf = (el) => { const m = getComputedStyle(el).backgroundColor.match(/(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/); if (!m || (m[4] !== undefined && +m[4] < 0.5)) return "transparent"; return (+m[1] + +m[2] + +m[3]) / 3 < 90 ? "dark" : "light"; };
  return bands.map((el, i) => {
    const r = el.getBoundingClientRect();
    const role = /nav|header/i.test(el.className) || el.tagName === "HEADER" ? "header"
      : /footer/i.test(el.className) || el.tagName === "FOOTER" ? "footer" : "content";
    const heading = norm([...el.querySelectorAll("h1,h2,h3")].map((h) => h.textContent).join(" ")).slice(0, 90);
    // effective tone: this band's bg, else the nearest ancestor's painted bg.
    let tone = toneOf(el), p = el;
    while (tone === "transparent" && p.parentElement) { p = p.parentElement; tone = toneOf(p); }
    const imgs = n(el, "img"), lis = n(el, "li"), inputs = n(el, "input, textarea, select");
    return {
      i, role, heading,
      box: { y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width) },
      raw: { headings: n(el, "h1,h2,h3,h4"), paras: n(el, "p"), imgs, links: n(el, "a"), lis, inputs },
      // Robust, framework-agnostic feature vector (the basis for the gate):
      feat: {
        tone,                                   // dark | light
        tall: r.height > 520,                   // big band vs strip
        hasHeading: n(el, "h1,h2,h3") > 0,
        hasForm: inputs > 0,
        hasList: lis >= 3,
        hasMedia: imgs >= 1,
        hasGrid: imgs >= 3 || lis >= 3,         // weak "repeated cards" proxy
      },
    };
  });
};

function tok(s) { return new Set((s || "").split(/[^a-z0-9]+/).filter((w) => w.length > 2)); }
function jaccard(a, b) { const A = tok(a), B = tok(b); if (!A.size && !B.size) return 0.5; let x = 0; for (const t of A) if (B.has(t)) x++; return x / (A.size + B.size - x || 1); }
function featSim(a, b) { const k = Object.keys(a); let ok = 0; for (const f of k) if (a[f] === b[f]) ok++; return ok / k.length; }
function sim(a, b) { if (a.role !== b.role) return 0; return 0.45 * jaccard(a.heading, b.heading) + 0.55 * featSim(a.feat, b.feat); }
function featDiffs(a, b) { return Object.keys(a).filter((f) => a[f] !== b[f]).map((f) => `${f}: ${a[f]} vs ${b[f]}`); }

function align(ours, live) {
  const GAP = -0.34, n = ours.length, m = live.length;
  const F = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) F[i][0] = i * GAP;
  for (let j = 1; j <= m; j++) F[0][j] = j * GAP;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    F[i][j] = Math.max(F[i-1][j-1] + (sim(ours[i-1], live[j-1]) - 0.4), F[i-1][j] + GAP, F[i][j-1] + GAP);
  const pairs = []; let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && F[i][j] === F[i-1][j-1] + (sim(ours[i-1], live[j-1]) - 0.4)) { pairs.unshift({ ours: ours[i-1], live: live[j-1], score: sim(ours[i-1], live[j-1]) }); i--; j--; }
    else if (i > 0 && F[i][j] === F[i-1][j] + GAP) { pairs.unshift({ ours: ours[i-1], live: null, score: 0 }); i--; }
    else { pairs.unshift({ ours: null, live: live[j-1], score: 0 }); j--; }
  }
  return pairs;
}

const normFont = (f) => (f || "").split(",")[0].replace(/["']/g, "").trim().toLowerCase();
async function decompose(page, sel) { return page.evaluate(DECOMPOSE, sel); }
async function headStyle(page, idx, sel) {
  return page.evaluate(({ idx, sel, props }) => {
    const all = [...document.querySelectorAll(sel)];
    const bands = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
    const h = bands[idx] && bands[idx].querySelector("h1,h2,h3");
    if (!h) return null; const c = getComputedStyle(h); const o = {}; for (const p of props) o[p] = c[p]; return o;
  }, { idx, sel, props: HEAD_PROPS });
}
async function loadSettled(browser, url) {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" })).newPage();
  await p.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await p.evaluate(async () => { const s = (m) => new Promise((r) => setTimeout(r, m)); for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await s(40); } window.scrollTo(0, 0); await s(150); });
  await p.waitForTimeout(400); return p;
}

export async function runParity(origin, pageKey, { worklistPath, reference = REF } = {}) {
  if (!worklistPath) throw new Error("runParity: worklistPath (the parity chunk-map / manifest) is required");
  const wl = JSON.parse(await readFile(worklistPath, "utf8"));
  const pg = wl.pages[pageKey]; if (!pg) throw new Error(`no page "${pageKey}" in worklist`);
  const browser = await chromium.launch();
  try {
    const op = await loadSettled(browser, `${origin}${pg.path}`);
    const tp = await loadSettled(browser, `${reference}${pg.path}`);
    const oursBands = await decompose(op, OURS_BANDS), liveBands = await decompose(tp, LIVE_BANDS);
    const pairs = align(oursBands, liveBands);
    for (const pr of pairs) {
      if (!pr.ours || !pr.live || pr.score < 0.34) continue;
      pr.featDiffs = featDiffs(pr.ours.feat, pr.live.feat);
      pr.css = [];
      if (Math.abs(pr.ours.box.h - pr.live.box.h) > 80) pr.css.push(`height: ${pr.ours.box.h} vs ${pr.live.box.h}`);
      const a = await headStyle(op, pr.ours.i, OURS_BANDS), b = await headStyle(tp, pr.live.i, LIVE_BANDS);
      if (a && b) for (const p of HEAD_PROPS) {
        const av = p === "fontFamily" ? normFont(a[p]) : a[p], bv = p === "fontFamily" ? normFont(b[p]) : b[p];
        if (av !== bv) pr.css.push(`heading.${p}: "${av}" vs "${bv}"`);
      }
    }
    return { pageKey, path: pg.path, oursBands, liveBands, pairs };
  } finally { await browser.close(); }
}

const sname = (b) => b ? `${b.role}/${b.heading ? `"${b.heading.slice(0,32)}"` : `[${b.feat.tone}${b.feat.hasForm?",form":""}${b.feat.hasGrid?",grid":""},h${b.box.h}]`}` : "—";
export function reportParity(res) {
  console.log(`\nParity pipeline — ${res.pageKey} (${res.path})    ours ${res.oursBands.length} bands · live ${res.liveBands.length} bands\n`);
  console.log("① STRUCTURE — are the right chunks present, in order?");
  let missing = 0, extra = 0, shape = 0, css = 0;
  for (const pr of res.pairs) {
    if (!pr.ours) { console.log(`  ❌ MISSING — live has ${sname(pr.live)}`); missing++; continue; }
    if (!pr.live) { console.log(`  ⚠️  EXTRA — ours has ${sname(pr.ours)}`); extra++; continue; }
    const fd = pr.featDiffs || [];
    if (fd.length) shape++;
    console.log(`  ${fd.length ? "⚠️ " : "✅"} ${pr.ours.role}: "${pr.ours.heading.slice(0,28)}" ↔ "${pr.live.heading.slice(0,28)}" (${pr.score*100|0}%)${fd.length ? "  — "+fd.join(", ") : ""}`);
  }
  console.log("\n② CSS / geometry — do matched bands render the same?");
  for (const pr of res.pairs) {
    if (!pr.css) continue;
    if (!pr.css.length) { console.log(`  ✅ ${pr.ours.role} "${pr.ours.heading.slice(0,28)}"`); continue; }
    css++; console.log(`  ❌ ${pr.ours.role} "${pr.ours.heading.slice(0,28)}"`); pr.css.forEach((d) => console.log(`       ${d}`));
  }
  const bad = missing + extra + shape + css;
  console.log(`\n${bad ? "❌" : "✅"} structure: ${missing} missing · ${extra} extra · ${shape} feature-mismatch   |   css: ${css} band(s) differ\n`);
  return bad;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = Object.fromEntries(process.argv.slice(2).flatMap((x, i, arr) => x.startsWith("--") ? [[x.slice(2), arr[i+1] && !arr[i+1].startsWith("--") ? arr[i+1] : true]] : []));
  if (!a.theme || !a.seed || !a.manifest) { console.error("usage: bun parity.mjs --theme <dir> --seed <file.ts> --manifest <worklist.json> [--page <key>] [--reference <url>]"); process.exit(2); }
  const siteDir = await renderTheme(a.theme, a.seed, path.resolve(a.out || "tmp/site-mirror/parity"));
  const srv = await serveDir(siteDir);
  let bad; try { bad = reportParity(await runParity(srv.origin, a.page || "about", { worklistPath: a.manifest, reference: a.reference || REF })); } finally { await srv.close(); }
  process.exit(bad ? 1 : 0);
}
