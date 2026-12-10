/**
 * Pure runtime decision helpers for the scroll & motion engine.
 * Kept DOM-free so mobile/desktop/reduced-motion rules are strictly unit-tested.
 */

export const DESKTOP_MIN_WIDTH = 1024;

export interface LenisEligibilityInput {
  isReducedMotion: boolean;
  isCoarsePointer: boolean;
  viewportWidth: number;
}

/**
 * Lenis smooth-wheel hijacking MUST be disabled on touch/mobile devices
 * (pointer: coarse OR viewport < 1024px) and whenever prefers-reduced-motion: reduce
 * is active, so native iOS Safari and Android Chrome momentum scrolling drives
 * ScrollTrigger.update directly at 60fps with zero scroll conflict.
 */
export function shouldEnableLenis({
  isReducedMotion,
  isCoarsePointer,
  viewportWidth,
}: LenisEligibilityInput): boolean {
  if (isReducedMotion) return false;
  if (isCoarsePointer) return false;
  if (!Number.isFinite(viewportWidth) || viewportWidth < DESKTOP_MIN_WIDTH) {
    return false;
  }
  return true;
}

/**
 * Native passive scroll -> ScrollTrigger.update bridge should be active whenever
 * motion is allowed (!isReducedMotion) and Lenis is NOT driving scroll.
 */
export function shouldBindNativeScrollBridge(input: LenisEligibilityInput): boolean {
  if (input.isReducedMotion) return false;
  return !shouldEnableLenis(input);
}
