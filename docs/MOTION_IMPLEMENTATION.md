# Motion implementation status (as built, 8 Dec 2026)

Awwwards references were benchmarks only; no source was copied. Tokens come from `MOTION_SPEC.md`: 180 / 320 / 650 / 900 / 750 ms; settle / editorial / panel / tactile easings; 45 / 90 ms staggers. GSAP animates transform, opacity and clip-path only (code search, not an automated audit). The mode comes from `useMode()` in `src/lib/motion.ts`: desktop (900 px and up), mobile, or static (prefers-reduced-motion).

## Scenes

| Scene | Implementation | Desktop / phone / reduced motion |
|---|---|---|
| 1 Closed box (`Opening`) | Deep red stage inside a thin cream frame; oversized title masked by the box; information card with a "See the cakes" link | Sticky 280svh stage; framed still under reduced motion |
| 2 Heart cake (`Opening`, `FrameReel`) | Box opens from scroll (p 0.12–0.50) and the frame opens with it (p 0.12–0.40); two detail cards assemble (p 0.54–0.74) and part (p 0.88–0.99) | Desktop moves the box to centre; reduced motion shows the cards as a static pair |
| 3 Red box on white | A red fold flattens as a white sheet rises over the cake; wordmark and one line | Unframed, shorter than scene 2 |
| 4 Storefront | Framed again; uncovered, then "Los Baños" rises on a solid red panel; slow pan on desktop, slight parallax on phone | Still under reduced motion |
| Video module (`PromoVideo`) | Fixed 4:5 (phone) or 16:9 frame; muted, visible play button once `promo.mp4` exists; close-up still marked "Coming" until then | Same in all modes |
| Los Baños detail (`Place`) | Makiling circular aperture, framed aerial plate, elevation-map field notes | Scrub on desktop only; static under reduced motion |
| Celebration (`Celebration`) | "For the celebration." interlocking with one photograph; crops from the same picture slide in and part. No pinning | One crop on phone, two on desktop; static under reduced motion |
| People (`People`) | Framed archive photograph settles from 1.06 to 1.00; one line on a red panel; smaller second photograph | Static under reduced motion |
| Founders timeline (`/our-story` only) | Spine draw, row reveals, archive photo cross-fade | Cross-fade only on desktop |
| Collection (`Collection`) | Index list with sticky stage; clip-path image swap; hover and focus sync | Single column below 768 px |
| Collection to product | Shared-element view transition (`cake-{id}`) | Plain navigation if unsupported or reduced |
| Menu | Off-canvas dialog: focus trap, Esc, focus return, scroll lock | Fades in reduced motion |
| Order bag | Single-digit slot roll on change | Instant in reduced motion |
| Closing | Box clip plays once, cream panel | Held open frame in reduced motion |
| Checkout (`/order`) | No pinned scene; immediate controls | Same in all modes |

## Checked (headless Chromium, 8 Dec 2026)

At 390×844, 390×664, 375×667 and 1440×900: cake fully visible within one screen of scroll; no card or caption over the cake; information card clear of the box; no horizontal overflow on the main routes; no console errors. Reduced-motion stills at phone and desktop. Clip slots with stand-in footage, including the wipe; video play button, muted start, unchanged height. "See the cakes", "Read the full story" and add-to-demo-order work.

## Departures from the Part 1 directive

- Detail cards run at p 0.54–0.74 and part at p 0.88 (directive: 0.56–0.80 and 0.84), so both stay on screen long enough to read.
- The second card shows on phones 620 px tall and up (directive: 740 px, which would hide it on most iPhones in Safari). It was checked not to cover the cake.

## Not built

- MOTION_SPEC 3.5 toast pill (an inline "Added." status is used). `toast-in` in `src/index.css` is unused.
- MOTION_SPEC 3.7 foldable branch / FAQ panel (grid-template-rows).

## Not tested

Real Safari and iOS (view transitions, clip scrubbing), screen readers, real-device frame rates.
