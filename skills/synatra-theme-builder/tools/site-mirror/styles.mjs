// Computed-style + geometry parity — the HTML/style-level layer that pixel diffs
// and behavior tests don't cover. For each selector pair in the parity worklist,
// reads getComputedStyle + the bounding box on BOTH ours (local render) and live,
// and reports the properties that differ. Catches "nav is grey", "hero too short",
// "headline in the wrong place", "wrong font/colour/background" — deterministically.
//   bun styles.mjs --theme <dir> --seed <file.ts> --page about
//   bun cli.mjs styles --theme <dir> --seed <file.ts> --page about    (built-in)
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { serveDir } from "./lib/compare.mjs";
import { renderTheme } from "./behaviors.mjs";

// Default reference URL (override with --reference). The chunk-map (--manifest)
// is theme-specific and REQUIRED — there is no machine-path default.
const REF = "https://go.spidergroup.com";
const PROPS =["backgroundColor","color","fontFamily","fontSize","fontWeight","lineHeight","letterSpacing","textAlign","borderRadius","paddingTop","paddingBottom"];
const BOX_TOL = 12;

async function measure(browser, url) {
  const p = await (await browser.newContext({ viewport:{width:1440,height:900}, deviceScaleFactor:1, reducedMotion:"reduce" })).newPage();
  await p.goto(url, { waitUntil:"networkidle", timeout:60000 });
  await p.evaluate(async () => { const s=(m)=>new Promise(r=>setTimeout(r,m)); for(let y=0;y<document.documentElement.scrollHeight;y+=700){window.scrollTo(0,y);await s(40);} window.scrollTo(0,0); await s(150); });
  await p.waitForTimeout(400);
  return p;
}
async function snap(page, sel) {
  const loc = page.locator(sel.split(",")[0].trim()).first();
  if (await loc.count() === 0) return null;
  return loc.evaluate((el, props) => {
    const r = el.getBoundingClientRect(); const c = getComputedStyle(el);
    const o = { _box: { x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), h:Math.round(r.height) } };
    for (const p of props) o[p] = c[p];
    return o;
  }, PROPS);
}

// Returns [{ name, status:'match'|'diff'|'missing', diffs:[...] }]
export async function runStyles(origin, pageKey, { worklistPath, reference = REF } = {}) {
  if (!worklistPath) throw new Error("runStyles: worklistPath (the parity chunk-map / manifest) is required");
  const wl = JSON.parse(await readFile(worklistPath, "utf8"));
  const pg = wl.pages[pageKey];
  if (!pg) throw new Error(`no page "${pageKey}" in worklist`);
  const pairs = Object.entries(pg.sections || {}).filter(([, p]) => p.ours && p.theirs);
  const browser = await chromium.launch();
  const out = [];
  try {
    const op = await measure(browser, `${origin}${pg.path}`);
    const tp = await measure(browser, `${reference}${pg.path}`);
    for (const [name, pair] of pairs) {
      const a = await snap(op, pair.ours), t = await snap(tp, pair.theirs);
      if (!a || !t) { out.push({ name, status:"missing", which: !a?"ours":"theirs", sel: !a?pair.ours:pair.theirs }); continue; }
      const diffs = [];
      for (const k of ["w","h","x","y"]) if (Math.abs(a._box[k]-t._box[k]) > BOX_TOL) diffs.push(`box.${k}: ${a._box[k]} vs ${t._box[k]}`);
      for (const p of PROPS) if (a[p] !== t[p]) diffs.push(`${p}: "${a[p]}" vs "${t[p]}"`);
      out.push({ name, status: diffs.length ? "diff" : "match", diffs });
    }
  } finally { await browser.close(); }
  return out;
}

function printResults(pageKey, pagePath, results) {
  console.log(`\nComputed-style + geometry parity — ${pageKey} (${pagePath})  [ours ↔ live]\n`);
  let bad = 0;
  for (const r of results) {
    if (r.status === "match") { console.log(`✅ ${r.name}`); continue; }
    bad++;
    if (r.status === "missing") { console.log(`■ ${r.name}: ${r.which} selector not found (${r.sel})`); continue; }
    console.log(`❌ ${r.name}`); r.diffs.forEach((d) => console.log(`     ${d}`));
  }
  console.log(`\n${results.length - bad}/${results.length} sections match live at the style level\n`);
  return bad;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const a = Object.fromEntries(process.argv.slice(2).flatMap((x,i,arr)=> x.startsWith("--") ? [[x.slice(2), arr[i+1]&&!arr[i+1].startsWith("--")?arr[i+1]:true]] : []));
  if (!a.theme || !a.seed || !a.manifest) { console.error("usage: bun styles.mjs --theme <dir> --seed <file.ts> --manifest <worklist.json> [--page <key>] [--reference <url>]"); process.exit(2); }
  const pageKey = a.page || "about";
  const wl = JSON.parse(await readFile(a.manifest, "utf8"));
  const siteDir = await renderTheme(a.theme, a.seed, path.resolve(a.out || "tmp/site-mirror/styles"));
  const srv = await serveDir(siteDir);
  let bad;
  try { bad = printResults(pageKey, wl.pages[pageKey].path, await runStyles(srv.origin, pageKey, { worklistPath: a.manifest, reference: a.reference || REF })); }
  finally { await srv.close(); }
  process.exit(bad ? 1 : 0);
}
