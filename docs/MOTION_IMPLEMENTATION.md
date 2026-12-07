# Motion implementation status (as built, 8 Dec 2026)

Awwwards references were benchmarks only; no source was copied. Tokens come from `MOTION_SPEC.md`: 180 / 320 / 650 / 900 / 750 ms; settle / editorial / panel / tactile easings; 45 / 90 ms staggers. GSAP animates transform, opacity and clip-path only (code search, not an automated audit). The mode comes from `useMode()` in `src/lib/motion.ts`: desktop (900 px and up), mobile, or static (prefers-reduced-motion).

## Scenes

| Scene | Implementation | Desktop / phone / reduced motion |
|---|---|---|
| 1 Closed box (`Opening`) | Deep red stage, "Home of the Famous Chocolate Cake" set behind the box and masked by its edge; restrained push while scrolling | Sticky 280svh stage on desktop and phone; still under reduced motion |
| 2 Heart cake (`Opening`, `FrameReel`) | Box opens from scroll progress (cake in view within about 0.6 of a screen), title recedes, close-up card lifts, one caption line | Same; desktop moves the box to centre |
| 3 Red box on white | A red fold flattens as a white sheet rises over the cake; wordmark and one line | Shorter than scene 2 |
| 4 Storefront | Uncovered from a red field; slow vertical pan on desktop, slight parallax on phone; location line only | Still under reduced motion |
| Video module (`PromoVideo`) | Fixed 4:5 (phone) or 16:9 frame; muted, visible play button once `promo.mp4` exists; heart-cake still marked "Coming" until then | Same in all modes |
| Los Baños chapter (`Place`) | Makiling circular aperture, framed aerial plate, elevation-map field notes | Scrub on desktop only; static on phone and reduced motion |
| Founders timeline | Spine draw, row reveals, archive photo cross-fade | Cross-fade only on desktop |
| Collection (`Collection`) | Index list with sticky stage; clip-path image swap; hover and focus sync | Single column below 768 px |
| Collection to product | Shared-element view transition (`cake-{id}`) | Plain navigation if unsupported or reduced |
| Menu | Off-canvas dialog: focus trap, Esc, focus return, scroll lock | Fades in reduced motion |
| Order bag | Single-digit slot roll on change | Instant in reduced motion |
| Closing | Box clip plays once, cream panel | Held open frame in reduced motion |
| Checkout (`/order`) | No pinned scene; immediate controls | Same in all modes |

## Checked (headless Chromium, 8 Dec 2026)

The four scenes at 390×844, 375×667 and 1440×900; reduced-motion stills; clip slots with dummy footage (scrubbed by scroll, still kept if a clip is absent); video module play button, muted start, unchanged height; no horizontal overflow on any route at 390 px; no console errors. Older checks of the later sections are in `G_STUDIO_RUN_REPORT.md`.

## Not built

- MOTION_SPEC 3.5 toast pill (an inline "Added." status is used). `toast-in` in `src/index.css` is unused.
- MOTION_SPEC 3.7 foldable branch / FAQ panel (grid-template-rows).

## Not tested

Real Safari and iOS (view transitions, clip scrubbing), screen readers, real-device frame rates.
