// Adds or updates a dashboard account.
// npm run staff:add -- <email> <name> <owner|staff> [branch-id]   (password is read from STAFF_PASSWORD)
import { hashPassword } from "../server/auth.js";
import { sql } from "../server/db.js";

const [email, name, role, branch] = process.argv.slice(2);
const pw = process.env.STAFF_PASSWORD || "";
if (!email || !name || !["owner", "staff"].includes(role) || pw.length < 10) {
  console.error("Usage: STAFF_PASSWORD=<10+ chars> npm run staff:add -- <email> <name> <owner|staff> [branch-id]");
  process.exit(1);
}
const db = sql();
await db`
  insert into staff_users (email, name, role, branch_id, password_hash)
  values (${email.toLowerCase()}, ${name}, ${role}, ${branch || null}, ${hashPassword(pw)})
  on conflict (email) do update set name = excluded.name, role = excluded.role, branch_id = excluded.branch_id,
    password_hash = excluded.password_hash, active = true`;
console.log(`Saved ${role} ${email}${branch ? ` for ${branch}` : " (all branches)"}.`);
await db.end();
