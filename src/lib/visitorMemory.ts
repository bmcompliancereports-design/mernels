import {
  ICING_SWATCHES,
  resolveDedicationMeaning,
  type CarriedDedication,
  type IcingColorId,
} from './dedicationLogic';
import type { RedBoxMemberState } from './membershipBranchLogic';

export const VISITOR_MEMORY_KEY = 'mernels_red_box_visitor_memory_v1';

export interface VisitorMemorySnapshot {
  dedication: CarriedDedication | null;
  member: RedBoxMemberState | null;
  updatedAt: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function resolveStorage(explicit?: StorageLike | null): StorageLike | null {
  if (explicit !== undefined) return explicit;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function hasSavedDedication(dedication: CarriedDedication | null): boolean {
  if (!dedication) return false;
  return dedication.line1.trim().length > 0 || dedication.line2.trim().length > 0;
}

export function hasSavedMemberPass(member: RedBoxMemberState | null): boolean {
  return Boolean(member && member.isMember && member.memberName.trim().length > 0);
}

function hydrateCarriedDedication(raw: unknown): CarriedDedication | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CarriedDedication>;
  if (typeof obj.line1 !== 'string' || typeof obj.line2 !== 'string') {
    return null;
  }
  const swatch =
    ICING_SWATCHES.find((s) => s.id === (obj.icingColorId as IcingColorId)) ??
    ICING_SWATCHES[0];
  const meaning = resolveDedicationMeaning(obj.line1, obj.line2);

  return {
    line1: obj.line1,
    line2: obj.line2,
    icingColorId: swatch.id,
    icingColorHex: typeof obj.icingColorHex === 'string' ? obj.icingColorHex : swatch.hex,
    icingColorLabel: typeof obj.icingColorLabel === 'string' ? obj.icingColorLabel : swatch.label,
    meaningKey: meaning.key,
    meaningTitle: typeof obj.meaningTitle === 'string' ? obj.meaningTitle : meaning.title,
    meaningEra: typeof obj.meaningEra === 'string' ? obj.meaningEra : meaning.eraTag,
  };
}

export function loadVisitorMemory(storage?: StorageLike | null): VisitorMemorySnapshot | null {
  const store = resolveStorage(storage);
  if (!store) return null;

  try {
    const raw = store.getItem(VISITOR_MEMORY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitorMemorySnapshot> | null;
    if (!parsed || typeof parsed !== 'object') return null;

    const dedication = hydrateCarriedDedication(parsed.dedication);

    const member: RedBoxMemberState | null =
      parsed.member &&
      typeof parsed.member === 'object' &&
      typeof parsed.member.isMember === 'boolean' &&
      typeof parsed.member.memberName === 'string' &&
      typeof parsed.member.memberId === 'string' &&
      typeof parsed.member.homeBranchId === 'string' &&
      typeof parsed.member.heartsCount === 'number'
        ? {
            isMember: parsed.member.isMember,
            memberName: parsed.member.memberName,
            memberId: parsed.member.memberId,
            homeBranchId: parsed.member.homeBranchId,
            heartsCount: Math.max(0, Math.min(8, Math.round(parsed.member.heartsCount))),
          }
        : null;

    if (!hasSavedDedication(dedication) && !hasSavedMemberPass(member)) {
      return null;
    }

    return {
      dedication: hasSavedDedication(dedication) ? dedication : null,
      member: hasSavedMemberPass(member) ? member : null,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveVisitorMemory(
  snapshot: {
    dedication: CarriedDedication | null;
    member: RedBoxMemberState | null;
  },
  storage?: StorageLike | null
): boolean {
  const store = resolveStorage(storage);
  if (!store) return false;

  const keepDedication = hasSavedDedication(snapshot.dedication) ? snapshot.dedication : null;
  const keepMember = hasSavedMemberPass(snapshot.member) ? snapshot.member : null;

  try {
    if (!keepDedication && !keepMember) {
      store.removeItem(VISITOR_MEMORY_KEY);
      return true;
    }

    const payload: VisitorMemorySnapshot = {
      dedication: keepDedication,
      member: keepMember,
      updatedAt: Date.now(),
    };
    store.setItem(VISITOR_MEMORY_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function formatWelcomeBackMessage(
  snapshot: {
    dedication: CarriedDedication | null;
    member: RedBoxMemberState | null;
  } | null
): string | null {
  if (!snapshot) return null;
  const hasMember = hasSavedMemberPass(snapshot.member);
  const hasDed = hasSavedDedication(snapshot.dedication);

  if (!hasMember && !hasDed) return null;

  if (hasMember && snapshot.member) {
    const cleanName = snapshot.member.memberName.trim();
    const hearts = Math.max(0, Math.min(8, Math.round(snapshot.member.heartsCount)));
    if (hasDed) {
      return `Welcome back, ${cleanName} · Your Red Box Pass (${hearts}/8 Hearts) & Dedication are saved.`;
    }
    return `Welcome back, ${cleanName} · Your Red Box Pass (${hearts}/8 Hearts) is saved.`;
  }

  return 'Welcome back · Your piped cake dedication is saved for pickup.';
}
