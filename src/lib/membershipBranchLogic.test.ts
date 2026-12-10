import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AREA_PRESETS,
  MER_NELS_BRANCHES,
  buildRouteArcPath,
  computeDistanceKm,
  projectLagunaCoord,
  rankBranchesByDistance,
} from '../data/branches';
import {
  HEARTS_TARGET,
  MEMBERSHIP_FEE_PHP,
  RED_BOX_CLUB_INCLUSIONS,
  advanceHeartStamps,
  computeDemoOrderPricing,
  generateDemoMemberId,
} from './membershipBranchLogic';

test('branch directory has all 6 verified Mer-Nel’s branches with real coordinates', () => {
  assert.equal(MER_NELS_BRANCHES.length, 6);
  assert.equal(AREA_PRESETS.length, 6);
  const lopez = MER_NELS_BRANCHES.find((b) => b.id === 'lopez-avenue');
  assert.ok(lopez);
  assert.equal(lopez.phone, '(049) 536-1145');
  assert.equal(lopez.hasExpressLane, true);
});

test('computeDistanceKm calculates accurate Haversine distances in km', () => {
  // Identical coordinates = 0 km
  assert.equal(computeDistanceKm(14.1674, 121.2435, 14.1674, 121.2435), 0);

  // Lopez Ave to Mer-Nel's Place Maahas (~1.7 km)
  const lbToMaahas = computeDistanceKm(14.1674, 121.2435, 14.1708, 121.2587);
  assert.ok(lbToMaahas >= 1.4 && lbToMaahas <= 2.2, `Expected ~1.7km, got ${lbToMaahas}`);

  // Lopez Ave to Lipa City (~26-27 km)
  const lbToLipa = computeDistanceKm(14.1674, 121.2435, 13.9411, 121.1631);
  assert.ok(lbToLipa >= 24 && lbToLipa <= 29, `Expected ~26.6km, got ${lbToLipa}`);
});

test('rankBranchesByDistance picks exact nearest branch for every area preset', () => {
  const cases: Array<{ presetId: string; expectedBranchId: string }> = [
    { presetId: 'uplb', expectedBranchId: 'lopez-avenue' },
    { presetId: 'maahas', expectedBranchId: 'maahas-place' },
    { presetId: 'calamba', expectedBranchId: 'sm-calamba' },
    { presetId: 'sta-rosa', expectedBranchId: 'target-mall-sta-rosa' },
    { presetId: 'santo-tomas', expectedBranchId: 'santo-tomas' },
    { presetId: 'lipa', expectedBranchId: 'lipa-city' },
  ];

  for (const c of cases) {
    const preset = AREA_PRESETS.find((p) => p.id === c.presetId)!;
    const ranked = rankBranchesByDistance(preset.lat, preset.lng);
    assert.equal(ranked[0].id, c.expectedBranchId, `Nearest for ${c.presetId}`);
    assert.equal(ranked[0].isNearest, true);
    assert.equal(ranked[1].isNearest, false);
    assert.ok(ranked[0].distanceKm <= ranked[1].distanceKm);
  }
});

test('projectLagunaCoord and buildRouteArcPath return valid bounded SVG coordinates', () => {
  for (const branch of MER_NELS_BRANCHES) {
    const pt = projectLagunaCoord(branch.lat, branch.lng);
    assert.ok(pt.x >= 50 && pt.x <= 560);
    assert.ok(pt.y >= 40 && pt.y <= 390);
  }
  const arc = buildRouteArcPath({ x: 272, y: 152 }, { x: 421, y: 179 });
  assert.ok(arc.startsWith('M 272 152 Q '));
  assert.ok(arc.endsWith(' 421 179'));
});

test('Red Box Club membership constants, deterministic ID, and 8-heart stamp progression', () => {
  assert.equal(MEMBERSHIP_FEE_PHP, 199);
  assert.equal(HEARTS_TARGET, 8);
  assert.equal(RED_BOX_CLUB_INCLUSIONS.length, 5);

  const id1 = generateDemoMemberId('Clarissa Reyes', 'lopez-avenue');
  const id2 = generateDemoMemberId('Clarissa Reyes', 'lopez-avenue');
  assert.equal(id1, id2);
  assert.match(id1, /^MN-LB-1996-\d{4}$/);

  let hearts = 0;
  for (let step = 1; step <= 7; step += 1) {
    const res = advanceHeartStamps(hearts);
    hearts = res.nextHearts;
    assert.equal(hearts, step);
    assert.equal(res.rewardUnlocked, false);
  }
  const finalStep = advanceHeartStamps(hearts);
  assert.equal(finalStep.nextHearts, 8);
  assert.equal(finalStep.rewardUnlocked, true);

  // Stays clamped at 8
  const overStep = advanceHeartStamps(8);
  assert.equal(overStep.nextHearts, 8);
  assert.equal(overStep.rewardUnlocked, true);
});

test('computeDemoOrderPricing computes exact 10% perk when verified price exists and stays honest without fake prices', () => {
  const withPrice = computeDemoOrderPricing(850, true, true);
  assert.equal(withPrice.hasVerifiedCakePrice, true);
  assert.equal(withPrice.baseCakePhp, 850);
  assert.equal(withPrice.birthdayDiscountPhp, 85);
  assert.equal(withPrice.adjustedCakePhp, 765);
  assert.equal(withPrice.heartsEarned, 1);
  assert.equal(withPrice.totalDisplayLabel, '₱765');

  const withoutPricePerk = computeDemoOrderPricing(undefined, true, true);
  assert.equal(withoutPricePerk.hasVerifiedCakePrice, false);
  assert.equal(withoutPricePerk.heartsEarned, 1);
  assert.ok(withoutPricePerk.totalDisplayLabel.includes('10%'));
  assert.equal(withoutPricePerk.adjustedCakePhp, null);

  const nonMember = computeDemoOrderPricing(undefined, false, false);
  assert.equal(nonMember.heartsEarned, 0);
});
