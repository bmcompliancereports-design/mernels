import test from 'node:test';
import assert from 'node:assert/strict';
import {
  shouldBindNativeScrollBridge,
  shouldEnableLenis,
} from './motionConfig';

test('shouldEnableLenis disables Lenis on coarse pointer (iOS/Android touch)', () => {
  assert.equal(
    shouldEnableLenis({
      isReducedMotion: false,
      isCoarsePointer: true,
      viewportWidth: 1280,
    }),
    false
  );
  assert.equal(
    shouldBindNativeScrollBridge({
      isReducedMotion: false,
      isCoarsePointer: true,
      viewportWidth: 1280,
    }),
    true
  );
});

test('shouldEnableLenis disables Lenis on mobile/tablet viewports < 1024px even with fine pointer', () => {
  assert.equal(
    shouldEnableLenis({
      isReducedMotion: false,
      isCoarsePointer: false,
      viewportWidth: 390,
    }),
    false
  );
  assert.equal(
    shouldEnableLenis({
      isReducedMotion: false,
      isCoarsePointer: false,
      viewportWidth: 1023,
    }),
    false
  );
  assert.equal(
    shouldBindNativeScrollBridge({
      isReducedMotion: false,
      isCoarsePointer: false,
      viewportWidth: 390,
    }),
    true
  );
});

test('shouldEnableLenis enables Lenis on desktop fine-pointer >= 1024px when motion is allowed', () => {
  assert.equal(
    shouldEnableLenis({
      isReducedMotion: false,
      isCoarsePointer: false,
      viewportWidth: 1024,
    }),
    true
  );
  assert.equal(
    shouldEnableLenis({
      isReducedMotion: false,
      isCoarsePointer: false,
      viewportWidth: 1440,
    }),
    true
  );
  assert.equal(
    shouldBindNativeScrollBridge({
      isReducedMotion: false,
      isCoarsePointer: false,
      viewportWidth: 1440,
    }),
    false
  );
});

test('shouldEnableLenis and native bridge both stay off when prefers-reduced-motion: reduce is active', () => {
  assert.equal(
    shouldEnableLenis({
      isReducedMotion: true,
      isCoarsePointer: false,
      viewportWidth: 1440,
    }),
    false
  );
  assert.equal(
    shouldBindNativeScrollBridge({
      isReducedMotion: true,
      isCoarsePointer: true,
      viewportWidth: 390,
    }),
    false
  );
});
