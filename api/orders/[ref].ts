import { paymentMode } from "../../server/config.js";
import { fail, json, serverError } from "../../server/http.js";
import { getOrder } from "../../server/orders.js";
import { confirmPaidOrder } from "../../server/paid.js";
import { isCheckoutPaid } from "../../server/paymongo.js";

/** GET /api/orders/:ref?t=<view token>  or  ?m=<last 4 digits of mobile> */
export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const ref = decodeURIComponent(u.pathname.split("/").pop() ?? "").toUpperCase();
    const proof = { token: u.searchParams.get("t") ?? undefined, mobileLast4: u.searchParams.get("m") ?? undefined };
    let order = await getOrder(ref, proof);
    if (!order) return fail(["No order matches that reference and number."], 404);

    // Webhook late? Ask PayMongo directly, server to server.
    const mode = paymentMode();
    if (order.status === "pending_payment" && order.checkoutSessionId && (mode === "paymongo-test" || mode === "paymongo-live")) {
      const check = await isCheckoutPaid(order.checkoutSessionId);
      if (check.paid) {
        await confirmPaidOrder(order.ref, { livemode: check.livemode });
        order = await getOrder(ref, proof);
      }
    }
    const { checkoutSessionId: _omit, ...pub } = order!;
    return json({ ok: true, data: { ...pub, testMode: mode !== "paymongo-live" } });
  } catch (e) {
    return serverError(e);
  }
}
