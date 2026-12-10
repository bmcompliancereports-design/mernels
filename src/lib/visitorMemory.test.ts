import test from 'node:test';
import assert from 'node:assert/strict';
import type { CarriedDedication } from './dedicationLogic';
import {
  formatWelcomeBackMessage,
  loadVisitorMemory,
  saveVisitorMemory,
  VISITOR_MEMORY_KEY,
  type StorageLike,
} from './visitorMemory';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

const SAMPLE_DEDICATION: CarriedDedication = {
  line1: 'Happy Birthday Nanay',
  line2: 'From Los Baños',
  icingColorId: 'classic-white',
  icingColorHex: '#FFFDF8',
  icingColorLabel: 'Classic White',
  meaningKey: 'birthday',
  meaningTitle: 'Family Table Tradition',
  meaningEra: '1977 · Home Kitchen',
};

test('saveVisitorMemory and loadVisitorMemory round-trip dedication and Red Box Club pass cleanly', () => {
  const store = createMemoryStorage();
  const saved = saveVisitorMemory(
    {
      dedication: SAMPLE_DEDICATION,
      member: {
        isMember: true,
        memberName: 'Elena Santos',
        memberId: 'MN-LB-1996',
        homeBranchId: 'lopez-ave',
        heartsCount: 3,
      },
    },
    store
  );
  assert.equal(saved, true);

  const loaded = loadVisitorMemory(store);
  assert.ok(loaded);
  assert.equal(loaded.dedication?.line1, 'Happy Birthday Nanay');
  assert.equal(loaded.dedication?.icingColorId, 'classic-white');
  assert.equal(loaded.member?.memberName, 'Elena Santos');
  assert.equal(loaded.member?.heartsCount, 3);
});

test('loadVisitorMemory safely rejects corrupt JSON and empty records', () => {
  const store = createMemoryStorage();
  store.setItem(VISITOR_MEMORY_KEY, '{not-valid-json');
  assert.equal(loadVisitorMemory(store), null);

  saveVisitorMemory({ dedication: null, member: null }, store);
  assert.equal(store.getItem(VISITOR_MEMORY_KEY), null);
  assert.equal(loadVisitorMemory(store), null);
});

test('formatWelcomeBackMessage formats combined, member-only, and dedication-only copy accurately', () => {
  const both = formatWelcomeBackMessage({
    dedication: SAMPLE_DEDICATION,
    member: {
      isMember: true,
      memberName: 'Elena Santos',
      memberId: 'MN-LB-1996',
      homeBranchId: 'lopez-ave',
      heartsCount: 5,
    },
  });
  assert.equal(
    both,
    'Welcome back, Elena Santos · Your Red Box Pass (5/8 Hearts) & Dedication are saved.'
  );

  const memberOnly = formatWelcomeBackMessage({
    dedication: null,
    member: {
      isMember: true,
      memberName: 'Marco',
      memberId: 'MN-LB-2024',
      homeBranchId: 'lopez-ave',
      heartsCount: 2,
    },
  });
  assert.equal(memberOnly, 'Welcome back, Marco · Your Red Box Pass (2/8 Hearts) is saved.');

  const dedicationOnly = formatWelcomeBackMessage({
    dedication: SAMPLE_DEDICATION,
    member: {
      isMember: false,
      memberName: '',
      memberId: 'MN-0',
      homeBranchId: 'lopez-ave',
      heartsCount: 0,
    },
  });
  assert.equal(
    dedicationOnly,
    'Welcome back · Your piped cake dedication is saved for pickup.'
  );

  assert.equal(formatWelcomeBackMessage({ dedication: null, member: null }), null);
});
