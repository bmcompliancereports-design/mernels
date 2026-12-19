import { GREETING_MAX, TIME_SLOTS } from "../src/data/catalog.js";

export interface OrderRequest {
  lines: { productId: string; variantId: string; qty: number; occasion: string; greeting: string }[];
  branchId: string;
  pickupDate: string;
  pickupTime: string;
  name: string;
  mobile: string;
  email: string;
  privacyAccepted: boolean;
}

/** Manila calendar date, offset by whole days. */
export function manilaDate(offsetDays = 0, now = new Date()) {
  const d = new Date(now.getTime() + 8 * 3600_000 + offsetDays * 86400_000);
  return d.toISOString().slice(0, 10);
}

export function cleanText(v: unknown, max: number) {
  return String(v ?? "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

/** Normalise a PH mobile number to 09XXXXXXXXX, or return null. */
export function normaliseMobile(v: unknown) {
  let d = String(v ?? "").replace(/\D/g, "");
  if (d.startsWith("63")) d = "0" + d.slice(2);
  if (d.length === 10 && d.startsWith("9")) d = "0" + d;
  return /^09\d{9}$/.test(d) ? d : null;
}

export function parseOrderRequest(body: unknown): { ok: true; data: OrderRequest } | { ok: false; errors: string[] } {
  const b = (body ?? {}) as Record<string, unknown>;
  const errors: string[] = [];
  const rawLines = Array.isArray(b.lines) ? b.lines : [];
  if (!rawLines.length) errors.push("Your order is empty.");
  if (rawLines.length > 10) errors.push("Up to 10 different items per order.");
  const lines = rawLines.slice(0, 10).map((l) => {
    const x = (l ?? {}) as Record<string, unknown>;
    const qty = Number(x.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) errors.push("Quantity must be 1 to 10.");
    return {
      productId: cleanText(x.productId, 60),
      variantId: cleanText(x.variantId, 60),
      qty,
      occasion: cleanText(x.occasion, 40),
      greeting: cleanText(x.greeting, GREETING_MAX),
    };
  });
  const name = cleanText(b.name, 60);
  if (name.length < 2) errors.push("Enter the name for pickup.");
  const mobile = normaliseMobile(b.mobile);
  if (!mobile) errors.push("Enter a PH mobile number, for example 0917 123 4567.");
  const email = cleanText(b.email, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Check the email address.");
  const pickupDate = cleanText(b.pickupDate, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pickupDate) || pickupDate < manilaDate(1)) errors.push("Pickup must be tomorrow or later.");
  else if (pickupDate > manilaDate(45)) errors.push("Pickup is limited to the next 45 days.");
  const pickupTime = cleanText(b.pickupTime, 5);
  if (!TIME_SLOTS.includes(pickupTime)) errors.push("Choose a pickup time.");
  const branchId = cleanText(b.branchId, 60);
  if (!branchId) errors.push("Choose a pickup branch.");
  if (b.privacyAccepted !== true) errors.push("Please agree to the privacy notice.");
  if (errors.length) return { ok: false, errors: [...new Set(errors)] };
  return { ok: true, data: { lines, branchId, pickupDate, pickupTime, name, mobile: mobile!, email, privacyAccepted: true } };
}
