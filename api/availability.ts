import { TIME_SLOTS } from "../server/shopCatalog.js";
import { json, fail, serverError } from "../server/http.js";
import { availability } from "../server/orders.js";

export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const branch = u.searchParams.get("branch") ?? "";
    const date = u.searchParams.get("date") ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(["Choose a date."]);
    const a = await availability(branch, date, TIME_SLOTS);
    if (!a) return fail(["Unknown branch."], 404);
    return json({ ok: true, data: a });
  } catch (e) {
    return serverError(e);
  }
}
