/**
 * Canonical page → URL path mapping, shared by the render worker (where the
 * static file is written) and the CLI (where the screenshot URL is built) so
 * they can never diverge. Mirrors the platform's homepage/slug rules.
 */
export function pagePathFor(page) {
  if (page.isHomepage || page.slug === "home" || page.slug === "index") return "/";
  return `/${page.slug}`;
}
