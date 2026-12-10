import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ICING_SWATCHES,
  formatCombinedBoxNote,
  getIcingSwatchById,
  resolveDedicationMeaning,
} from './dedicationLogic';

test('resolveDedicationMeaning detects Graduation / UPLB / Sablay / Iskolar keywords', () => {
  const m1 = resolveDedicationMeaning('Happy Graduation!', 'Iskolar ng Bayan, Miguel');
  assert.equal(m1.key, 'graduation');
  assert.equal(m1.title, 'From UPLB’s Cafeteria in 1971 to Your Milestone');

  const m2 = resolveDedicationMeaning('Sablay Day 2026', 'Proud UPLB Cum Laude');
  assert.equal(m2.key, 'graduation');
});

test('resolveDedicationMeaning detects Birthday & Family keywords', () => {
  const m1 = resolveDedicationMeaning('Happy 60th Birthday', 'To our dearest Mama');
  assert.equal(m1.key, 'birthday');
  assert.equal(m1.title, 'Baked for the Family Table Since 1977');

  const m2 = resolveDedicationMeaning('Maligayang Kaarawan', 'Tatay Ernesto');
  assert.equal(m2.key, 'birthday');
});

test('resolveDedicationMeaning detects Anniversary / Valentine / Love / Heart keywords', () => {
  const m1 = resolveDedicationMeaning('Happy Anniversary!', '25 Years Together');
  assert.equal(m1.key, 'anniversary');
  assert.equal(m1.title, 'A Partnership Written in Chocolate Since 1980');

  const m2 = resolveDedicationMeaning('Happy Valentine’s Day', 'Mahal ko');
  assert.equal(m2.key, 'anniversary');
});

test('resolveDedicationMeaning falls back to Every Celebration Has a Name for general & custom dedications', () => {
  const m1 = resolveDedicationMeaning('Congratulations!', 'Board Exam Passer, Marco');
  assert.equal(m1.key, 'celebration');
  assert.equal(m1.title, 'Every Celebration Has a Name');

  const m2 = resolveDedicationMeaning('Welcome Home', 'Ate Clara');
  // Note: 'Ate' matches family/birthday; test pure Welcome Home custom message
  assert.equal(m2.key, 'birthday');

  const m3 = resolveDedicationMeaning('Welcome Home!', 'Los Baños missed you');
  assert.equal(m3.key, 'celebration');
  assert.equal(m3.title, 'Every Celebration Has a Name');
});

test('formatCombinedBoxNote joins and caps cleanly within 48 chars and icing swatches resolve accurately', () => {
  assert.equal(
    formatCombinedBoxNote('Happy Graduation!', 'Iskolar ng Bayan, Miguel', 48),
    'Happy Graduation! — Iskolar ng Bayan, Miguel'
  );
  assert.equal(formatCombinedBoxNote('', 'Only Line Two', 48), 'Only Line Two');
  assert.equal(formatCombinedBoxNote('   ', '   ', 48), '');

  const truncated = formatCombinedBoxNote(
    'Happy 60th Diamond Celebration Day',
    'To the Most Wonderful Los Baños Family Ever',
    48
  );
  assert.ok(truncated.length <= 48);
  assert.ok(truncated.endsWith('…'));

  assert.equal(ICING_SWATCHES.length, 4);
  assert.equal(getIcingSwatchById('warm-cream-gold').hex, '#F6E2A6');
});
