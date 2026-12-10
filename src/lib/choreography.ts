export type OpeningPhase =
  | 'storefront-time'
  | 'closed-box'
  | 'heart-cake';

export type StorefrontEra =
  | 'Original Storefront · Daylight'
  | 'Decades Dissolve'
  | 'Modern Storefront · Morning'
  | 'Modern Storefront · Night';

export const STOREFRONT_CHAPTERS = [
  { id: 'daylight', label: '01 · Original Daylight', era: 'Original Storefront · Daylight' as StorefrontEra },
  { id: 'dissolve', label: '02 · Decades Dissolve', era: 'Decades Dissolve' as StorefrontEra },
  { id: 'morning', label: '03 · Modern Morning', era: 'Modern Storefront · Morning' as StorefrontEra },
  { id: 'night', label: '04 · Night Glow', era: 'Modern Storefront · Night' as StorefrontEra },
] as const;

/**
 * Normalized 0.00 -> 1.00 master timeline breakpoints for Concept A ("The Street First, Then The Cake")
 * across the 720% desktop pinned cinema opening:
 * - ACT 01 (0.00 – 0.56): The Landmark Across Time (Full-bleed 15s Storefront Time-Lapse)
 *   - 0.00 – 0.06: Held cleanly at 00:00 while opening masthead drifts upward & clears
 *   - 0.06 – 0.20: Old Storefront Daylight (0.00 -> 0.34 * duration)
 *   - 0.20 – 0.36: Slow-Motion Hero Dissolve (0.34 -> 0.50 * duration, ~115vh dedicated scroll!)
 *   - 0.36 – 0.46: Modern Storefront Morning (0.50 -> 0.70 * duration)
 *   - 0.46 – 0.56: Afternoon -> Dusk -> Glowing Night (0.70 * duration -> duration - 0.12)
 * - ACT 02 (0.56 – 0.76): Carried Home (Closed Red Box emerging from glowing night via Red-Box Aperture)
 * - ACT 03 (0.76 – 1.00): The Heart of Mer-Nel’s (8" Heart Choco Delight Finale + 0.94–1.00 Makiling Bridge)
 */
export const OPENING_BEAT_STOPS = {
  mastheadHoldEnd: 0.06,
  dissolveStart: 0.20,
  modernMorningStart: 0.36,
  nightStart: 0.46,
  act1End: 0.56,
  act2End: 0.76,
  act3BridgeStart: 0.94,
  act3End: 1.0,
} as const;

export interface OpeningTelemetry {
  activePhase: OpeningPhase;
  videoProgress: number;
  storefrontChapterIndex: 0 | 1 | 2 | 3;
  storefrontEra: StorefrontEra;
  eraYearLabel: string;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function lerpNumber(current: number, target: number, factor: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(target)) return 0;
  const t = clamp(factor, 0, 1);
  return current + (target - current) * t;
}

/**
 * Maps normalized 0..1 storefront scrub runway (0.06 -> 0.56) smoothly from 1996 through PRESENT.
 */
export function formatEraYearReadout(videoProgress: number): string {
  const vp = clamp(videoProgress, 0, 1);
  if (vp <= 0.01) return '1996';
  if (vp >= 0.96) return 'PRESENT';
  return String(Math.round(1996 + vp * 29));
}

/**
 * Pure normalized master-timeline progress mapping (0.0 -> 1.0) for Concept A 3-Act Opening:
 * - Act 01 (0.00 – 0.56): storefront-time (chapters at 0.06, 0.20, 0.36, 0.46)
 * - Act 02 (0.56 – 0.76): closed-box
 * - Act 03 (0.76 – 1.00): heart-cake
 */
export function computeOpeningTelemetry(rawProgress: number): OpeningTelemetry {
  const p = clamp(rawProgress, 0, 1);

  let activePhase: OpeningPhase = 'storefront-time';
  if (p >= OPENING_BEAT_STOPS.act2End) {
    activePhase = 'heart-cake';
  } else if (p >= OPENING_BEAT_STOPS.act1End) {
    activePhase = 'closed-box';
  }

  // Runway progress across 0.06 -> 0.56 (0 while masthead clears, 1 once glowing night settles)
  const runwaySpan = OPENING_BEAT_STOPS.act1End - OPENING_BEAT_STOPS.mastheadHoldEnd;
  const videoProgress =
    p <= OPENING_BEAT_STOPS.mastheadHoldEnd
      ? 0
      : p >= OPENING_BEAT_STOPS.act1End
        ? 1
        : clamp((p - OPENING_BEAT_STOPS.mastheadHoldEnd) / runwaySpan, 0, 1);

  let storefrontChapterIndex: 0 | 1 | 2 | 3 = 0;
  if (p >= OPENING_BEAT_STOPS.nightStart) {
    storefrontChapterIndex = 3;
  } else if (p >= OPENING_BEAT_STOPS.modernMorningStart) {
    storefrontChapterIndex = 2;
  } else if (p >= OPENING_BEAT_STOPS.dissolveStart) {
    storefrontChapterIndex = 1;
  }

  return {
    activePhase,
    videoProgress,
    storefrontChapterIndex,
    storefrontEra: STOREFRONT_CHAPTERS[storefrontChapterIndex].era,
    eraYearLabel: formatEraYearReadout(videoProgress),
  };
}

/**
 * Piecewise non-linear cinematic time curve for Act 01 (0.00 – 0.56):
 * - 0.00 – 0.06: Held cleanly at 0.0s while opening masthead drifts upward & clears
 * - 0.06 – 0.20: Old Storefront Daylight -> 0.00 -> 0.34 * duration (~00:00 -> 00:05.0)
 * - 0.20 – 0.36: Slow-Motion Hero Dissolve -> 0.34 -> 0.50 * duration (~00:05.0 -> 00:07.3, ~115vh!)
 * - 0.36 – 0.46: Modern Storefront Morning -> 0.50 -> 0.70 * duration (~00:07.3 -> 00:10.2)
 * - 0.46 – 0.56: Afternoon -> Dusk -> Glowing Night -> 0.70 * duration -> max(0, duration - 0.12)
 * - 0.56 – 1.00: Parked cleanly on final glowing night frame as Act 02 emerges out of it
 */
export function computeVideoProxyTarget(
  masterProgress: number,
  duration: number
): number | null {
  if (!Number.isFinite(duration) || duration <= 0) {
    return null;
  }

  const p = clamp(masterProgress, 0, 1);
  const endTime = Math.max(0, duration - 0.12);
  const tOldEnd = Math.min(endTime, 0.34 * duration);
  const tDissolveEnd = Math.min(endTime, 0.50 * duration);
  const tMorningEnd = Math.min(endTime, 0.70 * duration);

  if (p <= OPENING_BEAT_STOPS.mastheadHoldEnd) {
    return 0;
  }

  if (p <= OPENING_BEAT_STOPS.dissolveStart) {
    const local =
      (p - OPENING_BEAT_STOPS.mastheadHoldEnd) /
      (OPENING_BEAT_STOPS.dissolveStart - OPENING_BEAT_STOPS.mastheadHoldEnd);
    return lerpNumber(0, tOldEnd, local);
  }

  if (p <= OPENING_BEAT_STOPS.modernMorningStart) {
    const local =
      (p - OPENING_BEAT_STOPS.dissolveStart) /
      (OPENING_BEAT_STOPS.modernMorningStart - OPENING_BEAT_STOPS.dissolveStart);
    return lerpNumber(tOldEnd, tDissolveEnd, local);
  }

  if (p <= OPENING_BEAT_STOPS.nightStart) {
    const local =
      (p - OPENING_BEAT_STOPS.modernMorningStart) /
      (OPENING_BEAT_STOPS.nightStart - OPENING_BEAT_STOPS.modernMorningStart);
    return lerpNumber(tDissolveEnd, tMorningEnd, local);
  }

  if (p <= OPENING_BEAT_STOPS.act1End) {
    const local =
      (p - OPENING_BEAT_STOPS.nightStart) /
      (OPENING_BEAT_STOPS.act1End - OPENING_BEAT_STOPS.nightStart);
    return lerpNumber(tMorningEnd, endTime, local);
  }

  return endTime;
}

/**
 * Generates 96 strictly ascending video sample timestamps with extra-dense sampling
 * across the iconic 0.33 -> 0.52 * duration cross-dissolve window (~00:05.0 -> 00:07.5)
 * so the hybrid ImageBitmap canvas scrubber achieves ultra-fluid dissolve transitions.
 */
export function buildStorefrontSampleTimestamps(
  duration: number,
  totalFrames = 96
): number[] {
  if (!Number.isFinite(duration) || duration <= 0 || totalFrames < 4) {
    return [];
  }

  const endTime = Math.max(0, duration - 0.12);
  const dissolveStart = Math.min(endTime, 0.33 * duration);
  const dissolveEnd = Math.min(endTime, 0.52 * duration);

  // Allocate ~42% of frames specifically to the 19% dissolve span (2.2x+ frame density!)
  const dissolveCount = Math.max(2, Math.round(totalFrames * 0.42));
  const remaining = totalFrames - dissolveCount;
  const preCount = Math.max(1, Math.round(remaining * 0.44));
  const postCount = Math.max(1, remaining - preCount);

  const result: number[] = [];

  // Segment 1: [0, dissolveStart)
  for (let i = 0; i < preCount; i++) {
    const t = preCount === 1 ? 0 : (i / preCount) * dissolveStart;
    result.push(t);
  }

  // Segment 2 (Extra-dense dissolve): [dissolveStart, dissolveEnd)
  for (let i = 0; i < dissolveCount; i++) {
    const t = dissolveStart + (i / dissolveCount) * (dissolveEnd - dissolveStart);
    result.push(t);
  }

  // Segment 3: [dissolveEnd, endTime] (inclusive of final glowing night frame)
  for (let i = 0; i < postCount; i++) {
    const frac = postCount === 1 ? 1 : i / (postCount - 1);
    const t = dissolveEnd + frac * (endTime - dissolveEnd);
    result.push(t);
  }

  return result;
}

/**
 * Builds a progressive two-pass extraction order:
 * - Pass 1 (16 anchor frames including 00:00, key dissolve frames, morning, and final night)
 *   makes the canvas responsive almost immediately.
 * - Pass 2 prioritizes remaining dissolve frames first, then fills the rest cleanly.
 */
export function buildProgressiveExtractionOrder(totalFrames: number): number[] {
  if (totalFrames <= 0) return [];
  const visited = new Uint8Array(totalFrames);
  const order: number[] = [];

  const pushIdx = (idx: number) => {
    const clamped = Math.min(totalFrames - 1, Math.max(0, Math.round(idx)));
    if (!visited[clamped]) {
      visited[clamped] = 1;
      order.push(clamped);
    }
  };

  // Pass 1: 16 evenly distributed anchors (always includes first & last frame)
  const anchorSteps = Math.min(16, totalFrames);
  for (let i = 0; i < anchorSteps; i++) {
    const frac = anchorSteps === 1 ? 0 : i / (anchorSteps - 1);
    pushIdx(frac * (totalFrames - 1));
  }

  // Pass 2A: Prioritize dense dissolve middle band first (~24..64 out of 96)
  const dissolveLow = Math.floor(totalFrames * 0.24);
  const dissolveHigh = Math.ceil(totalFrames * 0.68);
  for (let i = dissolveLow; i <= dissolveHigh; i++) {
    pushIdx(i);
  }

  // Pass 2B: Fill all remaining indices
  for (let i = 0; i < totalFrames; i++) {
    pushIdx(i);
  }

  return order;
}

/**
 * Finds the nearest available (non-null) cached frame index for a target video timestamp.
 * Uses binary search when fully populated and gracefully expands outward while loading.
 */
export function findNearestAvailableFrameIndex(
  timestamps: readonly number[],
  availableMask: readonly boolean[],
  targetTime: number
): number {
  const n = timestamps.length;
  if (n === 0) return -1;

  // Binary search for closest timestamp
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (timestamps[mid] < targetTime) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }

  let closest = lo;
  if (
    lo > 0 &&
    Math.abs(timestamps[lo - 1] - targetTime) <= Math.abs(timestamps[lo] - targetTime)
  ) {
    closest = lo - 1;
  }

  if (availableMask[closest]) {
    return closest;
  }

  // If still progressively populating, find nearest available index around closest
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let offset = 1; offset < n; offset++) {
    const left = closest - offset;
    const right = closest + offset;
    if (left >= 0 && availableMask[left]) {
      const dist = Math.abs(timestamps[left] - targetTime);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = left;
      }
    }
    if (right < n && availableMask[right]) {
      const dist = Math.abs(timestamps[right] - targetTime);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = right;
      }
    }
    if (bestIdx !== -1) {
      return bestIdx;
    }
  }

  return -1;
}

export interface CoverDrawRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

/**
 * Computes aspect-preserving object-cover drawImage coordinates anchored at (focalX, focalY).
 * Default focalY = 0.40 ensures the 4:3 storefront video framed on 16:9 desktop keeps
 * the tall red "Mer-Nel's" script sign cleanly visible at top AND street traffic visible below.
 */
export function computeCoverDrawRect(
  sourceW: number,
  sourceH: number,
  destW: number,
  destH: number,
  focalX = 0.5,
  focalY = 0.4
): CoverDrawRect {
  if (sourceW <= 0 || sourceH <= 0 || destW <= 0 || destH <= 0) {
    return { sx: 0, sy: 0, sw: 0, sh: 0, dx: 0, dy: 0, dw: 0, dh: 0 };
  }

  const srcAspect = sourceW / sourceH;
  const destAspect = destW / destH;
  const fx = clamp(focalX, 0, 1);
  const fy = clamp(focalY, 0, 1);

  let sx = 0;
  let sy = 0;
  let sw = sourceW;
  let sh = sourceH;

  if (destAspect > srcAspect) {
    // Destination is wider than source (e.g., 16:9 desktop displaying 4:3 storefront) -> crop vertically
    sh = sourceW / destAspect;
    sy = (sourceH - sh) * fy;
  } else {
    // Destination is taller than source -> crop horizontally
    sw = sourceH * destAspect;
    sx = (sourceW - sw) * fx;
  }

  return { sx, sy, sw, sh, dx: 0, dy: 0, dw: destW, dh: destH };
}

/**
 * Guard helper deciding whether to commit the lerped time to HTMLVideoElement.currentTime.
 * Uses tight minDelta (0.01s) so fallback video seeks stay crisp and responsive.
 */
export function shouldCommitVideoSeek(params: {
  proxyTime: number;
  currentTime: number;
  duration: number;
  readyState: number;
  minDelta?: number;
}): boolean {
  const { proxyTime, currentTime, duration, readyState, minDelta = 0.01 } = params;
  if (readyState < 2 || !Number.isFinite(duration) || duration <= 0) {
    return false;
  }
  if (!Number.isFinite(proxyTime)) {
    return false;
  }
  const safeCurrent = Number.isFinite(currentTime) ? currentTime : 0;
  return Math.abs(proxyTime - safeCurrent) > minDelta;
}

/**
 * Clamps scroll velocity into a vivid yet layout-stable variable-font weight range (320..760).
 */
export function computeVelocityWeight(
  scrollVelocityPxPerSec: number,
  baseWeight = 320,
  maxWeight = 760
): number {
  const speed = Math.abs(Number.isFinite(scrollVelocityPxPerSec) ? scrollVelocityPxPerSec : 0);
  const normalized = clamp(speed / 1600, 0, 1);
  return Math.round(baseWeight + normalized * (maxWeight - baseWeight));
}

/**
 * Editorial 12-column asymmetric monograph grid layout:
 * Cycles 7/5, 4/8, 6/6 pairings with alternating vertical stagger offsets (lg:mt-20)
 * so the gallery reads like a curated print exhibition rather than a uniform card grid.
 */
export function getEditorialPlateSpanClass(params: {
  featuredTier: 'flagship' | 'standard' | 'collection';
  indexInList: number;
  totalInList: number;
  activeCategory: string;
}): string {
  const { featuredTier, indexInList, totalInList, activeCategory } = params;

  if (featuredTier === 'collection') {
    return 'lg:col-span-12';
  }

  const isOddTrailingFiltered =
    activeCategory !== 'All' &&
    indexInList === totalInList - 1 &&
    totalInList % 2 === 1;

  if (isOddTrailingFiltered) {
    return 'lg:col-span-8 lg:col-start-3';
  }

  const slot = indexInList % 6;
  switch (slot) {
    case 0:
      return 'lg:col-span-7';
    case 1:
      return 'lg:col-span-5 lg:mt-20';
    case 2:
      return 'lg:col-span-4 lg:mt-16';
    case 3:
      return 'lg:col-span-8';
    case 4:
      return 'lg:col-span-6';
    case 5:
    default:
      return 'lg:col-span-6 lg:mt-20';
  }
}

export type FoundersStage = 'merle' | 'nelson' | 'diptych';

export interface FoundersStageReadout {
  beatIndex: 0 | 1 | 2 | 3 | 4 | 5;
  stage: FoundersStage;
  counterLabel: string;
  watermarkLabel: string;
  caption: string;
  roleLine: string;
}

const FOUNDERS_WATERMARK_BY_BEAT = ['1971', '1977', '1980', '1996', '500+', '1996'] as const;

/**
 * Pure synchronized stage resolver for the Chapter 04 Founders 6-Era Diptych Stage:
 * - Beats 1–2 (1971 UPLB, 1977 Home Kitchen): Stage A — Merle Mendoza Balicao
 * - Beats 3–4 (1980 Valentine's Heart, 1996 Lopez Avenue): Stage B — Nelson Balicao
 * - Beats 5–6 (500+ Cakes Daily, Living Legacy): Stage C — Diptych Union (Merle + Nelson · Mer-Nel’s)
 */
export function resolveFoundersStageState(rawBeatIndex: number): FoundersStageReadout {
  const safeIndex = Math.round(clamp(rawBeatIndex, 0, 5)) as 0 | 1 | 2 | 3 | 4 | 5;
  const counterLabel = `0${safeIndex + 1} / 06`;
  const watermarkLabel = FOUNDERS_WATERMARK_BY_BEAT[safeIndex];

  if (safeIndex <= 1) {
    return {
      beatIndex: safeIndex,
      stage: 'merle',
      counterLabel,
      watermarkLabel,
      caption: 'Merle Mendoza Balicao',
      roleLine:
        safeIndex === 0
          ? 'Co-Founder · 1971 UPLB Cafeteria Beginnings'
          : 'Co-Founder · 1977 Home Kitchen · 3 Orders a Day',
    };
  }

  if (safeIndex <= 3) {
    return {
      beatIndex: safeIndex,
      stage: 'nelson',
      counterLabel,
      watermarkLabel,
      caption: 'Nelson Balicao',
      roleLine:
        safeIndex === 2
          ? 'Co-Founder · IRRI Baker · 1980 Heart Cake Era'
          : 'Co-Founder · January 1996 · Lopez Avenue',
    };
  }

  return {
    beatIndex: safeIndex,
    stage: 'diptych',
    counterLabel,
    watermarkLabel,
    caption: 'Merle + Nelson · Mer-Nel’s',
    roleLine:
      safeIndex === 4
        ? 'Co-Founders · 500+ Cakes Daily · 100+ Employees'
        : 'Co-Founders · Los Baños, Laguna · Est. 1996',
  };
}

export interface PortraitTiltResult {
  rotateX: number;
  rotateY: number;
  sheenXPercent: number;
  sheenYPercent: number;
}

/**
 * Pure 3D perspective cursor tilt & diagonal studio specular sheen calculation
 * from normalized pointer coordinates relX, relY in [-1, 1].
 */
export function computePortraitTilt(
  relX: number,
  relY: number,
  maxDeg = 6
): PortraitTiltResult {
  const cx = clamp(relX, -1, 1);
  const cy = clamp(relY, -1, 1);
  const limit = Math.max(0, Number.isFinite(maxDeg) ? maxDeg : 6);
  return {
    rotateX: Number((-cy * limit).toFixed(2)),
    rotateY: Number((cx * limit).toFixed(2)),
    sheenXPercent: Number((cx * 42).toFixed(1)),
    sheenYPercent: Number((cy * 32).toFixed(1)),
  };
}

/**
 * Formats GSAP-animated numeric odometer counters cleanly without React re-renders.
 */
export function formatOdometerValue(value: number, suffix = '+'): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  return `${safe}${suffix}`;
}

export interface PlaceBoardsTelemetry {
  activePlateIndex: 0 | 1 | 2;
  counterLabel: '01 / 03' | '02 / 03' | '03 / 03';
  plateTitle: string;
  ridgelineProgress: number;
}

const PLACE_BOARD_PLATE_META = [
  { counterLabel: '01 / 03' as const, plateTitle: 'Plate I · Mount Makiling' },
  { counterLabel: '02 / 03' as const, plateTitle: 'Plate II · Los Baños & Laguna de Bay' },
  { counterLabel: '03 / 03' as const, plateTitle: 'Plate III · Topographic Elevation' },
] as const;

/**
 * Pure horizontal museum gallery telemetry resolver for Chapter 02 (PlaceBoardsSection):
 * Maps normalized 0.00 -> 1.00 horizontal scroll progress to active exhibition plate
 * (01/03 -> 03/03) and continuous bottom Makiling ridgeline stroke progress.
 */
export function computePlaceBoardsTelemetry(rawProgress: number): PlaceBoardsTelemetry {
  const p = clamp(rawProgress, 0, 1);
  let activePlateIndex: 0 | 1 | 2 = 0;
  if (p >= 0.7) {
    activePlateIndex = 2;
  } else if (p >= 0.36) {
    activePlateIndex = 1;
  }

  const meta = PLACE_BOARD_PLATE_META[activePlateIndex];
  return {
    activePlateIndex,
    counterLabel: meta.counterLabel,
    plateTitle: meta.plateTitle,
    ridgelineProgress: p,
  };
}

export const TIME_FLIES_DURATION_SEC = 20.0;
export const TIME_FLIES_FADE_START_SEC = 18.5;

export const TIME_FLIES_SUBTITLES = [
  '1996 · One street in Los Baños. Passing jeepneys, morning light, and a family prayer.',
  'Decades pass in a breath. The storefront changes. The chocolate cake stays.',
  'From three orders a day to over 500 cakes baked daily.',
  'And every night, the lights stay warm for the next celebration.',
] as const;

export type TimeFliesStage = 'playing' | 'fading' | 'complete';

export interface TimeFliesTelemetry {
  stage: TimeFliesStage;
  playbackRate: number;
  beatIndex: 0 | 1 | 2 | 3;
  subtitle: string;
  yearLabel: string;
  progress: number;
  fadeProgress: number;
}

/**
 * Pure 20-second TV "Time Flies" playback rate & narrative curve for Opening Stage 1:
 * - 0.0s – 5.5s (Old Storefront Daylight): brisk TV long-exposure ramp 0.95 -> 1.15
 * - 5.5s – 10.5s (Hero Dissolve): smooth slow-motion valley down to 0.45 across the old->new dissolve
 * - 10.5s – 15.5s (Modern Morning -> Late Afternoon): brisk ramp 0.85 -> 1.05
 * - 15.5s – 18.5s (Dusk -> Warm Glowing Night): gentle deceleration around ~0.55
 * - 18.5s – 20.0s (Cinematic Night Crossfade): hold glowing night & crossfade smoothly into Stage 2
 */
export function computeTimeFliesPlayback(rawElapsedSec: number): TimeFliesTelemetry {
  const t = clamp(rawElapsedSec, 0, TIME_FLIES_DURATION_SEC);
  const progress = clamp(t / TIME_FLIES_DURATION_SEC, 0, 1);

  let playbackRate = 1.0;
  let beatIndex: 0 | 1 | 2 | 3 = 0;

  if (t < 5.5) {
    beatIndex = 0;
    const local = t / 5.5;
    playbackRate = lerpNumber(0.95, 1.15, local);
  } else if (t < 10.5) {
    beatIndex = 1;
    const local = (t - 5.5) / 5.0;
    // Ease gently down into 0.45 hero slow-motion valley and hold low across the dissolve
    playbackRate = local < 0.2 ? lerpNumber(0.75, 0.45, local / 0.2) : 0.45;
  } else if (t < 15.5) {
    beatIndex = 2;
    const local = (t - 10.5) / 5.0;
    playbackRate = lerpNumber(0.85, 1.05, local);
  } else {
    beatIndex = 3;
    const local = clamp((t - 15.5) / 3.0, 0, 1);
    playbackRate = lerpNumber(0.62, 0.48, local);
  }

  let stage: TimeFliesStage = 'playing';
  let fadeProgress = 0;
  if (t >= TIME_FLIES_DURATION_SEC) {
    stage = 'complete';
    fadeProgress = 1;
  } else if (t >= TIME_FLIES_FADE_START_SEC) {
    stage = 'fading';
    fadeProgress = clamp((t - TIME_FLIES_FADE_START_SEC) / 1.5, 0, 1);
  }

  // Rolling year across 0 -> 18.2s: 1996 -> 2006 -> 2016 -> PRESENT
  let yearLabel = '1996';
  if (t >= 17.6) {
    yearLabel = 'PRESENT';
  } else if (t > 0.35) {
    const yrFrac = clamp(t / 17.6, 0, 1);
    yearLabel = String(Math.round(1996 + yrFrac * 29));
  }

  return {
    stage,
    playbackRate: Number(playbackRate.toFixed(3)),
    beatIndex,
    subtitle: TIME_FLIES_SUBTITLES[beatIndex],
    yearLabel,
    progress,
    fadeProgress,
  };
}

