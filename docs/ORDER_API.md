# Order API (E02)

Real pickup orders: Vercel Functions in `api/`, Postgres (Neon) via `server/db.ts`, PayMongo hosted checkout.
When `/api/health` is unreachable, the site falls back to the browser-only demo.

## Flow
1. `POST /api/orders` validates, recomputes prices from the database, and holds the pickup slot in one transaction (branch row locked, so the last slot cannot be sold twice). Status `pending_payment`, held 30 minutes.
2. The buyer pays on PayMongo (GCash, Maya, card). Without keys and with `ALLOW_MOCK_PAYMENTS=1`, a test screen at `/#/pay/mock/:ref` stands in.
3. `POST /api/paymongo/webhook` checks the `Paymongo-Signature` HMAC, stores the event once, and confirms the order. `GET /api/orders/:ref` also asks PayMongo directly if the webhook is late.
4. Confirmation creates a single-use claim code (QR `MERNELS:<ref>:<code>`) and emails the owner once.

## Routes
| Route | Purpose |
|---|---|
| `GET /api/health` | database and payment mode |
| `GET /api/availability?branch=&date=` | pickup slots left |
| `POST /api/orders` | create order, returns `payUrl` |
| `GET /api/orders/:ref?t=` or `?m=<last 4 digits>` | buyer's order view (QR only with `t`) |
| `POST /api/paymongo/webhook` | payment confirmation |
| `POST /api/dev/mock-pay` | demo payment, off with a live key |

## Local
```bash
cp .env.example .env.local   # set DATABASE_URL to a local Postgres or a Neon branch
npm run db:setup
npm run dev:api              # API on :3001
npm run dev                  # Vite proxies /api to :3001
```

## Not done yet
- Staff dashboard on the real data, QR claim scan (E03).
- Per-variant daily stock; today only branch and slot capacity are enforced.
- A paid order whose 30-minute hold already expired is still confirmed (money was taken); staff must check capacity.
