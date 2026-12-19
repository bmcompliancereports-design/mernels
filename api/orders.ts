import { config, paymentMode } from "../server/config.js";
import { fail, json, readJson, serverError } from "../server/http.js";
import { createOrder, setCheckoutSession } from "../server/orders.js";
import { createCheckoutSession } from "../server/paymongo.js";
import { parseOrderRequest } from "../server/validate.js";

/** POST /api/orders: validate, hold the slot, then hand back where to pay. */
export async function POST(req: Request) {
  try {
    const mode = paymentMode();
    if (mode === "off") return fail(["Online payment is not switched on yet."], 503);
    const parsed = parseOrderRequest(await readJson(req));
    if (!parsed.ok) return fail(parsed.errors);
    const created = await createOrder(parsed.data);
    if (!created.ok) return fail(created.errors, 409);
    const { order } = created;
    const orderUrl = `${config.siteUrl()}/#/order/${order.ref}?t=${order.viewToken}`;

    if (mode === "mock") {
      return json({ ok: true, data: { ref: order.ref, token: order.viewToken, payUrl: `${config.siteUrl()}/#/pay/mock/${order.ref}?t=${order.viewToken}`, mode } });
    }
    const session = await createCheckoutSession(
      order,
      { name: parsed.data.name, email: parsed.data.email, mobile: parsed.data.mobile },
      { success: `${orderUrl}&paid=1`, cancel: `${orderUrl}&cancelled=1` },
    );
    await setCheckoutSession(order.ref, session.id);
    return json({ ok: true, data: { ref: order.ref, token: order.viewToken, payUrl: session.url, mode } });
  } catch (e) {
    return serverError(e);
  }
}
