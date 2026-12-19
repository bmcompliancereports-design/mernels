export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

export function fail(errors: string[], status = 400) {
  return json({ ok: false, errors }, status);
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export function serverError(e: unknown) {
  console.error(e);
  return fail(["Something went wrong on our side. Please try again."], 500);
}
