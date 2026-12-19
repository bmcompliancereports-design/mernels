// Client for the real order API (/api). When the API is not reachable, pages fall back to the browser demo.
export type PaymentMode = "paymongo-test" | "paymongo-live" | "mock" | "off";
export type LiveStatus = "pending_payment" | "confirmed" | "preparing" | "ready" | "claimed" | "cancelled" | "expired";

export interface LiveOrder {
  ref: string;
  status: LiveStatus;
  createdAt: string;
  branch: { id: string; name: string; address: string };
  pickupDate: string;
  pickupTime: string;
  name: string;
  totalCentavos: number;
  claimCode: string | null;
  holdExpiresAt: string | null;
  testMode: boolean;
  items: { name: string; variantLabel: string; unitCentavos: number; qty: number; occasion: string; greeting: string }[];
}

type Result<T> = { ok: true; data: T } | { ok: false; errors: string[] };

async function call<T>(path: string, init?: RequestInit): Promise<Result<T>> {
  try {
    const res = await fetch(`/api/${path}`, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
    const body = await res.json().catch(() => null);
    if (body && typeof body.ok === "boolean") return body as Result<T>;
    return { ok: false, errors: [`The shop server answered ${res.status}.`] };
  } catch {
    return { ok: false, errors: ["Could not reach the shop server. Check your connection and try again."] };
  }
}

let healthPromise: Promise<PaymentMode> | null = null;
/** "off" means use the browser demo. */
export function liveMode(): Promise<PaymentMode> {
  healthPromise ??= fetch("/api/health")
    .then((r) => (r.ok ? r.json() : null))
    .then((h) => (h?.db ? (h.payment as PaymentMode) : "off"))
    .catch(() => "off" as const);
  return healthPromise;
}

export const shopApi = {
  availability: (branch: string, date: string) =>
    call<{ dayLeft: number; slots: { time: string; left: number }[] }>(`availability?branch=${encodeURIComponent(branch)}&date=${encodeURIComponent(date)}`),
  placeOrder: (input: {
    lines: { productId: string; variantId: string; qty: number; occasion: string; greeting: string }[];
    branchId: string;
    pickupDate: string;
    pickupTime: string;
    name: string;
    mobile: string;
    email: string;
    privacyAccepted: boolean;
  }) => call<{ ref: string; token: string; payUrl: string; mode: PaymentMode }>("orders", { method: "POST", body: JSON.stringify(input) }),
  getOrder: (ref: string, proof: { t?: string; m?: string }) =>
    call<LiveOrder>(`orders/${encodeURIComponent(ref)}?${new URLSearchParams(proof as Record<string, string>)}`),
  mockPay: (ref: string, token: string) => call<null>("dev/mock-pay", { method: "POST", body: JSON.stringify({ ref, token }) }),
};

export const peso = (centavos: number) => `₱${(centavos / 100).toLocaleString("en-PH")}`;

export const STATUS_LABEL: Record<LiveStatus, string> = {
  pending_payment: "Waiting for payment",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready for pickup",
  claimed: "Claimed",
  cancelled: "Cancelled",
  expired: "Expired, not paid in time",
};
