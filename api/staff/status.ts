import { fail, json, readJson } from "../../server/http.js";
import type { OrderStatus } from "../../server/orders.js";
import { staffRoute } from "../../server/staffHttp.js";
import { setStatus } from "../../server/staffOrders.js";

export const POST = staffRoute(async (req, s) => {
  const b = ((await readJson(req)) ?? {}) as { ref?: string; status?: string };
  if (!b.ref || !b.status) return fail(["Missing order or status."]);
  const r = await setStatus(s, String(b.ref).toUpperCase(), b.status as OrderStatus);
  return r.ok ? json({ ok: true, data: null }) : fail([r.error], r.code);
});
