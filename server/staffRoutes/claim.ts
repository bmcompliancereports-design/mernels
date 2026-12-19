import { fail, json, readJson } from "../http.js";
import { staffRoute } from "../staffHttp.js";
import { claim } from "../staffOrders.js";

export const POST = staffRoute(async (req, s) => {
  const b = ((await readJson(req)) ?? {}) as { code?: string };
  const r = await claim(s, String(b.code ?? "").slice(0, 80));
  return r.ok ? json({ ok: true, data: { ref: r.ref, name: r.name } }) : fail([r.error], 409);
});
