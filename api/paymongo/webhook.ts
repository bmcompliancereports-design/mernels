import { config } from "../../server/config.js";
import { sql } from "../../server/db.js";
import { json } from "../../server/http.js";
import { confirmPaidOrder } from "../../server/paid.js";
import { verifyWebhookSignature } from "../../server/paymongo.js";

interface PaymongoEvent {
  data?: {
    id?: string;
    attributes?: {
      type?: string;
      livemode?: boolean;
      data?: { id?: string; attributes?: { reference_number?: string; metadata?: { order_ref?: string } } };
    };
  };
}

/** POST /api/paymongo/webhook: the only place a PayMongo payment confirms an order (besides the direct lookup). */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = verifyWebhookSignature(req.headers.get("paymongo-signature"), raw, config.paymongoWebhookSecret());
  if (!sig.ok) return json({ ok: false, error: sig.reason }, 401);

  let evt: PaymongoEvent;
  try {
    evt = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "bad json" }, 400);
  }
  const a = evt.data?.attributes;
  const session = a?.data;
  const ref = session?.attributes?.metadata?.order_ref || session?.attributes?.reference_number || null;
  const eventId = evt.data?.id ?? `noid-${Date.now()}`;

  // Record every event once; a repeat delivery is acknowledged and ignored.
  const inserted = await sql()`
    insert into payment_events (id, type, order_ref, payload) values (${eventId}, ${a?.type ?? "unknown"}, ${ref}, ${sql().json(JSON.parse(raw))})
    on conflict (id) do nothing returning id`;
  if (!inserted.length) return json({ ok: true, duplicate: true });

  if (a?.type === "checkout_session.payment.paid" && ref) {
    await confirmPaidOrder(ref, { livemode: sig.livemode, sessionId: session?.id });
  }
  return json({ ok: true });
}
