import { config } from "./config.js";
import { getOrderForEmail } from "./orders.js";

const peso = (c: number) => `₱${(c / 100).toLocaleString("en-PH", { minimumFractionDigits: 0 })}`;
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

/** One email to the owner per confirmed order. Skipped (logged) when no email provider is set. */
export async function sendNewOrderEmail(ref: string) {
  const found = await getOrderForEmail(ref);
  if (!found) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const o = found as any;
  const lines = o.items
    .map((i: { qty: number; name: string; variant_label: string; greeting: string; unit_centavos: number }) =>
      `<li>${i.qty} × ${esc(i.name)}, ${esc(i.variant_label)}${i.greeting ? ` · dedication: “${esc(i.greeting)}”` : ""} · ${peso(i.unit_centavos * i.qty)}</li>`)
    .join("");
  const subject = `New paid order ${o.ref}: ${o.branch_name}, ${o.pickup_date} ${o.pickup_time}`;
  const html = `<h2>New paid order ${esc(o.ref)}${o.livemode ? "" : " (TEST MODE)"}</h2>
<p><b>Pickup:</b> ${esc(o.branch_name)}, ${esc(o.pickup_date)} at ${esc(o.pickup_time)}</p>
<p><b>Customer:</b> ${esc(o.customer_name)}, ${esc(o.customer_mobile)}${o.customer_email ? `, ${esc(o.customer_email)}` : ""}</p>
<ul>${lines}</ul><p><b>Total paid:</b> ${peso(o.total_centavos)}</p>
<p><a href="${config.siteUrl()}/#/dashboard">Open the dashboard</a></p>`;
  if (!config.resendKey() || !config.ownerEmail()) {
    console.log(`[email skipped: no RESEND_API_KEY or OWNER_EMAIL] ${subject}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${config.resendKey()}`, "content-type": "application/json" },
    body: JSON.stringify({ from: config.emailFrom(), to: [config.ownerEmail()], subject, html }),
  });
  if (!res.ok) console.error(`[email failed ${res.status}] ${await res.text()}`);
}
