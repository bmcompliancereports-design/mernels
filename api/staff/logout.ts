import { clearCookie } from "../../server/auth.js";
import { json } from "../../server/http.js";

export async function POST() {
  return json({ ok: true, data: null }, 200, { "set-cookie": clearCookie() });
}
