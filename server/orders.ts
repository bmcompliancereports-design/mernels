import { config } from "./config.js";
import { sql } from "./db.js";
import { newClaimCode, newOrderRef, newViewToken } from "./ids.js";
import type { OrderRequest } from "./validate.js";

export type OrderStatus = "pending_payment" | "confirmed" | "preparing" | "ready" | "claimed" | "cancelled" | "expired";

/** Statuses that hold a pickup slot. Unpaid orders hold it only for config.holdMinutes. */
const HOLDING = `(status in ('confirmed','preparing','ready','claimed')
  or (status = 'pending_payment' and created_at > now() - make_interval(mins => ${config.holdMinutes})))`;

export async function availability(branchId: string, date: string, slots: string[]) {
  const db = sql();
  const [branch] = await db`select id, active, daily_capacity, slot_capacity from branches where id = ${branchId}`;
  if (!branch) return null;
  const rows = await db.unsafe(
    `select pickup_time, count(*)::int as n from orders where branch_id = $1 and pickup_date = $2 and ${HOLDING} group by pickup_time`,
    [branchId, date],
  );
  const used = new Map(rows.map((r) => [r.pickup_time as string, r.n as number]));
  const dayUsed = rows.reduce((t, r) => t + (r.n as number), 0);
  const dayLeft = branch.active ? Math.max(0, branch.daily_capacity - dayUsed) : 0;
  return {
    branchId,
    date,
    dayLeft,
    slots: slots.map((t) => ({ time: t, left: Math.max(0, Math.min(branch.slot_capacity - (used.get(t) ?? 0), dayLeft)) })),
  };
}

export interface CreatedOrder {
  ref: string;
  viewToken: string;
  totalCentavos: number;
  items: { name: string; variantLabel: string; unitCentavos: number; qty: number }[];
}

/**
 * Creates an unpaid order and holds its pickup slot, in one transaction.
 * The branch row is locked so two buyers cannot take the last slot at once.
 */
export async function createOrder(r: OrderRequest): Promise<{ ok: true; order: CreatedOrder } | { ok: false; errors: string[] }> {
  return sql().begin(async (tx) => {
    const [branch] = await tx`select * from branches where id = ${r.branchId} for update`;
    if (!branch || !branch.active) return { ok: false as const, errors: ["Choose an active pickup branch."] };

    const errors: string[] = [];
    const items: CreatedOrder["items"] = [];
    const lines = [];
    for (const l of r.lines) {
      const [v] = await tx`
        select p.name, p.available, v.label, v.price_centavos
        from variants v join products p on p.id = v.product_id
        where v.product_id = ${l.productId} and v.id = ${l.variantId}`;
      if (!v) { errors.push("An item in your order is no longer on the menu."); continue; }
      if (!v.available) { errors.push(`${v.name} is not available right now.`); continue; }
      items.push({ name: v.name, variantLabel: v.label, unitCentavos: v.price_centavos, qty: l.qty });
      lines.push({ ...l, name: v.name, label: v.label, unit: v.price_centavos as number });
    }
    if (errors.length) return { ok: false as const, errors: [...new Set(errors)] };

    const [{ day, slot }] = await tx.unsafe(
      `select count(*)::int as day, count(*) filter (where pickup_time = $3)::int as slot
       from orders where branch_id = $1 and pickup_date = $2 and ${HOLDING}`,
      [r.branchId, r.pickupDate, r.pickupTime],
    );
    if (day >= branch.daily_capacity || slot >= branch.slot_capacity)
      return { ok: false as const, errors: ["That pickup time is full. Pick another time or date."] };

    const ref = newOrderRef();
    const viewToken = newViewToken();
    const total = lines.reduce((t, l) => t + l.unit * l.qty, 0);
    await tx`
      insert into orders (ref, view_token, status, branch_id, pickup_date, pickup_time,
        customer_name, customer_mobile, customer_email, total_centavos)
      values (${ref}, ${viewToken}, 'pending_payment', ${r.branchId}, ${r.pickupDate}, ${r.pickupTime},
        ${r.name}, ${r.mobile}, ${r.email}, ${total})`;
    for (const [i, l] of lines.entries()) {
      await tx`
        insert into order_items (order_ref, line_no, product_id, variant_id, name, variant_label, unit_centavos, qty, occasion, greeting)
        values (${ref}, ${i + 1}, ${l.productId}, ${l.variantId}, ${l.name}, ${l.label}, ${l.unit}, ${l.qty}, ${l.occasion}, ${l.greeting})`;
    }
    return { ok: true as const, order: { ref, viewToken, totalCentavos: total, items } };
  });
}

export async function setCheckoutSession(ref: string, sessionId: string) {
  await sql()`update orders set checkout_session_id = ${sessionId} where ref = ${ref}`;
}

/**
 * Marks an order paid. Idempotent: a second call changes nothing.
 * Returns true only the first time, so the caller sends the email once.
 */
export async function markPaid(ref: string, opts: { livemode: boolean; sessionId?: string }) {
  const rows = await sql()`
    update orders set status = 'confirmed', paid_at = now(), claim_code = ${newClaimCode()},
      livemode = ${opts.livemode}, checkout_session_id = coalesce(checkout_session_id, ${opts.sessionId ?? null})
    where ref = ${ref} and status in ('pending_payment','expired') and paid_at is null
    returning ref`;
  return rows.length === 1;
}

export interface PublicOrder {
  ref: string;
  status: OrderStatus;
  createdAt: string;
  branch: { id: string; name: string; address: string };
  pickupDate: string;
  pickupTime: string;
  name: string;
  totalCentavos: number;
  claimCode: string | null;
  checkoutSessionId: string | null;
  holdExpiresAt: string | null;
  items: { name: string; variantLabel: string; unitCentavos: number; qty: number; occasion: string; greeting: string }[];
}

/** Reads an order for its buyer. Needs the view token (from the order link) or the last 4 digits of the mobile. */
export async function getOrder(ref: string, proof: { token?: string; mobileLast4?: string }): Promise<PublicOrder | null> {
  const db = sql();
  const [o] = await db`
    select o.*, b.name as branch_name, b.address as branch_address
    from orders o join branches b on b.id = o.branch_id where o.ref = ${ref.toUpperCase()}`;
  if (!o) return null;
  const tokenOk = proof.token && proof.token === o.view_token;
  const mobileOk = proof.mobileLast4 && /^\d{4}$/.test(proof.mobileLast4) && o.customer_mobile.endsWith(proof.mobileLast4);
  if (!tokenOk && !mobileOk) return null;
  const items = await db`select * from order_items where order_ref = ${o.ref} order by line_no`;
  const hold = new Date(new Date(o.created_at).getTime() + config.holdMinutes * 60_000);
  const expired = o.status === "pending_payment" && hold < new Date();
  return {
    ref: o.ref,
    status: expired ? "expired" : o.status,
    createdAt: new Date(o.created_at).toISOString(),
    branch: { id: o.branch_id, name: o.branch_name, address: o.branch_address },
    pickupDate: toDate(o.pickup_date),
    pickupTime: o.pickup_time,
    name: o.customer_name,
    totalCentavos: o.total_centavos,
    claimCode: tokenOk ? o.claim_code : null,
    checkoutSessionId: o.checkout_session_id,
    holdExpiresAt: o.status === "pending_payment" ? hold.toISOString() : null,
    items: items.map((i) => ({ name: i.name, variantLabel: i.variant_label, unitCentavos: i.unit_centavos, qty: i.qty, occasion: i.occasion, greeting: i.greeting })),
  };
}

/** Full row for the owner email. */
export async function getOrderForEmail(ref: string) {
  const db = sql();
  const [o] = await db`select o.*, b.name as branch_name from orders o join branches b on b.id = o.branch_id where o.ref = ${ref}`;
  if (!o) return null;
  const items = await db`select * from order_items where order_ref = ${ref} order by line_no`;
  return { ...o, pickup_date: toDate(o.pickup_date), items };
}

function toDate(v: unknown) {
  return String(v).slice(0, 10);
}
