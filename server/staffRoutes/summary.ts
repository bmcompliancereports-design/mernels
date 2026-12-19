import { fail, json } from "../http.js";
import { staffRoute } from "../staffHttp.js";
import { summary } from "../staffOrders.js";
import { manilaDate } from "../validate.js";

export const GET = staffRoute(
  async (req) => {
    const date = new URL(req.url).searchParams.get("date") || manilaDate(0);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(["Bad date."]);
    return json({ ok: true, data: await summary(date) });
  },
  { ownerOnly: true },
);
