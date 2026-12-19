import { json } from "../http.js";
import { staffRoute } from "../staffHttp.js";

export const GET = staffRoute(async (_req, s) => json({ ok: true, data: s }));
