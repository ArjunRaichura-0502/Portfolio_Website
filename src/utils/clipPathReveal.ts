export type ClipRevealPhase = 'line' | 'widen' | 'open' | 'settled';

export interface ClipPathPhaseSpec {
  clipPath: string;
  transition: string;
  slitScaleX: number;
  slitHeightPx: number;
  slitOpacity: number;
}

const EASE_OUT_EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';

/**
 * Pure state-to-CSS descriptor for the homepage Clip-Path Reveal.
 * Expands symmetrically around the viewport vertical midpoint (50vh) using matching
 * top & bottom pixel travel distances (`halfH`), so even on a tall multi-section page
 * the mask opens symmetrically from a thin central horizontal line to the full screen,
 * then clears to `clip-path: none` on settle so fixed UI, dropdowns, and modals
 * suffer zero clipping.
 */
export function getClipPathPhaseSpec(
  phase: ClipRevealPhase,
  prefersReducedMotion: boolean,
  viewportHeight = 900,
  containerHeight = 900
): ClipPathPhaseSpec {
  if (prefersReducedMotion || phase === 'settled') {
    return {
      clipPath: 'none',
      transition: 'none',
      slitScaleX: 1,
      slitHeightPx: 0,
      slitOpacity: 0,
    };
  }

  const safeVh = Math.max(320, Math.round(viewportHeight || 900));
  const safeCh = Math.max(safeVh, Math.round(containerHeight || safeVh));
  const half = Math.round(safeVh * 0.5);
  const lineTopPx = Math.max(0, half - 2);
  const lineBottomPx = Math.max(0, safeCh - (half + 2));
  const openBottomPx = Math.max(0, safeCh - safeVh);

  switch (phase) {
    case 'line':
      return {
        clipPath: `inset(${lineTopPx}px 22% ${lineBottomPx}px 22% round 999px)`,
        transition: 'none',
        slitScaleX: 0.56,
        slitHeightPx: 3,
        slitOpacity: 1,
      };
    case 'widen':
      return {
        clipPath: `inset(${lineTopPx}px 0% ${lineBottomPx}px 0% round 2px)`,
        transition: `clip-path 320ms ${EASE_OUT_EXPO}`,
        slitScaleX: 1,
        slitHeightPx: 2,
        slitOpacity: 0.95,
      };
    case 'open':
      return {
        clipPath: `inset(0px 0% ${openBottomPx}px 0% round 0px)`,
        transition: `clip-path 780ms ${EASE_OUT_EXPO}`,
        slitScaleX: 1,
        slitHeightPx: 1,
        slitOpacity: 0,
      };
  }
}

export function shouldInterruptClipReveal(
  scrollY: number,
  prefersReducedMotion: boolean
): boolean {
  if (prefersReducedMotion) return true;
  return Number.isFinite(scrollY) && scrollY > 18;
}
