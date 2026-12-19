import type { Staff } from "./auth.js";
import { sql } from "./db.js";
import type { OrderStatus } from "./orders.js";

/** Allowed moves on the counter. Claiming goes through the claim code, not here. */
const NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = {
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "confirmed", "cancelled"],
  ready: ["preparing", "cancelled"],
};

export async function listOrders(s: Staff, opts: { date: string; branchId?: string }) {
  const db = sql();
  const branch = s.role === "owner" || !s.branchId ? opts.branchId || null : s.branchId;
  const rows = await db`
    select o.ref, o.status, o.branch_id, b.name as branch_name, o.pickup_date, o.pickup_time,
      o.customer_name, o.customer_mobile, o.total_centavos, o.paid_at, o.claimed_at, o.livemode,
      coalesce(json_agg(json_build_object('name', i.name, 'variant', i.variant_label, 'qty', i.qty, 'greeting', i.greeting, 'occasion', i.occasion) order by i.line_no) filter (where i.line_no is not null), '[]') as items
    from orders o
    join branches b on b.id = o.branch_id
    left join order_items i on i.order_ref = o.ref
    where o.pickup_date = ${opts.date}
      and o.status in ('confirmed','preparing','ready','claimed','cancelled')
      and (${branch}::text is null or o.branch_id = ${branch})
    group by o.ref, b.name
    order by o.pickup_time, o.ref`;
  return rows.map((r) => ({
    ref: r.ref,
    status: r.status as OrderStatus,
    branchId: r.branch_id,
    branchName: r.branch_name,
    pickupDate: String(r.pickup_date),
    pickupTime: r.pickup_time,
    name: r.customer_name,
    mobile: r.customer_mobile,
    totalCentavos: r.total_centavos,
    paidAt: r.paid_at,
    claimedAt: r.claimed_at,
    livemode: r.livemode,
    items: r.items as { name: string; variant: string; qty: number; greeting: string; occasion: string }[],
  }));
}

export async function setStatus(s: Staff, ref: string, to: OrderStatus): Promise<{ ok: true } | { ok: false; error: string; code: number }> {
  return sql().begin(async (tx) => {
    const [o] = await tx`select ref, status, branch_id from orders where ref = ${ref} for update`;
    if (!o || (s.role !== "owner" && s.branchId && s.branchId !== o.branch_id)) return { ok: false as const, error: "Order not found.", code: 404 };
    if (to === "cancelled" && s.role !== "owner") return { ok: false as const, error: "Only the owner can cancel a paid order.", code: 403 };
    if (!NEXT[o.status as OrderStatus]?.includes(to)) return { ok: false as const, error: `Cannot move an order from ${o.status} to ${to}.`, code: 409 };
    await tx`update orders set status = ${to} where ref = ${ref}`;
    await tx`insert into order_events (order_ref, actor, from_status, to_status) values (${ref}, ${s.email}, ${o.status}, ${to})`;
    return { ok: true as const };
  });
}

/** Accepts the QR text "MERNELS:<ref>:<code>" or the 10-character code alone. Single use. */
export async function claim(s: Staff, scanned: string) {
  const text = scanned.trim().toUpperCase();
  const m = /^MERNELS:(MN-[A-Z0-9]+):([A-Z0-9]{10})$/.exec(text);
  const code = m ? m[2] : /^[A-Z0-9]{10}$/.test(text) ? text : null;
  if (!code) return { ok: false as const, error: "That is not a Mer-Nel's claim code." };
  return sql().begin(async (tx) => {
    const [o] = await tx`select ref, status, branch_id, customer_name, claimed_at from orders where claim_code = ${code} for update`;
    if (!o || (m && m[1] !== o.ref)) return { ok: false as const, error: "No order has this claim code." };
    if (s.role !== "owner" && s.branchId && s.branchId !== o.branch_id) return { ok: false as const, error: "This order is for another branch." };
    if (o.status === "claimed") {
      await tx`insert into order_events (order_ref, actor, from_status, to_status, note) values (${o.ref}, ${s.email}, 'claimed', 'claimed', 'refused: second claim')`;
      return { ok: false as const, error: `Already claimed at ${new Date(o.claimed_at).toLocaleString("en-PH", { timeZone: "Asia/Manila" })}.` };
    }
    if (o.status === "cancelled") return { ok: false as const, error: "This order was cancelled." };
    await tx`update orders set status = 'claimed', claimed_at = now() where ref = ${o.ref}`;
    await tx`insert into order_events (order_ref, actor, from_status, to_status) values (${o.ref}, ${s.email}, ${o.status}, 'claimed')`;
    return { ok: true as const, ref: o.ref as string, name: o.customer_name as string };
  });
}

/** Owner view: paid orders and sales per branch for a date. */
export async function summary(date: string) {
  return sql()`
    select b.id as branch_id, b.name, count(o.ref)::int as orders,
      coalesce(sum(o.total_centavos), 0)::int as sales_centavos,
      count(o.ref) filter (where o.status = 'claimed')::int as claimed
    from branches b
    left join orders o on o.branch_id = b.id and o.pickup_date = ${date} and o.paid_at is not null and o.status <> 'cancelled'
    group by b.id, b.name, b.active having b.active or count(o.ref) > 0 order by b.name`;
}
