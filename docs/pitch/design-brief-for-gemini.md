# Design audit brief: Mer-Nel's Cake House online shop concept

Paste everything below into Gemini. Attach `mernels-palette-board.png` and a few screenshots of https://mernels-monograph.vercel.app if you can.

---

## Your role

You are a senior brand and UI designer. Audit the color palette and font pairing below, then suggest how to make them stronger. Keep the brand recognizable. Do not start a new brand from scratch.

## The project

- **Client (pitch target):** Mer-Nel's Cake House, a family bakery in Los Baños, Laguna, Philippines. It started in 1971 as a home kitchen and opened on Lopez Avenue in 1996. Today it bakes 500+ cakes a day across several Laguna branches.
- **What locals know it for:** the rigid **red cake box**, glossy chocolate cakes with piped icing roses, and heart-shaped cakes (since Valentine's Day 1980).
- **Who made this:** G. Studio by Bons, an independent designer. This is an unsolicited concept pitched to Mer-Nel's management this week. It is not yet the official website.
- **What the site is:** a scroll-driven "culinary monograph" that tells the founders' story (1971 to today), plus a real online shop. Customers pick a cake, add a greeting, choose a branch and pickup slot, and pay by GCash, Maya or card. Staff see orders on a dashboard.

## Goals

1. Win the pitch: management should feel "this is us, but premium."
2. Make ordering easy on a phone. Most customers are on mid-range Android phones and mobile data.
3. Honor the family story with heritage and warmth, without feeling old or dusty.
4. Make the red box instantly recognizable on every screen.

## Audience

- Los Baños and Laguna families ordering for birthdays, anniversaries and fiestas
- UPLB and IRRI students and staff
- Balikbayans (overseas Filipinos) ordering for family back home
- Mixed ages: teens to lolos and lolas, so legibility matters

## Visual goals

- **Feel:** editorial, like a magazine or museum monograph. Warm, confident, celebratory. Filipino hometown pride.
- **Avoid:** generic bakery pastel, cartoonish cupcake style, cold tech-startup look, luxury-hotel gold.
- **Signature:** red, black and paper white, like the box, its lettering, and the receipt.
- **Motion:** the story uses scroll-pinned chapters, and the background color changes per era (see the chapter palettes below).

## Current color palette

| Role | Name | Hex | Where it's used |
|---|---|---|---|
| Brand | Mer-Nel's Red | `#C4161C` | Primary buttons, key panels, brand accents (the red box) |
| Brand hover | Red Deep | `#A51117` | Button hover, darker red areas |
| Text | Ink Carbon | `#111111` | Headlines, body text, the dark 1996 chapter |
| Secondary text | Ink Muted | `#575754` | Captions, secondary copy |
| Background | Archival Paper | `#F9F9F7` | Main page background |
| Surface | Studio White | `#FFFFFF` | Cards, header |
| Surface alt | Cream Deep | `#EFEDE8` | Shop and order pages |

### Story chapter palettes (background / accent)

| Chapter | Background | Text | Accent |
|---|---|---|---|
| 1971 The year it began | `#F9F9F7` | `#111111` | `#B3141A` |
| 1977 Three cakes a day | `#F2ECE3` | `#111111` | `#A51117` |
| 1980 The heart is born | `#C4161C` | `#FFFFFF` | `#FFE3C2` |
| 1996 The doors open | `#111111` | `#F9F9F7` | `#F49A8F` |
| 500+ Cakes every day | `#F9F9F7` | `#111111` | `#B3141A` |
| 2026 Thirty years on | `#8E0E13` | `#FFFFFF` | `#FFE3C2` |

### Measured contrast (WCAG 2.1)

| Pair | Ratio | Level |
|---|---|---|
| White on Red `#FFFFFF`/`#C4161C` | 6.04:1 | AA |
| White on Red Deep `#FFFFFF`/`#A51117` | 7.80:1 | AAA |
| Ink on Paper `#111111`/`#F9F9F7` | 17.91:1 | AAA |
| Muted on Paper `#575754`/`#F9F9F7` | 6.88:1 | AA |
| Red on Paper `#C4161C`/`#F9F9F7` | 5.73:1 | AA |
| Peach on Red `#FFE3C2`/`#C4161C` | 4.89:1 | AA |
| Salmon on Ink `#F49A8F`/`#111111` | 8.87:1 | AAA |
| White on Deep Red `#FFFFFF`/`#8E0E13` | 9.45:1 | AAA |

## Current fonts

| Role | Font | Weights used | How it's used |
|---|---|---|---|
| Display | **Fraunces** (variable serif, opsz 9–144) | 300 light, 400 regular, italic | Big headlines and giant year counters (up to ~248px), tight tracking (-0.035 to -0.055em) |
| Body / UI | **Plus Jakarta Sans** | 400, 500, 600, 700 | Body copy at 14–16px, buttons at 12–13px medium |
| Labels | **IBM Plex Mono** | 400, 500 | Uppercase kicker labels at 10–12px, letter-spacing 0.12–0.18em |
| Accent | **Great Vibes** (script) | 400 | Only for icing-style greeting previews on the cake |

All fonts load from Google Fonts.

## Hard constraints

- Keep Mer-Nel's Red (or something very close) as the hero color. It is the box.
- All text must pass at least WCAG AA (4.5:1 normal, 3:1 large).
- The site must stay fast on mobile data, so suggest at most 3 font families plus the script.
- Fonts must be free for commercial use (Google Fonts or similar open licenses).
- The hero video is AI-generated and carries a small disclosure. Keep it visible.

## What I want from you

1. **Palette audit:** strengths, weaknesses, and any colors that clash, look muddy, or are redundant (for example, three similar reds or two near-whites).
2. **Palette suggestion:** a stronger version with hex codes, a role for each color, and contrast ratios for each text/background pair you propose.
3. **Font audit:** does Fraunces + Plus Jakarta Sans + IBM Plex Mono work for a Filipino heritage bakery? Is the mono too "tech"? Is Great Vibes too generic?
4. **Font suggestion:** 2–3 alternative pairings (all free), each with a one-line reason and the weights to load.
5. **Type scale:** recommended sizes for mobile and desktop (display, h2, body, label, button).
6. **Quick wins:** the top 5 changes ranked by impact on the pitch.

Answer in tables where possible. Give exact hex codes and font names, not vague descriptions.
