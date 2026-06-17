import { defineConfig } from "astro/config";

// Synatra compiles this theme into an importable component runtime (a Vite
// library build), not a standalone Astro site — so this config stays minimal.
// Do not add adapters/integrations that pull in deps outside the theme
// allowlist (astro, @astrojs/check, typescript).
export default defineConfig({
  output: "static",
});
