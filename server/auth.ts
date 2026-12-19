import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { sql } from "./db.js";

export interface Staff {
  email: string;
  name: string;
  role: "staff" | "owner";
  branchId: string | null;
}

const COOKIE = "mn_staff";
const MAX_AGE = 12 * 3600; // one working day

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return s;
}

export function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64")}$${scryptSync(pw, salt, 32).toString("base64")}`;
}

export function checkPassword(pw: string, stored: string) {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const got = scryptSync(pw, Buffer.from(salt, "base64"), 32);
  const want = Buffer.from(hash, "base64");
  return got.length === want.length && timingSafeEqual(got, want);
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function sessionCookie(email: string) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = Buffer.from(JSON.stringify({ e: email, x: exp })).toString("base64url");
  const secure = (process.env.SITE_URL || "").startsWith("https://") ? "; Secure" : "";
  return `${COOKIE}=${payload}.${sign(payload)}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${MAX_AGE}${secure}`;
}

export const clearCookie = () => `${COOKIE}=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0`;

/** Returns the signed-in staff member, or null. Re-reads the account so a deactivated user is out at once. */
export async function currentStaff(req: Request): Promise<Staff | null> {
  const raw = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const want = sign(payload);
  if (sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  let data: { e?: string; x?: number };
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return null;
  }
  if (!data.e || !data.x || data.x < Date.now() / 1000) return null;
  const [u] = await sql()`select email, name, role, branch_id from staff_users where email = ${data.e} and active`;
  return u ? { email: u.email, name: u.name, role: u.role, branchId: u.branch_id } : null;
}

/** Too many wrong passwords for one email in 15 minutes locks that email for the rest of the window. */
const MAX_FAILURES = 8;

export async function login(email: string, password: string): Promise<Staff | "locked" | null> {
  const db = sql();
  const key = email.trim().toLowerCase();
  const [{ n }] = await db`select count(*)::int as n from login_failures where email = ${key} and at > now() - interval '15 minutes'`;
  if (n >= MAX_FAILURES) return "locked";
  const [u] = await db`select * from staff_users where email = ${key} and active`;
  // Run scrypt even for unknown emails so timing does not reveal which accounts exist.
  const ok = checkPassword(password, u?.password_hash ?? "scrypt$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=");
  if (!u || !ok) {
    await db`insert into login_failures (email) values (${key})`;
    return null;
  }
  await db`delete from login_failures where email = ${key}`;
  return { email: u.email, name: u.name, role: u.role, branchId: u.branch_id };
}

/** A staff member sees only their branch; an owner or an all-branch account sees all. */
export function canSeeBranch(s: Staff, branchId: string) {
  return s.role === "owner" || !s.branchId || s.branchId === branchId;
}
