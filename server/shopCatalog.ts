// What the online shop sells, built from the site's own catalog and branch list,
// so the database and the pages always name the same cakes and branches.
import { MER_NELS_BRANCHES } from "../src/data/branches.js";
import { CAKE_COLLECTION } from "../src/data/catalog.js";

/** Pickup windows. The code is stored with the order; the label is shown to people. */
export const PICKUP_SLOTS = [
  { code: "09:00", label: "Morning 9–11 AM" },
  { code: "12:00", label: "Midday 12–3 PM" },
  { code: "15:00", label: "Afternoon 3–6 PM" },
] as const;
export const TIME_SLOTS: string[] = PICKUP_SLOTS.map((s) => s.code);

/** Matches the box dedication limit on the order form. */
export const GREETING_MAX = 48;

/**
 * Online prices in pesos, by cake id and size label.
 * Source: the Mer-Nel's Facebook menu reference supplied for the concept. Mer-Nel's must confirm
 * them before real payments. A size missing here cannot be paid online (counter price only).
 */
export const ONLINE_PRICES: Record<string, Record<string, number>> = {
  "heart-choco-delight-8-inch": { "8” Heart": 760 },
  "medium-classic-floral-heart-6-inch": { "4” Heart": 410, "6” Heart": 490 },
  "rectangle-classic-9x13-inch": { "9×13” Rectangle": 1100 },
  "round-choco-yema-8-inch": { "8” Round": 780 },
  "chocolate-roll-with-yema": { "Whole Roll": 650, "Half Roll": 440 },
};

/** Stable id for a size label, e.g. "9×13” Rectangle" -> "9x13-rectangle". */
export function variantId(sizeLabel: string) {
  return sizeLabel.toLowerCase().replace(/×/g, "x").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const SEED_PRODUCTS = CAKE_COLLECTION.map((cake) => {
  const prices = ONLINE_PRICES[cake.id] ?? {};
  const variants = cake.availableSizes
    .filter((size) => prices[size])
    .map((size) => ({ id: variantId(size), label: size, price: prices[size] }));
  return { id: cake.id, name: cake.name, available: variants.length > 0, variants };
});

export const SEED_BRANCHES = MER_NELS_BRANCHES.map((b) => ({
  id: b.id,
  name: b.shortName,
  address: b.address,
  active: true,
  // Demo capacity, not a real production limit. Owners can change it in the database.
  dailyCapacity: 12,
  slotCapacity: 4,
}));
