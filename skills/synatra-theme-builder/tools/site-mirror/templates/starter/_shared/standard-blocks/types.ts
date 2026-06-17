export const STANDARD_BLOCK_TYPES = [
  "hero",
  "cta",
  "form",
  "image",
  "gallery",
  "richText",
  "featureList",
  "testimonial",
  "pricing",
  "faq",
  "columns",
  "divider",
  "spacer",
] as const;

export type StandardBlockType = (typeof STANDARD_BLOCK_TYPES)[number];

export function isStandardBlockType(type: string): type is StandardBlockType {
  return (STANDARD_BLOCK_TYPES as readonly string[]).includes(type);
}
