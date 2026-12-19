import { json } from "../../server/http.js";
import { staffRoute } from "../../server/staffHttp.js";

export const GET = staffRoute(async (_req, s) => json({ ok: true, data: s }));
