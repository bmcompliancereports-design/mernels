import { paymentMode } from "../server/config.js";
import { sql } from "../server/db.js";
import { json } from "../server/http.js";

export async function GET() {
  let db = false;
  try {
    await sql()`select 1`;
    db = true;
  } catch {
    db = false;
  }
  return json({ ok: db, db, payment: paymentMode() });
}
