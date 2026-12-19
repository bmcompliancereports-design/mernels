// All staff endpoints in one function (Vercel Hobby allows 12 per deployment).
// /api/staff/<action>, where <action> is one of the modules in server/staffRoutes/.
import { fail } from "../../server/http.js";
import * as claim from "../../server/staffRoutes/claim.js";
import * as login from "../../server/staffRoutes/login.js";
import * as logout from "../../server/staffRoutes/logout.js";
import * as me from "../../server/staffRoutes/me.js";
import * as orders from "../../server/staffRoutes/orders.js";
import * as status from "../../server/staffRoutes/status.js";
import * as summary from "../../server/staffRoutes/summary.js";

type Handler = (req: Request) => Promise<Response> | Response;
const routes: Record<string, Record<string, Handler | undefined>> = { claim, login, logout, me, orders, status, summary };

function dispatch(method: "GET" | "POST") {
  return (req: Request) => {
    const action = new URL(req.url).pathname.replace(/\/$/, "").split("/").pop() ?? "";
    const route = Object.hasOwn(routes, action) ? routes[action] : undefined;
    if (!route) return fail(["Not found."], 404);
    const handler = route[method];
    return handler ? handler(req) : fail(["Method not allowed."], 405);
  };
}

export const GET = dispatch("GET");
export const POST = dispatch("POST");
