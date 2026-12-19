// Creates tables and loads the sample catalog. Run: DATABASE_URL=... npm run db:setup
// Safe to run on every deploy: schema uses "if not exists", seed rows are upserts.
import { readFileSync } from "node:fs";
import { SEED_BRANCHES, SEED_PRODUCTS } from "../server/shopCatalog.js";
import { hashPassword } from "../server/auth.js";
import { sql } from "../server/db.js";

const db = sql();
await db.unsafe(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
for (const b of SEED_BRANCHES) {
  await db`
    insert into branches (id, name, address, active, daily_capacity, slot_capacity)
    values (${b.id}, ${b.name}, ${b.address}, ${b.active}, ${b.dailyCapacity}, ${b.slotCapacity})
    on conflict (id) do update set name = excluded.name, address = excluded.address`;
}
for (const p of SEED_PRODUCTS) {
  await db`insert into products (id, name, available) values (${p.id}, ${p.name}, ${p.available})
    on conflict (id) do update set name = excluded.name`;
  for (const v of p.variants) {
    await db`insert into variants (product_id, id, label, price_centavos) values (${p.id}, ${v.id}, ${v.label}, ${v.price * 100})
      on conflict (product_id, id) do update set label = excluded.label, price_centavos = excluded.price_centavos`;
  }
}
// First owner account, from env (set in the Vercel dashboard, never in code).
// Only created when missing: a password changed later is never overwritten by a deploy.
const ownerEmail = (process.env.OWNER_LOGIN_EMAIL || "").trim().toLowerCase();
const ownerPw = process.env.OWNER_LOGIN_PASSWORD || "";
if (ownerEmail && ownerPw.length >= 10) {
  const made = await db`
    insert into staff_users (email, name, role, branch_id, password_hash)
    values (${ownerEmail}, ${process.env.OWNER_LOGIN_NAME || "Owner"}, 'owner', null, ${hashPassword(ownerPw)})
    on conflict (email) do nothing returning email`;
  console.log(made.length ? `Owner account ${ownerEmail} created.` : `Owner account ${ownerEmail} already exists.`);
} else if (ownerEmail) {
  console.log("OWNER_LOGIN_PASSWORD missing or under 10 characters; owner account not created.");
}
const [{ n }] = await db`select count(*)::int as n from variants`;
console.log(`Schema ready. ${SEED_BRANCHES.length} branches, ${SEED_PRODUCTS.length} products, ${n} priced variants.`);
await db.end();
