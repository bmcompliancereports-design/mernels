/**
 * Always-on motion.
 *
 * The site's GSAP, Lenis and Motion choreography switches itself off when the
 * visitor's computer reports `prefers-reduced-motion: reduce` (for example when
 * Windows "Animation effects" or macOS "Reduce motion" is turned off/on). On many
 * office laptops that setting is off by default, which hid the opening film and
 * every scroll transition. This patch makes the site treat every visitor as
 * "no-preference" so the full cinematic experience always plays.
 *
 * It must be imported before any other module calls window.matchMedia.
 */
const REDUCE = /prefers-reduced-motion\s*:\s*reduce/i;
const NO_PREF = /prefers-reduced-motion\s*:\s*no-preference/i;

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const nativeMatchMedia = window.matchMedia.bind(window);

  window.matchMedia = (query: string): MediaQueryList => {
    if (!REDUCE.test(query) && !NO_PREF.test(query)) {
      return nativeMatchMedia(query);
    }
    // Rewrite the motion feature so "reduce" never matches and
    // "no-preference" always matches, keeping the rest of the query intact.
    const rewritten = query
      .replace(REDUCE, 'max-width: 0px')
      .replace(NO_PREF, 'min-width: 0px');
    const mql = nativeMatchMedia(rewritten);
    try {
      Object.defineProperty(mql, 'media', { value: query, configurable: true });
    } catch {
      // read-only in some engines; harmless
    }
    return mql;
  };
}

export {};
