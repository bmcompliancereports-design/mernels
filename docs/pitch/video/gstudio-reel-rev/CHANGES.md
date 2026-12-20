# G. Studio reel: 26-second revision

- Master: the original 26 s reel (`GStudio-Reel-9x16.mp4`).
- Revision: `GStudio-Reel-9x16-rev.mp4`, rendered at 1080×1920, 60 fps.
- Timing follows the 30p frame grid in the brief.
- The soundtrack is unchanged: VO, music and SFX are all at their original positions.

## Changed time ranges

| Frames (30p) | Time | Change |
|---|---|---|
| 0–139 | 0.00–4.63 | Locked. Only the KP Quest texture changed, to the real KP hall screen (coverflow and conveyor). |
| 140–169 | 4.67–5.63 | Kept the rising stack and the 98M stat with its source. |
| 170–209 | 5.67–6.97 | New seam handoff. One parent carries the paper and the black section, using the exact seam table. The black hard cut at 6.97 s is gone. The HUD stays fixed, with a soft glow while the edge passes. |
| 170–349 | 5.67–11.63 | The new WRITTEN WORD. passage. Title with red period, then Articles 006, 005 and 001 with rolling index, ring glow and drifting fragments. Particles are sampled from the 001 text (5 px grid, seed 303) and converge into the dot-matrix WRITTEN WORD. (resolved f328, held to f342, released upward by f350). |
| 350–422 | 11.67–14.07 | Rejoins at EVERY ORDER / BRANCH / PICKUP TIME over the owner dashboard. The payment form is gone. |
| 423–473 | 14.10–15.77 | The old dual cards are replaced by two real 16:9 screens: the Mer-Nel's red-box hero above, and the KP Quest hall below (Lupon Room from f448). "— on one screen." is kept. |
| 474–568 | 15.80–18.93 | Locked (status words and G. STUDIO particles). |
| 569–592 | 18.97–19.73 | Flat colour cards are replaced by real wide planes in perspective: Mer-Nel's red box, BatchCraft salmon, Pulo Sereno dinner. The front plane is 736×414 at x172 y753. |
| 593–671 | 19.77–22.37 | The founder portrait is replaced by a 960×540 aperture at x60 y700, one screen per word: WEBSITES Mer-Nel's, WEB APPS BatchCraft, BOOKING Villa Solara, CIVIC TECH KP Quest, SYSTEMS Project GABAY. Each screen carries only a small product name, with no founder credit. |
| 672–779 | 22.40–26.00 | Locked (wordmark, italic line, CTA, URL, audio tail, 0:00). |

## Editable source

- `gen2.py` generates the HyperFrames project.
- `patch2.py` is the revision patch applied to the original generator.
