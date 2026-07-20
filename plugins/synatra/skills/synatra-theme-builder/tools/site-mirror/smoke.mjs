#!/usr/bin/env bun
/**
 * smoke — proves the skill is self-contained: compile + render the bundled
 * starter theme (templates/starter, which carries its own _shared) through the
 * local harness, with NO external repo/theme. Exits non-zero on failure.
 *
 *   bun run smoke
 */
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedToPayload } from "./lib/seed-to-payload.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const out = mkdtempSync(path.join(tmpdir(), "site-mirror-smoke-"));
const HEADLINE = "Self-contained smoke OK";

const manifest = {
  siteName: "Starter",
  themeSettings: {},
  brandSettings: {},
  pages: [
    {
      slug: "home",
      title: "Home",
      isHomepage: true,
      blocks: [{ type: "caHero", data: { headline: HEADLINE, subheadline: "x", ctaLabel: "Go", ctaHref: "#" } }],
    },
  ],
};

const jobPath = path.join(out, "job.json");
writeFileSync(
  jobPath,
  JSON.stringify({ themeDir: path.join(HERE, "templates", "starter"), payload: seedToPayload(manifest, { siteSlug: "starter" }) }),
);

const proc = spawn("bun", [path.join(HERE, "render-worker.mjs"), "--in", jobPath, "--out", out], {
  cwd: HERE,
  stdio: ["ignore", "ignore", "inherit"],
});
proc.on("error", (e) => { console.error("smoke: spawn failed:", e.message); process.exit(1); });
proc.on("exit", (code) => {
  if (code !== 0) { console.error(`smoke: render worker exited ${code}`); process.exit(1); }
  const html = path.join(out, "index.html");
  if (existsSync(html) && readFileSync(html, "utf8").includes(HEADLINE)) {
    console.log("✓ smoke: bundled starter compiled + rendered self-contained");
    process.exit(0);
  }
  console.error("✗ smoke: rendered HTML missing expected content");
  process.exit(1);
});
