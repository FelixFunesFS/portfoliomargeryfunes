export const mobilePreviews = ['editorial', 'visual', 'artifact', 'recruiter', 'bespoke', 'tracks'] as const;
export type MobilePreview = typeof mobilePreviews[number];

// Keep the comparison available after publication, without a special URL.
export function resolveMobilePreview(requested: string | null): MobilePreview {
  return mobilePreviews.find((preview) => preview === requested) ?? 'editorial';
}
export const desktopPreviews = ['single', 'fan', 'spread'] as const;
export type DesktopPreview = typeof desktopPreviews[number];

// Desktop hero comparison: the original single screen, a steady fan, or a scroll-linked spread.
export function resolveDesktopPreview(requested: string | null): DesktopPreview {
  return desktopPreviews.find((preview) => preview === requested) ?? 'single';
}
