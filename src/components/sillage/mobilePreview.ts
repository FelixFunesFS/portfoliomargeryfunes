export type MobilePreview = 'editorial' | 'visual';

// Keep the comparison available after publication, without a special URL.
export function resolveMobilePreview(requested: string | null): MobilePreview {
  return requested === 'visual' ? 'visual' : 'editorial';
}