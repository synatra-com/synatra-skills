/**
 * Minimal shapes for the data the renderer passes into the theme. Mirrors a
 * subset of the platform CMS types — enough for this marketing theme. Treat
 * unknown fields defensively.
 */

export interface BrandSettings {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  textColor?: string;
  headingFont?: string;
  bodyFont?: string;
  logoUrl?: string;
  faviconUrl?: string;
  footerText?: string;
  socialLinks?: Record<string, string | undefined>;
}

export interface NavNode {
  title: string;
  slug: string;
  fullPath?: string;
  displayOrder: number;
  hideFromNav?: boolean;
  children?: NavNode[];
}

export interface CmsHeaderLink {
  label: string;
  href: string;
}

export interface CmsFooterColumn {
  heading?: string;
  links: CmsHeaderLink[];
}

export interface CmsThemeSettings {
  headerLinks?: CmsHeaderLink[];
  headerPrimaryCta?: CmsHeaderLink;
  headerSecondaryCta?: CmsHeaderLink;
  footerColumns?: CmsFooterColumn[];
  footerLegalText?: string;
  footerSecondaryText?: string;
  [key: string]: unknown;
}

export interface SiteData {
  name: string;
  seoTitle?: string;
  seoDescription?: string;
  seoImage?: string;
  brandSettings?: BrandSettings;
  themeSettings?: CmsThemeSettings;
}
