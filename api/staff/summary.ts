import { fail, json } from "../../server/http.js";
import { staffRoute } from "../../server/staffHttp.js";
import { summary } from "../../server/staffOrders.js";
import { manilaDate } from "../../server/validate.js";

export const GET = staffRoute(
  async (req) => {
    const date = new URL(req.url).searchParams.get("date") || manilaDate(0);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(["Bad date."]);
    return json({ ok: true, data: await summary(date) });
  },
  { ownerOnly: true },
);
