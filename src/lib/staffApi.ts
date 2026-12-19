// Client for the staff dashboard API (/api/staff/*). The session lives in an HttpOnly cookie.
import type { LiveStatus } from "./shopApi";

export interface StaffUser { email: string; name: string; role: "staff" | "owner"; branchId: string | null }
export interface StaffOrder {
  ref: string;
  status: LiveStatus;
  branchId: string;
  branchName: string;
  pickupDate: string;
  pickupTime: string;
  name: string;
  mobile: string;
  totalCentavos: number;
  livemode: boolean;
  items: { name: string; variant: string; qty: number; greeting: string; occasion: string }[];
}
export interface BranchSummary { branch_id: string; name: string; orders: number; sales_centavos: number; claimed: number }

type R<T> = { ok: true; data: T } | { ok: false; errors: string[]; status: number };

async function call<T>(path: string, body?: unknown): Promise<R<T>> {
  try {
    const res = await fetch(`/api/staff/${path}`, body === undefined ? { credentials: "same-origin" } : {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await res.json().catch(() => null);
    if (j?.ok) return { ok: true, data: j.data as T };
    return { ok: false, errors: j?.errors ?? [`Server answered ${res.status}.`], status: res.status };
  } catch {
    return { ok: false, errors: ["No connection. Check the internet and try again."], status: 0 };
  }
}

export const staffApi = {
  me: () => call<StaffUser>("me"),
  login: (email: string, password: string) => call<StaffUser>("login", { email, password }),
  logout: () => call<null>("logout", {}),
  orders: (date: string, branch?: string) => call<StaffOrder[]>(`orders?date=${date}${branch ? `&branch=${encodeURIComponent(branch)}` : ""}`),
  setStatus: (ref: string, status: LiveStatus) => call<null>("status", { ref, status }),
  claim: (code: string) => call<{ ref: string; name: string }>("claim", { code }),
  summary: (date: string) => call<BranchSummary[]>(`summary?date=${date}`),
};

export function manilaToday() {
  return new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
}
