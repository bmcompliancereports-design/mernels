import { currentStaff, type Staff } from "./auth.js";
import { fail, serverError } from "./http.js";

/** Wraps a staff route: requires a session, JSON for writes (with SameSite=Strict, this blocks cross-site posts). */
export function staffRoute(handler: (req: Request, s: Staff) => Promise<Response>, opts: { ownerOnly?: boolean } = {}) {
  return async (req: Request) => {
    try {
      if (req.method !== "GET" && !(req.headers.get("content-type") || "").includes("application/json")) return fail(["Send JSON."], 415);
      const s = await currentStaff(req);
      if (!s) return fail(["Please sign in."], 401);
      if (opts.ownerOnly && s.role !== "owner") return fail(["Owner only."], 403);
      return await handler(req, s);
    } catch (e) {
      return serverError(e);
    }
  };
}
