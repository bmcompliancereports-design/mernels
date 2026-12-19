import { clearCookie } from "../auth.js";
import { json } from "../http.js";

export async function POST() {
  return json({ ok: true, data: null }, 200, { "set-cookie": clearCookie() });
}
