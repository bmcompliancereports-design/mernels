// Local stand-in for Vercel Functions: maps /api/* to the files in api/. Run: npm run dev:api
import { createServer } from "node:http";
import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const port = Number(process.env.API_PORT || 3001);

function resolveRoute(pathname: string) {
  const parts = pathname.replace(/^\/api\//, "").replace(/\/$/, "").split("/");
  const direct = resolve(root, "api", ...parts) + ".ts";
  if (existsSync(direct)) return direct;
  const dir = resolve(root, "api", ...parts.slice(0, -1));
  const dynamic = existsSync(dir) ? readdirSync(dir).find((f) => /^\[\w+\]\.ts$/.test(f)) : undefined;
  return dynamic ? resolve(dir, dynamic) : null;
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const file = url.pathname.startsWith("/api/") ? resolveRoute(url.pathname) : null;
  if (!file) {
    res.writeHead(404).end("not found");
    return;
  }
  const mod = await import(pathToFileURL(file).href);
  const handler = mod[req.method ?? "GET"];
  if (!handler) {
    res.writeHead(405).end("method not allowed");
    return;
  }
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const request = new Request(url, { method: req.method, headers: req.headers as Record<string, string>, body: req.method === "GET" ? undefined : body });
  const response: Response = await handler(request);
  res.writeHead(response.status, Object.fromEntries((response.headers as unknown as Map<string, string>).entries()));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, () => console.log(`API on http://localhost:${port}`));
