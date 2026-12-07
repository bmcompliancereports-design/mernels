# Clip slots

Drop a file here with one of these names and rebuild. The site picks it up; no code change.

| File name | Scene |
|---|---|
| `scene-1-closed-box.mp4` | Closed red box |
| `scene-2-heart-cake.mp4` | Open white box and heart cake on deep red |
| `scene-3-red-box.mp4` | Open red box on white |
| `scene-4-storefront.mp4` | Los Baños storefront |
| `promo.mp4` | Promotional video, after the storefront |
| `promo-poster.jpg` | Optional poster for the promotional video |

- MP4 (H.264) plays everywhere. `.webm` and `.mov` are also picked up, but an iPhone HEVC `.mov` will not play in every browser.
- Scene clips are muted and follow the visitor's scroll. Keep them short (3 to 6 seconds), and export with frequent keyframes so scrubbing is smooth:
  `ffmpeg -i in.mov -an -c:v libx264 -crf 22 -g 6 -pix_fmt yuv420p -movflags +faststart scene-2-heart-cake.mp4`
- Until a file is present, or if it cannot play, the still for that scene is shown.
- Do not colour-grade the clips. The site adds no tint.
- Export at 1080 x 1440 or larger, about 2.5 MB or less per scene clip.

## Hand-over from the closed box to the heart cake

By default the heart-cake clip wipes up inside the frame (`closedToCake = "wipe"` in `src/assets/clips.ts`), which never pretends that the box opened. Once both clips are in, lay the first frame of `scene-2-heart-cake` over the last frame of `scene-1-closed-box` at 50% opacity. If the box edges agree within 2% of the frame width, change the value to `"crossfade"`.
