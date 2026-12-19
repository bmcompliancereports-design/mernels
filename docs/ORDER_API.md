# Order API (E02)

Real pickup orders: Vercel Functions in `api/`, Postgres (Neon) via `server/db.ts`, PayMongo hosted checkout.
When `/api/health` is unreachable, the site falls back to the browser-only demo.

## Flow
1. `POST /api/orders` validates, recomputes prices from the database, and holds the pickup slot in one transaction (branch row locked, so the last slot cannot be sold twice). Status `pending_payment`, held 30 minutes.
2. The buyer pays on PayMongo (GCash, Maya, card). Without keys and with `ALLOW_MOCK_PAYMENTS=1`, a test screen at `/#/pay/mock/:ref` stands in.
3. `POST /api/paymongo/webhook` checks the `Paymongo-Signature` HMAC, stores the event once, and confirms the order. `GET /api/orders/:ref` also asks PayMongo directly if the webhook is late.
4. Confirmation creates a single-use claim code (QR `MERNELS:<ref>:<code>`) and emails the owner once.

## Dashboard (E03)
`/#/dashboard` shows the real staff dashboard when `/api/health` answers, else the browser demo (`/#/dashboard/demo`). Every status change and claim is written to `order_events` with who did it.

## Routes
| Route | Purpose |
|---|---|
| `GET /api/health` | database and payment mode |
| `GET /api/availability?branch=&date=` | pickup slots left |
| `POST /api/orders` | create order, returns `payUrl` |
| `GET /api/orders/:ref?t=` or `?m=<last 4 digits>` | buyer's order view (QR only with `t`) |
| `POST /api/paymongo/webhook` | payment confirmation |
| `POST /api/dev/mock-pay` | demo payment, off with a live key |
| `POST /api/staff/login`, `/logout`, `GET /api/staff/me` | staff session (HttpOnly signed cookie, 12 h; 8 wrong passwords lock an email for 15 min) |
| `GET /api/staff/orders?date=&branch=` | paid orders for a pickup date; staff see only their branch |
| `POST /api/staff/status {ref, status}` | confirmed → preparing → ready (owner can also cancel) |
| `POST /api/staff/claim {code}` | QR text or 10-character code; single use, second try is refused and logged |
| `GET /api/staff/summary?date=` | owner only: paid orders, sales and claims per branch |

## Local
```bash
cp .env.example .env.local   # set DATABASE_URL to a local Postgres or a Neon branch
npm run db:setup
npm run dev:api              # API on :3001
npm run dev                  # Vite proxies /api to :3001
STAFF_PASSWORD='<10+ chars>' npm run staff:add -- owner@example.com "Owner" owner
STAFF_PASSWORD='<10+ chars>' npm run staff:add -- lb@example.com "Los Baños counter" staff los-banos
```

## Not done yet
- Editing menu, prices, stock and slots from the dashboard (today: `db/setup.ts` and SQL).
- Per-variant daily stock; today only branch and slot capacity are enforced.
- A paid order whose 30-minute hold already expired is still confirmed (money was taken); staff must check capacity.
