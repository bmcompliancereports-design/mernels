# Revision notes

## Implemented

- Switched the display/body system to Newsreader + Manrope and tuned headline tracking, line height, eyebrow styling and paragraph measure.
- Rebalanced the palette around warm box red, dark chocolate and cream; added foil as a restrained micro-accent.
- Updated the home hero to foreground the chocolate signature and red-box cue supplied in the brief.
- Reframed the founders section as a tribute to the couple and their Los Baños story. Added historical community-facing work from the 2011 Philstar profile, explicitly labeled as historical.
- Added a short sourced “Beyond the cake” panel on the full story page.
- Calmed the founder-timeline marker easing and removed a duplicate mobile hero tween while preserving the existing desktop/mobile/static choreography and reduced-motion path.
- Added a design-direction guide, fact-check note and explicit missing-media manifest.

## Verification

- `npx tsc --noEmit`: passes.
- `npm run build`: currently blocked because the five local photo files referenced by `src/assets/images.ts` were not included in the attached text bundle. No substitute photos were invented. Restore the authorized media listed in `ASSET_MANIFEST.md`, then build and visually QA the final site.
- The Vercel project list could not be accessed by the connected account during this revision. No deployment was made.

## G. Studio run, 7 Dec 2026

Full rebuild of the look and motion. Details, measured results, deviations and open questions: `G_STUDIO_RUN_REPORT.md`. Build verified from a clean install; nothing deployed.

## 8 Dec 2026 — Editorial scroll opening

- Replaced the hero and loader with four scroll-linked scenes, then a reserved promotional video module.
- Removed tool and process wording from public copy; kept the independent-concept and demo-order notices.
- Start year now follows the directive's "mid-1990s" wording; removed the "30 years" claims.
- Removed the drawn ridgeline over the Makiling photograph.

## 8 Dec 2026 — Part 1 art direction

- Cream frame around the opening that opens with the box and returns for Los Baños and the people.
- Information card with a link to the cakes; two detail cards in the cake scene.
- New Celebration and People chapters from photographs already in the project; the year-by-year founders block now appears on Our Story only.
- Number prefixes removed from section labels.

Still to confirm: that the storefront photograph may be used (it is not the storefront described for the fourth clip); the "Happy Valentine's Day!" greeting on the opening box; that the white-background box and close-up pictures are real photographs; permission for the cakes, bakery and award photographs; a clean original of the aerial image.
