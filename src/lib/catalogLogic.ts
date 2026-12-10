import { CAKE_COLLECTION, type CakeCategory, type CakePlateItem } from '../data/catalog';

export function filterCatalog(
  items: readonly CakePlateItem[],
  category: 'All' | CakeCategory,
  searchQuery = ''
): CakePlateItem[] {
  const byCategory =
    category === 'All' ? [...items] : items.filter((item) => item.category === category);

  const q = searchQuery.trim().toLowerCase();
  if (!q) return byCategory;

  return byCategory.filter((item) => {
    const haystack = [
      item.index,
      item.name,
      item.category,
      item.sizeLabel,
      item.editorialNote,
      ...item.availableSizes,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

/**
 * Formats Philippine Peso pricing strictly when verified numerical data exists.
 * Returns null when price is unavailable so UI can omit it or show "Inquire / Seasonal" cleanly.
 */
export function formatPhpPrice(pricePhp?: number, priceLabel?: string): string | null {
  if (priceLabel && priceLabel.trim().length > 0) {
    return priceLabel.trim();
  }
  if (typeof pricePhp !== 'number' || !Number.isFinite(pricePhp) || pricePhp <= 0) {
    return null;
  }
  return `₱${Math.round(pricePhp).toLocaleString('en-US')}`;
}

export function formatPriceListCell(pricePhp?: number, priceLabel?: string): string {
  return formatPhpPrice(pricePhp, priceLabel) ?? 'Inquire / Seasonal';
}

export interface DemoOrderInput {
  cakeId: string;
  sizeOrVariant: string;
  dedication: string;
  guestName: string;
  contactNumber: string;
  pickupWindow: string;
}

export interface DemoOrderValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof DemoOrderInput, string>>;
}

export interface DemoOrderSlip {
  referenceCode: string;
  cakeName: string;
  sizeOrVariant: string;
  dedication: string;
  guestName: string;
  contactNumber: string;
  pickupWindow: string;
  careNote: string;
  isDemo: true;
}

export function validateDemoOrder(
  input: DemoOrderInput,
  catalog: readonly CakePlateItem[] = CAKE_COLLECTION
): DemoOrderValidationResult {
  const errors: Partial<Record<keyof DemoOrderInput, string>> = {};

  const cake = catalog.find((item) => item.id === input.cakeId);
  if (!cake) {
    errors.cakeId = 'Please select a cake from the catalog.';
  }

  if (!input.sizeOrVariant.trim()) {
    errors.sizeOrVariant = 'Please choose a size or variant.';
  }

  if (input.guestName.trim().length < 2) {
    errors.guestName = 'Enter a guest name for the demonstration slip.';
  }

  const digits = input.contactNumber.replace(/\D/g, '');
  if (digits.length < 7) {
    errors.contactNumber = 'Enter a valid contact number (at least 7 digits).';
  }

  if (input.dedication.trim().length > 48) {
    errors.dedication = 'Keep box dedication notes under 48 characters.';
  }

  if (!input.pickupWindow.trim()) {
    errors.pickupWindow = 'Select a preferred Los Baños pickup window.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildDemoOrderSlip(
  input: DemoOrderInput,
  catalog: readonly CakePlateItem[] = CAKE_COLLECTION
): DemoOrderSlip {
  const cake = catalog.find((item) => item.id === input.cakeId);
  const nameToken = input.guestName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3)
    .padEnd(3, 'X');
  const sizeHash = String(input.sizeOrVariant.length * 17 + input.cakeId.length * 13)
    .slice(0, 3)
    .padStart(3, '0');

  return {
    referenceCode: `DEMO-LB-${nameToken}-${sizeHash}`,
    cakeName: cake ? cake.name : 'Selected Cake',
    sizeOrVariant: input.sizeOrVariant.trim(),
    dedication: input.dedication.trim(),
    guestName: input.guestName.trim(),
    contactNumber: input.contactNumber.trim(),
    pickupWindow: input.pickupWindow.trim(),
    careNote: 'KEEP REFRIGERATED',
    isDemo: true,
  };
}
