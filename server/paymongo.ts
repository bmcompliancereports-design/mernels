import { createHmac, timingSafeEqual } from "node:crypto";
import { config } from "./config.js";
import type { CreatedOrder } from "./orders.js";

const API = "https://api.paymongo.com/v1";

function auth() {
  return "Basic " + Buffer.from(config.paymongoSecret() + ":").toString("base64");
}

/** Creates a hosted PayMongo checkout (GCash, Maya, card). Returns the URL to send the buyer to. */
export async function createCheckoutSession(order: CreatedOrder, buyer: { name: string; email: string; mobile: string }, urls: { success: string; cancel: string }) {
  const res = await fetch(`${API}/checkout_sessions`, {
    method: "POST",
    headers: { authorization: auth(), "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      data: {
        attributes: {
          line_items: order.items.map((i) => ({
            currency: "PHP",
            amount: i.unitCentavos,
            name: `${i.name} (${i.variantLabel})`.slice(0, 255),
            quantity: i.qty,
          })),
          payment_method_types: ["gcash", "paymaya", "card"],
          reference_number: order.ref,
          description: `Mer-Nel's pickup order ${order.ref}`,
          success_url: urls.success,
          cancel_url: urls.cancel,
          show_line_items: true,
          show_description: true,
          send_email_receipt: Boolean(buyer.email),
          billing: { name: buyer.name, phone: buyer.mobile, ...(buyer.email ? { email: buyer.email } : {}) },
          metadata: { order_ref: order.ref },
        },
      },
    }),
  });
  const body = (await res.json().catch(() => null)) as { data?: { id: string; attributes: { checkout_url: string } }; errors?: { detail: string }[] } | null;
  if (!res.ok || !body?.data) throw new Error(`PayMongo checkout failed (${res.status}): ${body?.errors?.map((e) => e.detail).join("; ") ?? "no body"}`);
  return { id: body.data.id, url: body.data.attributes.checkout_url };
}

/** Asks PayMongo directly whether a checkout session was paid (fallback when a webhook is late). */
export async function isCheckoutPaid(sessionId: string) {
  const res = await fetch(`${API}/checkout_sessions/${encodeURIComponent(sessionId)}`, { headers: { authorization: auth(), accept: "application/json" } });
  if (!res.ok) return { paid: false, livemode: false };
  const body = (await res.json()) as { data?: { attributes?: { livemode?: boolean; payments?: { attributes?: { status?: string } }[]; payment_intent?: { attributes?: { status?: string } } } } };
  const a = body.data?.attributes;
  const paid = Boolean(a?.payments?.some((p) => p.attributes?.status === "paid") || a?.payment_intent?.attributes?.status === "succeeded");
  return { paid, livemode: Boolean(a?.livemode) };
}

/**
 * Checks the Paymongo-Signature header: "t=<unix>,te=<test sig>,li=<live sig>".
 * Signature is HMAC-SHA256 of "<t>.<raw body>" with the webhook secret.
 */
export function verifyWebhookSignature(header: string | null, rawBody: string, secret: string, nowSec = Math.floor(Date.now() / 1000)) {
  if (!header || !secret) return { ok: false as const, reason: "missing signature or secret" };
  const parts = Object.fromEntries(header.split(",").map((kv) => kv.split("=", 2).map((s) => s.trim())));
  const t = Number(parts.t);
  if (!Number.isFinite(t) || Math.abs(nowSec - t) > 300) return { ok: false as const, reason: "stale or missing timestamp" };
  const expected = createHmac("sha256", secret).update(`${parts.t}.${rawBody}`).digest("hex");
  const given: string = parts.li || parts.te || "";
  const livemode = Boolean(parts.li);
  if (given.length !== expected.length || !timingSafeEqual(Buffer.from(given), Buffer.from(expected))) return { ok: false as const, reason: "bad signature" };
  return { ok: true as const, livemode };
}
