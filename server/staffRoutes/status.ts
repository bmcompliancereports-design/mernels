import { fail, json, readJson } from "../http.js";
import type { OrderStatus } from "../orders.js";
import { staffRoute } from "../staffHttp.js";
import { setStatus } from "../staffOrders.js";

export const POST = staffRoute(async (req, s) => {
  const b = ((await readJson(req)) ?? {}) as { ref?: string; status?: string };
  if (!b.ref || !b.status) return fail(["Missing order or status."]);
  const r = await setStatus(s, String(b.ref).toUpperCase(), b.status as OrderStatus);
  return r.ok ? json({ ok: true, data: null }) : fail([r.error], r.code);
});
