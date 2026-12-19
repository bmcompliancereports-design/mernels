import { fail, json } from "../http.js";
import { staffRoute } from "../staffHttp.js";
import { listOrders } from "../staffOrders.js";
import { manilaDate } from "../validate.js";

export const GET = staffRoute(async (req, s) => {
  const u = new URL(req.url);
  const date = u.searchParams.get("date") || manilaDate(0);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(["Bad date."]);
  return json({ ok: true, data: await listOrders(s, { date, branchId: u.searchParams.get("branch") || undefined }) });
});
