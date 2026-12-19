import { useCallback, useEffect, useRef, useState } from "react";
import { peso, STATUS_LABEL, type LiveStatus } from "../lib/shopApi";
import { manilaToday, staffApi, type BranchSummary, type StaffOrder, type StaffUser } from "../lib/staffApi";
import { MER_NELS_BRANCHES } from "../data/branches";
import { PICKUP_SLOTS } from "../lib/shopCatalogClient";

const SEED_BRANCHES = MER_NELS_BRANCHES.map((b) => ({ id: b.id, name: b.shortName }));
const slotLabel = (code: string) => PICKUP_SLOTS.find((s) => s.code === code)?.label ?? code;

/** The next step a counter can take from each status. */
const NEXT: Partial<Record<LiveStatus, { to: LiveStatus; label: string }>> = {
  confirmed: { to: "preparing", label: "Start preparing" },
  preparing: { to: "ready", label: "Mark ready" },
};
const FILTERS: (LiveStatus | "all")[] = ["all", "confirmed", "preparing", "ready", "claimed", "cancelled"];
const CHIP: Partial<Record<LiveStatus, string>> = {
  confirmed: "bg-[#fde9c8] text-choc",
  preparing: "bg-[#dfe9ff] text-choc",
  ready: "bg-[#d9f2dd] text-choc",
  claimed: "bg-choc text-cream",
  cancelled: "bg-[#eee] text-choc/60 line-through",
};

export default function StaffDashboard() {
  const [me, setMe] = useState<StaffUser | null | undefined>(undefined);
  useEffect(() => {
    staffApi.me().then((r) => setMe(r.ok ? r.data : null));
  }, []);
  if (me === undefined) return <Wrap><p className="eyebrow text-heritage">Loading…</p></Wrap>;
  if (!me) return <Login onIn={setMe} />;
  return <Board me={me} onOut={() => setMe(null)} />;
}

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <main className="shop-root bg-cream-deep px-4 pb-20 pt-8 md:px-8">
      <div className="mx-auto max-w-[1200px]">{children}</div>
    </main>
  );
}

function Login({ onIn }: { onIn: (u: StaffUser) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await staffApi.login(email, pw);
    setBusy(false);
    if (r.ok) onIn(r.data);
    else setErr(r.errors[0]);
  }
  return (
    <Wrap>
      <form onSubmit={go} className="mx-auto mt-6 max-w-md border-2 border-choc bg-cream p-6" data-testid="staff-login">
        <p className="eyebrow text-heritage">Branch dashboard</p>
        <h1 className="mt-1 text-3xl font-medium">Sign in</h1>
        <label className="label mt-6" htmlFor="s-email">Email</label>
        <input id="s-email" className="field" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label mt-4" htmlFor="s-pw">Password</label>
        <input id="s-pw" className="field" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        {err && <p role="alert" className="mt-4 text-heritage">{err}</p>}
        <button className="btn btn-red mt-6 w-full" disabled={busy || !email || !pw}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </Wrap>
  );
}

function Board({ me, onOut }: { me: StaffUser; onOut: () => void }) {
  const [date, setDate] = useState(manilaToday());
  const [branch, setBranch] = useState(me.branchId ?? "");
  const [filter, setFilter] = useState<LiveStatus | "all">("all");
  const [orders, setOrders] = useState<StaffOrder[] | null>(null);
  const [summary, setSummary] = useState<BranchSummary[] | null>(null);
  const [err, setErr] = useState("");
  const [busyRef, setBusyRef] = useState("");
  const isOwner = me.role === "owner";

  const load = useCallback(async () => {
    const r = await staffApi.orders(date, branch || undefined);
    if (r.ok) {
      setOrders(r.data);
      setErr("");
    } else if (r.status === 401) onOut();
    else setErr(r.errors[0]);
    if (isOwner) {
      const s = await staffApi.summary(date);
      if (s.ok) setSummary(s.data);
    }
  }, [date, branch, isOwner, onOut]);

  useEffect(() => {
    load();
    const t = setInterval(load, 20_000); // new paid orders appear without a reload
    return () => clearInterval(t);
  }, [load]);

  async function move(o: StaffOrder, to: LiveStatus) {
    if (to === "cancelled" && !confirm(`Cancel order ${o.ref} for ${o.name}? Refund it in PayMongo separately.`)) return;
    setBusyRef(o.ref);
    const r = await staffApi.setStatus(o.ref, to);
    setBusyRef("");
    if (!r.ok) setErr(r.errors[0]);
    load();
  }

  const shown = (orders ?? []).filter((o) => filter === "all" || o.status === filter);
  const count = (s: LiveStatus) => (orders ?? []).filter((o) => o.status === s).length;
  const testMode = (orders ?? []).some((o) => !o.livemode);

  return (
    <Wrap>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-heritage">{isOwner ? "Owner dashboard" : `Branch dashboard · ${SEED_BRANCHES.find((b) => b.id === me.branchId)?.name ?? "All branches"}`}</p>
          <h1 className="mt-1 text-4xl font-medium">Pickups</h1>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span>{me.name}</span>
          <button className="btn btn-ghost !min-h-[44px]" onClick={async () => { await staffApi.logout(); onOut(); }}>Sign out</button>
        </div>
      </div>
      {testMode && (
        <p className="mono mt-3 border-2 border-dashed border-heritage px-3 py-2 text-[0.7rem] uppercase tracking-wider text-heritage">
          Test mode · these orders were paid with test money
        </p>
      )}

      <ClaimBox onClaimed={load} />

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <div><label className="label" htmlFor="d-date">Pickup date</label><input id="d-date" type="date" className="field !w-44" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        {(isOwner || !me.branchId) && (
          <div>
            <label className="label" htmlFor="d-branch">Branch</label>
            <select id="d-branch" className="field !w-52" value={branch} onChange={(e) => setBranch(e.target.value)}>
              <option value="">All branches</option>
              {SEED_BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {isOwner && summary && (
        <div className="mt-6 grid gap-3 sm:grid-cols-3" data-testid="owner-summary">
          {summary.map((b) => (
            <div key={b.branch_id} className="border-2 border-choc bg-cream p-4">
              <p className="eyebrow text-heritage">{b.name}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">{peso(b.sales_centavos)}</p>
              <p className="text-sm">{b.orders} paid · {b.claimed} claimed</p>
            </div>
          ))}
        </div>
      )}

      <div role="tablist" aria-label="Filter by status" className="mt-6 flex flex-wrap gap-1 border-b-2 border-choc">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={`min-h-[44px] px-3 text-sm font-bold ${filter === f ? "bg-choc text-cream" : "hover:bg-cream"}`}>
            {f === "all" ? `All (${orders?.length ?? 0})` : `${STATUS_LABEL[f]} (${count(f)})`}
          </button>
        ))}
      </div>

      {err && <p role="alert" className="mt-4 border-l-4 border-heritage bg-cream p-3">{err}</p>}
      {orders === null ? (
        <p className="mt-6">Loading orders…</p>
      ) : shown.length === 0 ? (
        <p className="mt-6 border-2 border-dashed border-choc/30 p-6 text-center">No orders here for {date}.</p>
      ) : (
        <ul className="mt-4 space-y-3" data-testid="staff-orders">
          {shown.map((o) => {
            const next = NEXT[o.status];
            return (
              <li key={o.ref} className="grid gap-3 border-2 border-choc bg-cream p-4 md:grid-cols-[110px_1fr_auto] md:items-center">
                <div>
                  <p className="font-[family-name:var(--font-display)] text-xl leading-tight">{slotLabel(o.pickupTime)}</p>
                  <p className="mono mt-1 text-xs">{o.ref}</p>
                  {(isOwner || !me.branchId) && <p className="text-xs opacity-70">{o.branchName}</p>}
                </div>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 text-xs font-bold ${CHIP[o.status] ?? ""}`}>{STATUS_LABEL[o.status]}</span>
                    <b>{o.name}</b>
                    <a className="text-sm underline" href={`tel:${o.mobile}`}>{o.mobile}</a>
                  </p>
                  <ul className="mt-2 text-sm">
                    {o.items.map((i, n) => (
                      <li key={n}>
                        {i.qty} × {i.name}, {i.variant}
                        {i.greeting && <span className="ml-1 bg-[#fff3d6] px-1 font-bold">“{i.greeting}”</span>}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 text-sm opacity-75">Paid {peso(o.totalCentavos)}</p>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  {next && <button className="btn btn-red !min-h-[44px]" disabled={busyRef === o.ref} onClick={() => move(o, next.to)}>{next.label}</button>}
                  {o.status === "ready" && <span className="self-center text-sm">Scan the customer's QR to hand over</span>}
                  {isOwner && ["confirmed", "preparing", "ready"].includes(o.status) && (
                    <button className="btn btn-ghost !min-h-[44px]" disabled={busyRef === o.ref} onClick={() => move(o, "cancelled")}>Cancel</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Wrap>
  );
}

/** Claim by camera (where the browser can read QR codes) or by typing the 10-character code. */
function ClaimBox({ onClaimed }: { onClaimed: () => void }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canScan = typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;

  const submit = useCallback(async (value: string) => {
    if (!value.trim()) return;
    const r = await staffApi.claim(value);
    setMsg(r.ok ? { ok: true, text: `Handed over: ${r.data.ref} for ${r.data.name}.` } : { ok: false, text: r.errors[0] });
    if (r.ok) {
      setCode("");
      onClaimed();
    }
  }, [onClaimed]);

  useEffect(() => {
    if (!scanning) return;
    let stream: MediaStream | null = null;
    let stop = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const v = videoRef.current!;
        v.srcObject = stream;
        await v.play();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const detector = new (window as any).BarcodeDetector({ formats: ["qr_code"] });
        while (!stop) {
          const codes = await detector.detect(v).catch(() => []);
          if (codes[0]?.rawValue) {
            stop = true;
            setScanning(false);
            await submit(codes[0].rawValue);
            break;
          }
          await new Promise((r) => setTimeout(r, 250));
        }
      } catch {
        setMsg({ ok: false, text: "Camera not available. Type the code instead." });
        setScanning(false);
      }
    })();
    return () => {
      stop = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [scanning, submit]);

  return (
    <section aria-label="Claim a pickup" className="mt-6 border-2 border-choc bg-cream p-4">
      <p className="eyebrow text-heritage">Hand over a cake</p>
      <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); submit(code); }}>
        <input aria-label="Claim code" className="field mono !w-56 uppercase tracking-widest" value={code} onChange={(e) => setCode(e.target.value)} placeholder="10-character code" maxLength={60} data-testid="claim-input" />
        <button className="btn btn-red !min-h-[44px]" disabled={!code.trim()}>Claim</button>
        {canScan && <button type="button" className="btn btn-ghost !min-h-[44px]" onClick={() => setScanning((s) => !s)}>{scanning ? "Stop camera" : "Scan QR"}</button>}
      </form>
      {scanning && <video ref={videoRef} muted playsInline className="mt-3 aspect-video w-full max-w-sm bg-black object-cover" />}
      {msg && <p role="status" className={`mt-3 font-bold ${msg.ok ? "text-[#1b6b2a]" : "text-heritage"}`} data-testid="claim-msg">{msg.text}</p>}
    </section>
  );
}
