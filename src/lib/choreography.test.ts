import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProgressiveExtractionOrder,
  buildStorefrontSampleTimestamps,
  computeCoverDrawRect,
  computeOpeningTelemetry,
  computePlaceBoardsTelemetry,
  computePortraitTilt,
  computeTimeFliesPlayback,
  computeVelocityWeight,
  computeVideoProxyTarget,
  findNearestAvailableFrameIndex,
  formatEraYearReadout,
  formatOdometerValue,
  getEditorialPlateSpanClass,
  lerpNumber,
  resolveFoundersStageState,
  shouldCommitVideoSeek,
} from './choreography';

test('Opening telemetry maps Concept A 3-Act arc (0.00-0.56 Storefront -> 0.56-0.76 Closed Box -> 0.76-1.00 Heart Cake)', () => {
  // Act 01: 0.00 -> 0.06 masthead hold on 00:00
  const hold = computeOpeningTelemetry(0.03);
  assert.equal(hold.activePhase, 'storefront-time');
  assert.equal(hold.videoProgress, 0);
  assert.equal(hold.storefrontChapterIndex, 0);
  assert.equal(hold.storefrontEra, 'Original Storefront · Daylight');
  assert.equal(hold.eraYearLabel, '1996');

  // 0.06 -> 0.20 Old Storefront Daylight
  const oldDaylight = computeOpeningTelemetry(0.14);
  assert.equal(oldDaylight.activePhase, 'storefront-time');
  assert.equal(oldDaylight.storefrontChapterIndex, 0);
  assert.equal(oldDaylight.storefrontEra, 'Original Storefront · Daylight');

  // 0.20 -> 0.36 Slow-Motion Hero Dissolve (~115vh scroll runway)
  const dissolve = computeOpeningTelemetry(0.28);
  assert.equal(dissolve.activePhase, 'storefront-time');
  assert.equal(dissolve.storefrontChapterIndex, 1);
  assert.equal(dissolve.storefrontEra, 'Decades Dissolve');

  // 0.36 -> 0.46 Modern Storefront Morning
  const morning = computeOpeningTelemetry(0.41);
  assert.equal(morning.activePhase, 'storefront-time');
  assert.equal(morning.storefrontChapterIndex, 2);
  assert.equal(morning.storefrontEra, 'Modern Storefront · Morning');

  // 0.46 -> 0.56 Afternoon -> Dusk -> Glowing Night
  const dusk = computeOpeningTelemetry(0.51);
  assert.equal(dusk.activePhase, 'storefront-time');
  assert.equal(dusk.storefrontChapterIndex, 3);
  assert.equal(dusk.storefrontEra, 'Modern Storefront · Night');

  // End of Act 01 settles at PRESENT
  const nightSettle = computeOpeningTelemetry(0.555);
  assert.equal(nightSettle.eraYearLabel, 'PRESENT');

  // Act 02: 0.56 -> 0.76 Carried Home (Closed Red Box)
  assert.equal(computeOpeningTelemetry(0.56).activePhase, 'closed-box');
  assert.equal(computeOpeningTelemetry(0.68).activePhase, 'closed-box');
  assert.equal(computeOpeningTelemetry(0.68).videoProgress, 1);

  // Act 03: 0.76 -> 1.00 The Heart of Mer-Nel's (8" Heart Choco Delight)
  assert.equal(computeOpeningTelemetry(0.76).activePhase, 'heart-cake');
  assert.equal(computeOpeningTelemetry(0.98).activePhase, 'heart-cake');
});

test('computeVideoProxyTarget implements Concept A non-linear piecewise curve across 0.00-0.56', () => {
  const duration = 14.62;
  const endTime = duration - 0.12;

  assert.equal(computeVideoProxyTarget(0.25, Number.NaN), null);
  assert.equal(computeVideoProxyTarget(0.25, 0), null);

  // 0.00 -> 0.06 held strictly at 00:00 while opening masthead clears
  assert.equal(computeVideoProxyTarget(0.0, duration), 0);
  assert.equal(computeVideoProxyTarget(0.06, duration), 0);

  // 0.06 -> 0.20 maps 0 -> 0.34 * duration
  const tOldEnd = computeVideoProxyTarget(0.20, duration);
  assert.ok(tOldEnd !== null && Math.abs(tOldEnd - 0.34 * duration) < 0.001);

  // 0.20 -> 0.36 (Slow-Motion Hero Dissolve): maps 0.34 -> 0.50 * duration
  const tDissolveMid = computeVideoProxyTarget(0.28, duration);
  assert.ok(tDissolveMid !== null && Math.abs(tDissolveMid - 0.42 * duration) < 0.001);

  const tDissolveEnd = computeVideoProxyTarget(0.36, duration);
  assert.ok(tDissolveEnd !== null && Math.abs(tDissolveEnd - 0.50 * duration) < 0.001);

  // 0.36 -> 0.46 maps 0.50 -> 0.70 * duration
  const tMorningEnd = computeVideoProxyTarget(0.46, duration);
  assert.ok(tMorningEnd !== null && Math.abs(tMorningEnd - 0.70 * duration) < 0.001);

  // 0.46 -> 0.56 maps 0.70 * duration -> duration - 0.12
  const tNightEnd = computeVideoProxyTarget(0.56, duration);
  assert.ok(tNightEnd !== null && Math.abs(tNightEnd - endTime) < 0.001);

  // 0.56 -> 1.00 stays parked cleanly on final glowing night frame
  assert.equal(computeVideoProxyTarget(0.85, duration), tNightEnd);
});

test('buildStorefrontSampleTimestamps samples 96 frames densely across the 0.33-0.52 dissolve window', () => {
  const duration = 14.62;
  const stamps = buildStorefrontSampleTimestamps(duration, 96);
  assert.equal(stamps.length, 96);
  assert.equal(stamps[0], 0);
  assert.ok(Math.abs(stamps[95] - (duration - 0.12)) < 0.001);

  for (let i = 1; i < stamps.length; i++) {
    assert.ok(stamps[i] > stamps[i - 1], `timestamp ${i} must increase`);
  }

  const dissolveFrames = stamps.filter(
    (t) => t >= 0.33 * duration - 1e-6 && t <= 0.52 * duration + 1e-6
  );
  assert.ok(
    dissolveFrames.length >= 38,
    `expected >=38 frames in dissolve window, got ${dissolveFrames.length}`
  );

  const order = buildProgressiveExtractionOrder(96);
  assert.equal(order.length, 96);
  assert.equal(order[0], 0);
  assert.equal(new Set(order).size, 96);
});

test('findNearestAvailableFrameIndex resolves exact nearest frame and handles sparse progressive caches', () => {
  const stamps = [0, 2, 5, 6, 7, 10, 14];
  const fullMask = stamps.map(() => true);
  assert.equal(findNearestAvailableFrameIndex(stamps, fullMask, 5.8), 3);
  assert.equal(findNearestAvailableFrameIndex(stamps, fullMask, 0), 0);
  assert.equal(findNearestAvailableFrameIndex(stamps, fullMask, 14), 6);

  const sparseMask = [true, false, false, true, false, false, true];
  assert.equal(findNearestAvailableFrameIndex(stamps, sparseMask, 5.2), 3);
  assert.equal(findNearestAvailableFrameIndex(stamps, sparseMask, 12.5), 6);
});

test('computeCoverDrawRect anchors 4:3 storefront video at focalY=0.40 on 16:9 desktop to preserve top sign', () => {
  const rect = computeCoverDrawRect(1200, 900, 1440, 810, 0.5, 0.4);
  assert.equal(rect.sx, 0);
  assert.equal(rect.sw, 1200);
  assert.ok(Math.abs(rect.sh - 675) < 0.01);
  assert.ok(Math.abs(rect.sy - 90) < 0.01);
  assert.equal(rect.dw, 1440);
  assert.equal(rect.dh, 810);
});

test('formatEraYearReadout transitions smoothly from 1996 to PRESENT', () => {
  assert.equal(formatEraYearReadout(0), '1996');
  assert.equal(formatEraYearReadout(0.5), '2011');
  assert.equal(formatEraYearReadout(0.96), 'PRESENT');
  assert.equal(formatEraYearReadout(1), 'PRESENT');
});

test('lerpNumber smoothly interpolates toward target and clamps factor', () => {
  assert.equal(lerpNumber(0, 10, 0.25), 2.5);
  assert.equal(lerpNumber(4, 10, 1.5), 10);
  assert.equal(lerpNumber(4, 10, -0.5), 4);
});

test('shouldCommitVideoSeek guards against unready decoder states and sub-frame deltas (0.01s)', () => {
  assert.equal(
    shouldCommitVideoSeek({
      proxyTime: 5,
      currentTime: 0,
      duration: 15,
      readyState: 1,
    }),
    false
  );

  assert.equal(
    shouldCommitVideoSeek({
      proxyTime: 5.008,
      currentTime: 5.0,
      duration: 15,
      readyState: 4,
      minDelta: 0.01,
    }),
    false
  );

  assert.equal(
    shouldCommitVideoSeek({
      proxyTime: 5.02,
      currentTime: 5.0,
      duration: 15,
      readyState: 4,
      minDelta: 0.01,
    }),
    true
  );
});

test('computeVelocityWeight clamps variable font weight across 320-760 without exceeding safe range', () => {
  assert.equal(computeVelocityWeight(0, 320, 760), 320);
  assert.equal(computeVelocityWeight(10000, 320, 760), 760);
  assert.equal(computeVelocityWeight(-800, 320, 760), 540);
});

test('getEditorialPlateSpanClass alternates 7/5, 4/8, 6/6 asymmetric monograph pairings with vertical stagger', () => {
  const spans = Array.from({ length: 6 }, (_, indexInList) =>
    getEditorialPlateSpanClass({
      featuredTier: indexInList < 2 ? 'flagship' : 'standard',
      indexInList,
      totalInList: 13,
      activeCategory: 'All',
    })
  );

  assert.equal(spans[0], 'lg:col-span-7');
  assert.equal(spans[1], 'lg:col-span-5 lg:mt-20');
  assert.equal(spans[2], 'lg:col-span-4 lg:mt-16');
  assert.equal(spans[3], 'lg:col-span-8');
  assert.equal(spans[4], 'lg:col-span-6');
  assert.equal(spans[5], 'lg:col-span-6 lg:mt-20');

  assert.equal(
    getEditorialPlateSpanClass({
      featuredTier: 'collection',
      indexInList: 12,
      totalInList: 13,
      activeCategory: 'All',
    }),
    'lg:col-span-12'
  );
});

test('resolveFoundersStageState maps 6-era timeline across Merle (1971/1977), Nelson (1980/1996), and Diptych (500+/Legacy)', () => {
  const b0 = resolveFoundersStageState(0);
  assert.equal(b0.stage, 'merle');
  assert.equal(b0.counterLabel, '01 / 06');
  assert.equal(b0.watermarkLabel, '1971');
  assert.equal(b0.caption, 'Merle Mendoza Balicao');

  const b1 = resolveFoundersStageState(1);
  assert.equal(b1.stage, 'merle');
  assert.equal(b1.counterLabel, '02 / 06');
  assert.equal(b1.watermarkLabel, '1977');

  const b2 = resolveFoundersStageState(2);
  assert.equal(b2.stage, 'nelson');
  assert.equal(b2.counterLabel, '03 / 06');
  assert.equal(b2.watermarkLabel, '1980');
  assert.equal(b2.caption, 'Nelson Balicao');

  const b3 = resolveFoundersStageState(3);
  assert.equal(b3.stage, 'nelson');
  assert.equal(b3.counterLabel, '04 / 06');
  assert.equal(b3.watermarkLabel, '1996');

  const b4 = resolveFoundersStageState(4);
  assert.equal(b4.stage, 'diptych');
  assert.equal(b4.counterLabel, '05 / 06');
  assert.equal(b4.watermarkLabel, '500+');
  assert.equal(b4.caption, 'Merle + Nelson · Mer-Nel’s');

  const b5 = resolveFoundersStageState(5);
  assert.equal(b5.stage, 'diptych');
  assert.equal(b5.counterLabel, '06 / 06');
  assert.equal(b5.watermarkLabel, '1996');

  // Out-of-range clamping
  assert.equal(resolveFoundersStageState(-4).counterLabel, '01 / 06');
  assert.equal(resolveFoundersStageState(99).stage, 'diptych');
  assert.equal(resolveFoundersStageState(99).counterLabel, '06 / 06');
});

test('computePortraitTilt clamps pointer coordinates and computes smooth 3D rotation and sheen offsets', () => {
  const center = computePortraitTilt(0, 0, 6);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.sheenXPercent, 0);

  const topRight = computePortraitTilt(1, -1, 6);
  assert.equal(topRight.rotateX, 6);
  assert.equal(topRight.rotateY, 6);
  assert.equal(topRight.sheenXPercent, 42);
  assert.equal(topRight.sheenYPercent, -32);

  // Clamps out-of-bounds values cleanly
  const clamped = computePortraitTilt(5, 5, 6);
  assert.equal(clamped.rotateX, -6);
  assert.equal(clamped.rotateY, 6);
});

test('formatOdometerValue formats animated counters cleanly', () => {
  assert.equal(formatOdometerValue(500, '+'), '500+');
  assert.equal(formatOdometerValue(99.6, '+'), '100+');
  assert.equal(formatOdometerValue(-5, '+'), '0+');
  assert.equal(formatOdometerValue(3, ''), '3');
});

test('computePlaceBoardsTelemetry maps horizontal exhibition scroll across Plates I, II, and III', () => {
  const p0 = computePlaceBoardsTelemetry(0);
  assert.equal(p0.activePlateIndex, 0);
  assert.equal(p0.counterLabel, '01 / 03');
  assert.equal(p0.plateTitle, 'Plate I · Mount Makiling');
  assert.equal(p0.ridgelineProgress, 0);

  const pMid = computePlaceBoardsTelemetry(0.52);
  assert.equal(pMid.activePlateIndex, 1);
  assert.equal(pMid.counterLabel, '02 / 03');
  assert.equal(pMid.plateTitle, 'Plate II · Los Baños & Laguna de Bay');
  assert.equal(pMid.ridgelineProgress, 0.52);

  const pEnd = computePlaceBoardsTelemetry(0.88);
  assert.equal(pEnd.activePlateIndex, 2);
  assert.equal(pEnd.counterLabel, '03 / 03');
  assert.equal(pEnd.plateTitle, 'Plate III · Topographic Elevation');

  // Clamping guard
  assert.equal(computePlaceBoardsTelemetry(-0.5).ridgelineProgress, 0);
  assert.equal(computePlaceBoardsTelemetry(1.8).counterLabel, '03 / 03');
  assert.equal(computePlaceBoardsTelemetry(1.8).ridgelineProgress, 1);
});

test('computeTimeFliesPlayback drives the 20s TV Time-Flies speed curve, subtitles, rolling year, and night fade', () => {
  // 0.0s – 5.5s: Old storefront daylight brisk ramp (0.95 -> 1.15)
  const start = computeTimeFliesPlayback(0);
  assert.equal(start.stage, 'playing');
  assert.equal(start.beatIndex, 0);
  assert.equal(start.playbackRate, 0.95);
  assert.equal(start.yearLabel, '1996');
  assert.ok(start.subtitle.includes('1996'));

  const preDissolve = computeTimeFliesPlayback(5.0);
  assert.equal(preDissolve.beatIndex, 0);
  assert.ok(preDissolve.playbackRate > 1.1 && preDissolve.playbackRate <= 1.15);

  // 5.5s – 10.5s: Hero dissolve slow-motion (~0.45)
  const dissolveMid = computeTimeFliesPlayback(8.0);
  assert.equal(dissolveMid.beatIndex, 1);
  assert.equal(dissolveMid.playbackRate, 0.45);
  assert.ok(dissolveMid.subtitle.includes('Decades pass in a breath'));

  // 10.5s – 15.5s: Modern morning -> late afternoon brisk ramp (0.85 -> 1.05)
  const modernMid = computeTimeFliesPlayback(13.0);
  assert.equal(modernMid.beatIndex, 2);
  assert.ok(Math.abs(modernMid.playbackRate - 0.95) < 0.01);
  assert.ok(modernMid.subtitle.includes('500 cakes baked daily'));

  // 15.5s – 18.5s: Dusk -> glowing night gentle deceleration (~0.55)
  const night = computeTimeFliesPlayback(17.0);
  assert.equal(night.beatIndex, 3);
  assert.ok(night.playbackRate >= 0.48 && night.playbackRate <= 0.62);
  assert.ok(night.subtitle.includes('lights stay warm'));

  // 18.5s – 20.0s: Gradual night crossfade
  const fading = computeTimeFliesPlayback(19.25);
  assert.equal(fading.stage, 'fading');
  assert.equal(fading.yearLabel, 'PRESENT');
  assert.ok(Math.abs(fading.fadeProgress - 0.5) < 0.01);

  // 20.0s: Complete
  const complete = computeTimeFliesPlayback(20.0);
  assert.equal(complete.stage, 'complete');
  assert.equal(complete.fadeProgress, 1);
  assert.equal(complete.progress, 1);
});

