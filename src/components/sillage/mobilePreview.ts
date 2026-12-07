export const mobilePreviews = ['editorial', 'visual', 'artifact', 'recruiter', 'bespoke', 'tracks'] as const;
export type MobilePreview = typeof mobilePreviews[number];

// Keep the comparison available after publication, without a special URL.
export function resolveMobilePreview(requested: string | null): MobilePreview {
  return mobilePreviews.find((preview) => preview === requested) ?? 'editorial';
}