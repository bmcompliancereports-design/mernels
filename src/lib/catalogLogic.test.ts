import test from 'node:test';
import assert from 'node:assert/strict';
import { CAKE_COLLECTION, YEMA_VERIFIED_VARIANTS } from '../data/catalog';
import {
  buildDemoOrderSlip,
  filterCatalog,
  formatPhpPrice,
  formatPriceListCell,
  validateDemoOrder,
} from './catalogLogic';

test('catalog contains all 21 documented Mer-Nel’s cakes with real studio photographs', () => {
  assert.equal(CAKE_COLLECTION.length, 21);
  assert.equal(YEMA_VERIFIED_VARIANTS.length, 9);

  const uniqueIds = new Set(CAKE_COLLECTION.map((c) => c.id));
  assert.equal(uniqueIds.size, 21);

  for (const cake of CAKE_COLLECTION) {
    assert.ok(cake.photoSrc && cake.photoSrc.startsWith('/assets/cakes/'), `${cake.id} missing photoSrc`);
  }

  const yemaItems = CAKE_COLLECTION.filter((c) => c.category === 'Yema-Filled Series');
  assert.equal(yemaItems.length, 9);
});

test('filterCatalog returns accurate subsets for every category and search query', () => {
  assert.equal(filterCatalog(CAKE_COLLECTION, 'All').length, 21);
  assert.equal(filterCatalog(CAKE_COLLECTION, 'Signature Chocolate').length, 6);
  assert.equal(filterCatalog(CAKE_COLLECTION, 'Classic Floral').length, 2);
  assert.equal(filterCatalog(CAKE_COLLECTION, 'Specialty & Fruit').length, 3);
  assert.equal(filterCatalog(CAKE_COLLECTION, 'Yema-Filled Series').length, 9);
  assert.equal(filterCatalog(CAKE_COLLECTION, 'Celebration & Party Sizes').length, 1);

  // Search filtering
  assert.equal(filterCatalog(CAKE_COLLECTION, 'All', 'blitz').length, 1);
  assert.equal(filterCatalog(CAKE_COLLECTION, 'All', 'yema').length, 9);
  assert.equal(filterCatalog(CAKE_COLLECTION, 'Signature Chocolate', 'mocha').length, 1);
});

test('formatPhpPrice and formatPriceListCell never invent fake prices', () => {
  assert.equal(formatPhpPrice(undefined), null);
  assert.equal(formatPhpPrice(0), null);
  assert.equal(formatPhpPrice(-200), null);
  assert.equal(formatPhpPrice(850), '₱850');
  assert.equal(formatPhpPrice(1450), '₱1,450');
  assert.equal(formatPhpPrice(undefined, '₱420 – ₱650'), '₱420 – ₱650');

  assert.equal(formatPriceListCell(undefined), 'Inquire / Seasonal');
  assert.equal(formatPriceListCell(790), '₱790');
});

test('validateDemoOrder rejects empty required fields and accepts valid demo pickup input', () => {
  const invalid = validateDemoOrder({
    cakeId: 'heart-choco-delight-8-inch',
    sizeOrVariant: '8” Heart',
    dedication: '',
    guestName: '',
    contactNumber: '123',
    pickupWindow: 'Morning · 09:00 – 11:30',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.guestName);
  assert.ok(invalid.errors.contactNumber);

  const valid = validateDemoOrder({
    cakeId: 'round-pandan-yema-8-inch',
    sizeOrVariant: '8” Round',
    dedication: 'Happy Anniversary!',
    guestName: 'Maria Santos',
    contactNumber: '0917 555 0192',
    pickupWindow: 'Morning · 09:00 – 11:30',
  });
  assert.equal(valid.valid, true);

  const slip = buildDemoOrderSlip({
    cakeId: 'round-pandan-yema-8-inch',
    sizeOrVariant: '8” Round',
    dedication: 'Happy Anniversary!',
    guestName: 'Maria Santos',
    contactNumber: '0917 555 0192',
    pickupWindow: 'Morning · 09:00 – 11:30',
  });
  assert.equal(slip.isDemo, true);
  assert.equal(slip.cakeName, '8” Round Pandan with Yema Filling');
  assert.equal(slip.careNote, 'KEEP REFRIGERATED');
  assert.ok(slip.referenceCode.startsWith('DEMO-LB-MAR-'));
});
