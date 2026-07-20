// Per-band ANCHORED comparison — the gate the brief asks for (site-mirror's
// full-page % is dominated by cumulative vertical drift). For one page, screenshot
// each OUR band and its matching LIVE band clipped to the element (so each band is
// anchored to its own top), pad to a common box, downscale 4x, pixelmatch. A band
// that merely sits at a different y scores ~its-own-content diff, not 100%.
//
// Usage: bun perband.mjs <pageKey>   (reads selectors from the parity worklist)
import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { serveDir } from "./lib/compare.mjs";

// Dev helper. Usage: REFERENCE_URL=… bun perband.mjs <pageKey> <manifest.json>
const pageKey = process.argv[2] || "home";
const WORKLIST = process.argv[3] || process.env.PARITY_MANIFEST;
const REF = (process.env.REFERENCE_URL || "").replace(/\/+$/, "");
if (!WORKLIST || !REF) { console.error("usage: REFERENCE_URL=<url> bun perband.mjs <pageKey> <manifest.json>"); process.exit(2); }

const wl = JSON.parse(await readFile(WORKLIST, "utf8"));
const pg = wl.pages[pageKey];
if (!pg) { console.error(`no page ${pageKey} in worklist`); process.exit(1); }

const srv = await serveDir("tmp/site-mirror/quick/site");
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ deviceScaleFactor: 1, reducedMotion: "reduce" });
const ours = await ctx.newPage();
const theirs = await ctx.newPage();
async function ready(page, url) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.evaluate(async () => { const s=(m)=>new Promise(r=>setTimeout(r,m)); for(let y=0;y<document.documentElement.scrollHeight;y+=700){window.scrollTo(0,y);await s(50);} window.scrollTo(0,0); await s(150); });
  await page.waitForTimeout(300);
}
await ready(ours, `${srv.origin}${pg.path}`);
await ready(theirs, `${REF}${pg.path}`);

function downscale(png, f=4){const W=Math.max(1,(png.width/f)|0),H=Math.max(1,(png.height/f)|0),o=new PNG({width:W,height:H});for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0,a=0,n=0;for(let dy=0;dy<f;dy++)for(let dx=0;dx<f;dx++){const sx=x*f+dx,sy=y*f+dy;if(sx>=png.width||sy>=png.height)continue;const s=(png.width*sy+sx)<<2;r+=png.data[s];g+=png.data[s+1];b+=png.data[s+2];a+=png.data[s+3];n++;}const d=(W*y+x)<<2;o.data[d]=r/n;o.data[d+1]=g/n;o.data[d+2]=b/n;o.data[d+3]=a/n;}return o;}
function pad(png,W,H){if(png.width===W&&png.height===H)return png;const o=new PNG({width:W,height:H});o.data.fill(255);for(let y=0;y<Math.min(png.height,H);y++)for(let x=0;x<Math.min(png.width,W);x++){const s=(png.width*y+x)<<2,d=(W*y+x)<<2;o.data[d]=png.data[s];o.data[d+1]=png.data[s+1];o.data[d+2]=png.data[s+2];o.data[d+3]=png.data[s+3];}return o;}

async function shotEl(page, sel) {
  const loc = page.locator(sel).first();
  if (await loc.count() === 0) return null;
  try { await loc.scrollIntoViewIfNeeded({ timeout: 3000 }); } catch {}
  try { const buf = await loc.screenshot({ timeout: 8000 }); return PNG.sync.read(buf); } catch { return null; }
}

await mkdir(`tmp/site-mirror/quick/perband-${pageKey}`, { recursive: true });
console.log(`\nPer-band anchored parity — ${pageKey} (${pg.path})\n`);
console.log("band".padEnd(20), "struct%".padStart(8), "  ours→theirs box", "  status");
const rows = [];
for (const [name, pair] of Object.entries(pg.sections || {})) {
  if (!pair.ours || !pair.theirs) { console.log(name.padEnd(20), "   —  ".padStart(8), `  (${pair.ours?"":"no ours "}${pair.theirs?"":"no theirs"}) ${pair.status||""}`); continue; }
  const a = await shotEl(ours, pair.ours);
  const b = await shotEl(theirs, pair.theirs.split(",")[0].trim());
  if (!a || !b) { console.log(name.padEnd(20), "   ?  ".padStart(8), `  (${a?"":"ours miss "}${b?"":"theirs miss"})`); continue; }
  const W=Math.max(a.width,b.width),H=Math.max(a.height,b.height);
  const sa=downscale(pad(a,W,H)),sb=downscale(pad(b,W,H));
  const sw=sa.width,sh=sa.height; const diff=new PNG({width:sw,height:sh});
  const px=pixelmatch(sa.data,sb.data,diff.data,sw,sh,{threshold:0.1,includeAA:false});
  const pct=px/(sw*sh)*100;
  const status = pct<8?"✅ match":pct<20?"⚠️ close":"❌ diverge";
  console.log(name.padEnd(20), pct.toFixed(1).padStart(7)+"%", ` ${a.width}x${a.height}→${b.width}x${b.height}`, ` ${status}`);
  rows.push({name,pct:+pct.toFixed(1),ours:`${a.width}x${a.height}`,theirs:`${b.width}x${b.height}`,status});
  await writeFile(`tmp/site-mirror/quick/perband-${pageKey}/${name}.ours.png`, PNG.sync.write(a));
  await writeFile(`tmp/site-mirror/quick/perband-${pageKey}/${name}.theirs.png`, PNG.sync.write(b));
}
await writeFile(`tmp/site-mirror/quick/perband-${pageKey}/summary.json`, JSON.stringify(rows,null,2));
await browser.close(); await srv.close();
