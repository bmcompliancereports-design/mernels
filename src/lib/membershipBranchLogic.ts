export const MEMBERSHIP_FEE_PHP = 199;
export const HEARTS_TARGET = 8;

export interface RedBoxMemberState {
  isMember: boolean;
  memberName: string;
  memberId: string;
  homeBranchId: string;
  heartsCount: number;
}

export interface ClubInclusion {
  index: string;
  title: string;
  detail: string;
}

export const RED_BOX_CLUB_INCLUSIONS: readonly ClubInclusion[] = [
  {
    index: '01',
    title: '8 Crimson Hearts = 1 FREE 8” Heart Choco Delight',
    detail: 'Earn 1 Crimson Heart stamp for every whole Mer-Nel’s cake purchased.',
  },
  {
    index: '02',
    title: '10% Birthday Month Privilege',
    detail: 'Enjoy 10% off once per year on your celebration cake with valid ID.',
  },
  {
    index: '03',
    title: '72-Hour Peak-Season Priority Access',
    detail: 'Early reservation access before Valentine’s, UPLB Graduation, Mother’s Day & Christmas.',
  },
  {
    index: '04',
    title: 'Express Branch Pickup Lane',
    detail: 'Skip the walk-in counter queue at Lopez Ave., Maahas, or SM Calamba.',
  },
  {
    index: '05',
    title: 'Saved Icing Dedications & Family QR Sharing',
    detail: 'Share one digital pass so the entire household collects Hearts faster.',
  },
] as const;

/**
 * Generates a deterministic demonstration Red Box Club Member ID (MN-LB-1996-XXXX).
 */
export function generateDemoMemberId(memberName: string, homeBranchId: string): string {
  const seed = `${memberName.trim().toUpperCase()}|${homeBranchId.trim().toLowerCase()}`;
  let hash = 1996;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  const suffix = String(Math.abs(hash)).padStart(4, '0');
  return `MN-LB-1996-${suffix}`;
}

/**
 * Advances the 8-slot Crimson Heart tracker cleanly and signals when 8/8 reward unlocks.
 */
export function advanceHeartStamps(currentHearts: number): {
  nextHearts: number;
  rewardUnlocked: boolean;
} {
  const safeCurrent = Math.max(0, Math.min(HEARTS_TARGET, Math.floor(currentHearts)));
  const nextHearts = Math.min(HEARTS_TARGET, safeCurrent + 1);
  return {
    nextHearts,
    rewardUnlocked: nextHearts >= HEARTS_TARGET,
  };
}

export interface DemoOrderPricingBreakdown {
  hasVerifiedCakePrice: boolean;
  baseCakePhp: number | null;
  birthdayDiscountPhp: number | null;
  adjustedCakePhp: number | null;
  perkApplied: boolean;
  heartsEarned: number;
  totalDisplayLabel: string;
  perkNote: string;
}

/**
 * Computes transparent demonstration pricing and Red Box Club perk summary.
 * Never invents fake official cake prices when a cake's verified price is unavailable.
 */
export function computeDemoOrderPricing(
  cakePricePhp: number | undefined,
  applyBirthdayPerk: boolean,
  isRedBoxMember: boolean
): DemoOrderPricingBreakdown {
  const hasVerifiedCakePrice =
    typeof cakePricePhp === 'number' && Number.isFinite(cakePricePhp) && cakePricePhp > 0;
  const perkApplied = Boolean(applyBirthdayPerk);
  const heartsEarned = isRedBoxMember || perkApplied ? 1 : 0;

  if (hasVerifiedCakePrice) {
    const baseCakePhp = Math.round(cakePricePhp);
    const birthdayDiscountPhp = perkApplied ? Math.round(baseCakePhp * 0.1) : 0;
    const adjustedCakePhp = baseCakePhp - birthdayDiscountPhp;
    return {
      hasVerifiedCakePrice: true,
      baseCakePhp,
      birthdayDiscountPhp,
      adjustedCakePhp,
      perkApplied,
      heartsEarned,
      totalDisplayLabel: `₱${adjustedCakePhp.toLocaleString('en-US')}`,
      perkNote: perkApplied
        ? `10% Demo Birthday Perk (−₱${birthdayDiscountPhp.toLocaleString('en-US')}) applied`
        : isRedBoxMember
        ? 'Red Box Club Demo Pass active'
        : 'Standard counter rate',
    };
  }

  return {
    hasVerifiedCakePrice: false,
    baseCakePhp: null,
    birthdayDiscountPhp: null,
    adjustedCakePhp: null,
    perkApplied,
    heartsEarned,
    totalDisplayLabel: perkApplied
      ? 'Counter Price less 10% (Demo)'
      : 'Confirmed at Branch Counter',
    perkNote: perkApplied
      ? '10% Birthday Month Privilege flagged on Pickup Pass (valid ID at counter)'
      : isRedBoxMember
      ? 'Red Box Club Demo Pass active · Express Pickup eligible'
      : 'Counter pricing confirmed directly at selected branch',
  };
}

/**
 * Formats an ISO YYYY-MM-DD date string or returns a clean default tomorrow date.
 */
export function getDefaultPickupDateIso(referenceDate: Date = new Date()): string {
  const next = new Date(referenceDate.getTime());
  next.setDate(next.getDate() + 1);
  const year = next.getFullYear();
  const month = String(next.getMonth() + 1).padStart(2, '0');
  const day = String(next.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadablePickupDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
