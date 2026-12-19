import postgres from "postgres";

let client: ReturnType<typeof postgres> | null = null;

/** One shared connection pool per function instance. */
export function sql() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    client = postgres(url, {
      // keep DATE columns as "YYYY-MM-DD" strings, no time zone shifts
      types: { date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x } },
      onnotice: () => {},
      max: 3, idle_timeout: 20, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require" });
  }
  return client;
}
