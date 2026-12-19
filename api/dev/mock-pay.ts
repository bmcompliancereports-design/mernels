import { config } from "../../server/config.js";
import { fail, json, readJson, serverError } from "../../server/http.js";
import { getOrder } from "../../server/orders.js";
import { confirmPaidOrder } from "../../server/paid.js";

/** POST /api/dev/mock-pay {ref, token}: demo-only stand-in for PayMongo. Off unless ALLOW_MOCK_PAYMENTS=1 and no live key. */
export async function POST(req: Request) {
  try {
    if (!config.mockPayments() || config.paymongoSecret()) return fail(["Mock payments are off."], 404);
    const b = ((await readJson(req)) ?? {}) as { ref?: string; token?: string };
    const order = b.ref && b.token ? await getOrder(b.ref, { token: b.token }) : null;
    if (!order) return fail(["Order not found."], 404);
    if (order.status === "expired") return fail(["This order's hold expired. Please order again."], 409);
    await confirmPaidOrder(order.ref, { livemode: false });
    return json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
