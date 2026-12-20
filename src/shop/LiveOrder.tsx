import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { peso, shopApi, STATUS_LABEL, type LiveOrder, type LiveStatus } from "../lib/shopApi";
import { PICKUP_SLOTS } from "../lib/shopCatalogClient";
import { goHome, goShop } from "./route";

const STEPS: LiveStatus[] = ["confirmed", "preparing", "ready", "claimed"];

function useLiveOrder(ref: string, proof: { t?: string; m?: string }) {
  const [order, setOrder] = useState<LiveOrder | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0;
    async function load() {
      const r = await shopApi.getOrder(ref, proof);
      if (!alive) return;
      if (r.ok) {
        setOrder(r.data);
        setError("");
        // While payment is pending, check again: the PayMongo webhook can take a few seconds.
        if (r.data.status === "pending_payment" && tries++ < 40) timer = setTimeout(load, 3000);
      } else setError(r.errors[0]);
    }
    load();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [ref, proof.t, proof.m]);
  return { order, error };
}

const slotLabel = (code: string) => PICKUP_SLOTS.find((s) => s.code === code)?.label ?? code;
const niceDate = (iso: string) =>
  new Date(`${iso}T00:00:00+08:00`).toLocaleDateString("en-PH", { weekday: "short", month: "long", day: "numeric", timeZone: "Asia/Manila" });

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="shop-root px-5 pb-24 pt-10 md:px-[4vw]">
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={() => goHome()} className="mono mb-10 inline-block text-[#5C4D48] hover:text-[#C4161C]">
          ← Mer-Nel’s Cake House
        </button>
        {children}
      </div>
    </main>
  );
}

function TestBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p data-testid="test-mode-banner" className="mono mb-6 border-2 border-dashed border-heritage px-3 py-2 text-[0.7rem] uppercase tracking-wider text-heritage">
      Test mode · concept by G. Studio · no real money is charged and Mer-Nel's does not receive this order
    </p>
  );
}

export function OrderStatusPage({ ref, q }: { ref: string; q: URLSearchParams }) {
  const t = q.get("t") ?? undefined;
  const m = q.get("m") ?? undefined;
  const { order, error } = useLiveOrder(ref, { t, m });
  const [qr, setQr] = useState("");

  useEffect(() => {
    if (order?.claimCode) {
      QRCode.toDataURL(`MERNELS:${order.ref}:${order.claimCode}`, { margin: 1, width: 480, color: { dark: "#1E1310", light: "#ffffff" } }).then(setQr);
    }
  }, [order?.claimCode, order?.ref]);

  if (error) return <Shell><h1 className="text-[clamp(2rem,4vw,3.4rem)] font-medium">Order not found</h1><p className="mt-4">{error}</p><button type="button" onClick={() => goHome("#configurator")} className="btn btn-red mt-8">Back to ordering</button></Shell>;
  if (!order) return <Shell><p aria-live="polite" className="eyebrow text-heritage">Loading your order…</p></Shell>;

  const paid = !["pending_payment", "expired", "cancelled"].includes(order.status);
  const idx = STEPS.indexOf(order.status);
  return (
    <Shell>
      <TestBanner show={order.testMode} />
      <p className={`eyebrow ${paid ? "text-pandan" : "text-yema"}`}>{paid ? "Paid and confirmed" : STATUS_LABEL[order.status]}</p>
      <h1 className="mt-2 text-[clamp(2.4rem,4vw,4rem)] font-medium" data-testid="order-ref">Order {order.ref}</h1>

      {order.status === "pending_payment" && (
        <p className="mt-4 border-l-4 border-heritage bg-cream-deep p-4" aria-live="polite">
          {q.get("cancelled") ? "Payment was cancelled. " : "Waiting for the payment confirmation. This page updates by itself. "}
          Your pickup slot is held until {new Date(order.holdExpiresAt!).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}.
        </p>
      )}
      {order.status === "expired" && <p className="mt-4 border-l-4 border-heritage bg-cream-deep p-4">The payment did not arrive in time, so the slot was released. <button type="button" className="underline" onClick={() => goHome("#configurator")}>Order again</button>.</p>}

      {paid && (
        <>
          <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Order progress">
            {STEPS.map((s, i) => (
              <li key={s} className={`border-t-4 pt-2 text-sm ${i <= idx ? "border-heritage font-bold" : "border-choc/20 opacity-60"}`} aria-current={i === idx ? "step" : undefined}>{STATUS_LABEL[s]}</li>
            ))}
          </ol>
          {order.claimCode ? (
            <div className="mt-10 grid items-center gap-8 border-y-2 border-choc py-8 sm:grid-cols-[220px_1fr]">
              {qr ? <img data-testid="claim-qr" src={qr} alt={`QR claim code for order ${order.ref}`} className="w-[220px] bg-cream" /> : <div className="h-[220px] w-[220px] bg-cream-deep" />}
              <div>
                <p className="eyebrow text-heritage">Show this at the counter</p>
                <p className="mono mt-2 text-2xl tracking-[0.2em]" data-testid="claim-code">{order.claimCode}</p>
                <p className="mt-3">Staff scan the code, check the name <b>{order.name}</b>, and hand over your cake. Screenshot this page in case you lose signal.</p>
              </div>
            </div>
          ) : (
            <p className="mt-8 border-l-4 border-heritage bg-cream-deep p-4">Open the link from your order page to see the QR claim code.</p>
          )}
        </>
      )}

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div><dt className="eyebrow text-heritage">Pickup</dt><dd>{order.branch.name}, {niceDate(order.pickupDate)}, {slotLabel(order.pickupTime)}</dd><dd className="text-sm opacity-75">{order.branch.address}</dd></div>
        <div><dt className="eyebrow text-heritage">{paid ? "Total paid" : "Total"}</dt><dd className="font-[family-name:var(--font-display)] text-3xl">{peso(order.totalCentavos)}</dd></div>
      </dl>
      <ul className="mt-6 space-y-2">
        {order.items.map((i, n) => <li key={n}>{i.qty} × {i.name}, {i.variantLabel}{i.greeting && <span className="italic"> · “{i.greeting}”</span>}</li>)}
      </ul>
      <div className="mt-10 flex flex-wrap gap-3"><button type="button" onClick={() => goHome()} className="btn">Back to the site</button></div>
    </Shell>
  );
}

/** Stand-in for the PayMongo page while no PayMongo keys are set. Only reachable when the server allows mock payments. */
export function MockPayPage({ ref, q }: { ref: string; q: URLSearchParams }) {
  const t = q.get("t") ?? "";
  const { order, error } = useLiveOrder(ref, { t });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [method, setMethod] = useState("GCash");

  async function pay() {
    setBusy(true);
    const r = await shopApi.mockPay(ref, t);
    setBusy(false);
    if (r.ok) goShop(`/order/${ref}?t=${encodeURIComponent(t)}&paid=1`);
    else setErr(r.errors[0]);
  }
  if (error) return <Shell><p>{error}</p></Shell>;
  if (!order) return <Shell><p className="eyebrow text-heritage">Loading…</p></Shell>;
  return (
    <Shell>
      <TestBanner show />
      <p className="eyebrow text-heritage">Simulated checkout</p>
      <h1 className="mt-2 text-[clamp(2.2rem,4vw,3.6rem)] font-medium">Pay {peso(order.totalCentavos)}</h1>
      <p className="mt-3">This screen stands in for PayMongo until test keys are connected. Pick a method to see the flow.</p>
      <fieldset className="mt-6 grid gap-3 sm:grid-cols-3">
        <legend className="label">Payment method</legend>
        {["GCash", "Maya", "Card"].map((m) => (
          <label key={m} className={`btn ${method === m ? "btn-red" : "btn-ghost"} cursor-pointer`}>
            <input type="radio" name="pm" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />{m}
          </label>
        ))}
      </fieldset>
      {err && <p role="alert" className="mt-4 text-heritage">{err}</p>}
      <div className="mt-8 flex flex-wrap gap-3">
        <button className="btn btn-red" onClick={pay} disabled={busy} data-testid="mock-pay">{busy ? "Paying…" : `Pay with ${method} (test)`}</button>
        <button type="button" className="btn" onClick={() => goShop(`/order/${ref}?t=${encodeURIComponent(t)}&cancelled=1`)}>Cancel</button>
      </div>
    </Shell>
  );
}
