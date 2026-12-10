export type IcingColorId =
  | 'classic-white'
  | 'blush-pink'
  | 'heritage-lilac'
  | 'warm-cream-gold';

export interface IcingColorSwatch {
  readonly id: IcingColorId;
  readonly label: string;
  readonly hex: string;
  readonly highlightHex: string;
  readonly depthShadow: string;
  readonly swatchBorder: string;
}

export const ICING_SWATCHES: readonly IcingColorSwatch[] = [
  {
    id: 'classic-white',
    label: 'Classic White',
    hex: '#FFFDF8',
    highlightHex: '#FFFFFF',
    depthShadow: 'rgba(18, 8, 4, 0.78)',
    swatchBorder: 'rgba(17, 17, 17, 0.22)',
  },
  {
    id: 'blush-pink',
    label: 'Blush Pink',
    hex: '#F6B8C6',
    highlightHex: '#FFE8EE',
    depthShadow: 'rgba(32, 6, 12, 0.78)',
    swatchBorder: 'rgba(196, 22, 28, 0.35)',
  },
  {
    id: 'heritage-lilac',
    label: 'Heritage Lilac',
    hex: '#DBC3EE',
    highlightHex: '#F3E8FF',
    depthShadow: 'rgba(24, 8, 34, 0.78)',
    swatchBorder: 'rgba(104, 62, 138, 0.35)',
  },
  {
    id: 'warm-cream-gold',
    label: 'Warm Cream Gold',
    hex: '#F6E2A6',
    highlightHex: '#FFF6D8',
    depthShadow: 'rgba(32, 18, 4, 0.8)',
    swatchBorder: 'rgba(154, 114, 24, 0.38)',
  },
] as const;

export const OCCASION_CHIPS = [
  { label: 'Happy Birthday', defaultLine1: 'Happy Birthday!', placeholderLine2: 'To our dearest Mama' },
  { label: 'Happy Graduation', defaultLine1: 'Happy Graduation!', placeholderLine2: 'Iskolar ng Bayan, Miguel' },
  { label: 'Congratulations', defaultLine1: 'Congratulations!', placeholderLine2: 'We are so proud of you' },
  { label: 'Happy Anniversary', defaultLine1: 'Happy Anniversary!', placeholderLine2: 'Forever beneath Makiling' },
  { label: 'Welcome Home', defaultLine1: 'Welcome Home!', placeholderLine2: 'Missed around the Los Baños table' },
] as const;

export type DedicationStoryKey = 'graduation' | 'birthday' | 'anniversary' | 'celebration';

export interface DedicationMeaning {
  readonly key: DedicationStoryKey;
  readonly eraTag: string;
  readonly title: string;
  readonly meaning: string;
}

export interface CarriedDedication {
  readonly line1: string;
  readonly line2: string;
  readonly icingColorId: IcingColorId;
  readonly icingColorHex: string;
  readonly icingColorLabel: string;
  readonly meaningKey: DedicationStoryKey;
  readonly meaningTitle: string;
  readonly meaningEra: string;
}

export const DEDICATION_LINE1_MAX = 34;
export const DEDICATION_LINE2_MAX = 44;

const GRADUATION_PATTERN =
  /\b(graduation|graduate|graduated|grad|sablay|iskolar|uplb|diploma|cum\s+laude|magna|summa|valedictorian|honor|honors|degree|commencement)\b/i;

const BIRTHDAY_PATTERN =
  /\b(birthday|bday|b-day|kaarawan|hbd|mama|papa|nanay|tatay|mom|mommy|dad|daddy|lola|lolo|family|ate|kuya|bunso|tita|tito|sister|brother|daughter|son|inay|itay)\b/i;

const ANNIVERSARY_PATTERN =
  /\b(anniversary|anniv|valentine|valentines|monthsary|love|mahal|marry|wedding|heart|forever|sweetheart|darling|husband|wife|engaged|engagement|couples?)\b/i;

/**
 * Pure keyword classifier mapping any user-typed dedication message to its
 * factually grounded Mer-Nel’s Los Baños heritage connection.
 */
export function resolveDedicationMeaning(line1: string, line2: string): DedicationMeaning {
  const combined = `${line1} ${line2}`.trim();

  if (GRADUATION_PATTERN.test(combined)) {
    return {
      key: 'graduation',
      eraTag: '1971 · UPLB Student Union Cafeteria',
      title: 'From UPLB’s Cafeteria in 1971 to Your Milestone',
      meaning:
        'Merle Mendoza learned baking, cake decorating, and delivery at the UPLB Student Union Cafeteria in 1971. Across decades since, generations of Los Baños students and families have gathered around a Mer-Nel’s red box to celebrate every hard-won victory.',
    };
  }

  if (BIRTHDAY_PATTERN.test(combined)) {
    return {
      key: 'birthday',
      eraTag: '1977 · Home Kitchen & Family Table',
      title: 'Baked for the Family Table Since 1977',
      meaning:
        'In 1977, Merle began baking from home with a modest oven and hand mixer—praying for just three cake orders a day so she could stay close to her own children. That mother’s devotion turned Mer-Nel’s into Los Baños’ favorite birthday centerpiece.',
    };
  }

  if (ANNIVERSARY_PATTERN.test(combined)) {
    return {
      key: 'anniversary',
      eraTag: '1980 · Valentine’s Heart Breakthrough',
      title: 'A Partnership Written in Chocolate Since 1980',
      meaning:
        'Merle and Nelson married in 1977, and on Valentine’s Day 1980 the Association of Secretaries at IRRI ordered heart-shaped cakes—sparking Mer-Nel’s lasting place at the center of Los Baños partnerships and love stories.',
    };
  }

  return {
    key: 'celebration',
    eraTag: '1996 · Lopez Avenue, Los Baños',
    title: 'Every Celebration Has a Name',
    meaning:
      'Since Mer-Nel’s opened on Lopez Avenue in 1996, a cake is never truly finished in the kitchen. It is only finished the moment the name of someone you love is piped in icing on top—carried home in a red box beneath Mount Makiling.',
  };
}

export function getIcingSwatchById(id: IcingColorId): IcingColorSwatch {
  return ICING_SWATCHES.find((s) => s.id === id) ?? ICING_SWATCHES[0];
}

export function clampDedicationInput(value: string, maxChars: number): string {
  return value.slice(0, Math.max(0, maxChars));
}

/**
 * Formats Line 1 and Line 2 into a single concise box note (<= maxLen) for the Configurator form.
 */
export function formatCombinedBoxNote(line1: string, line2: string, maxLen = 48): string {
  const clean1 = line1.trim();
  const clean2 = line2.trim();
  if (!clean1 && !clean2) return '';
  const joined = clean1 && clean2 ? `${clean1} — ${clean2}` : clean1 || clean2;
  if (joined.length <= maxLen) return joined;
  return `${joined.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}
