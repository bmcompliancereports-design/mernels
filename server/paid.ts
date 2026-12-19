import { sendNewOrderEmail } from "./email.js";
import { markPaid } from "./orders.js";

/** Confirm an order once, then email the owner once. */
export async function confirmPaidOrder(ref: string, opts: { livemode: boolean; sessionId?: string }) {
  const first = await markPaid(ref, opts);
  if (first) await sendNewOrderEmail(ref).catch((e) => console.error("[email]", e));
  return first;
}
