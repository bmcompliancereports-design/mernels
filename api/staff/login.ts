import { login, sessionCookie } from "../../server/auth.js";
import { fail, json, readJson, serverError } from "../../server/http.js";

export async function POST(req: Request) {
  try {
    const b = ((await readJson(req)) ?? {}) as { email?: string; password?: string };
    if (!b.email || !b.password) return fail(["Enter your email and password."]);
    const s = await login(String(b.email).slice(0, 120), String(b.password).slice(0, 200));
    if (s === "locked") return fail(["Too many wrong passwords. Try again in 15 minutes."], 429);
    if (!s) return fail(["Wrong email or password."], 401);
    return json({ ok: true, data: s }, 200, { "set-cookie": sessionCookie(s.email) });
  } catch (e) {
    return serverError(e);
  }
}
