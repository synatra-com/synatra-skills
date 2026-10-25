/**
 * Block types the PLATFORM renders unconditionally, whatever the theme ships.
 *
 * Declared here rather than imported from `shared-config/types` because a theme
 * compiles in an isolated directory whose only platform sibling is this
 * `_shared/` bundle — nothing outside it resolves. The duplication is therefore
 * structural, not accidental, and
 * `apps/cms-renderer/tests/reservedBlockRouter.test.ts` asserts this list and
 * `CMS_RESERVED_PLATFORM_BLOCK_TYPES` stay identical: they must, because the
 * compiled capability manifest stamps the platform data version for exactly the
 * types this list routes (CMS block data contract §5).
 */
export const CMS_RESERVED_PLATFORM_BLOCK_TYPES = ["hero", "cta"] as const;

export function isCmsReservedPlatformBlockType(type: string): boolean {
  return (CMS_RESERVED_PLATFORM_BLOCK_TYPES as readonly string[]).includes(type);
}
