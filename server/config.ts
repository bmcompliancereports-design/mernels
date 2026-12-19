/** Runtime settings, all from environment variables. */
export const config = {
  siteUrl: () => (process.env.SITE_URL || "http://localhost:5173").replace(/\/$/, ""),
  paymongoSecret: () => process.env.PAYMONGO_SECRET_KEY || "",
  paymongoWebhookSecret: () => process.env.PAYMONGO_WEBHOOK_SECRET || "",
  /** Mock payments let the demo run before PayMongo keys exist. Never on with a live key. */
  mockPayments: () => process.env.ALLOW_MOCK_PAYMENTS === "1" && !process.env.PAYMONGO_SECRET_KEY?.startsWith("sk_live_"),
  resendKey: () => process.env.RESEND_API_KEY || "",
  ownerEmail: () => process.env.OWNER_EMAIL || "",
  emailFrom: () => process.env.EMAIL_FROM || "Mer-Nel's orders <onboarding@resend.dev>",
  /** Minutes an unpaid order holds its pickup slot. */
  holdMinutes: 30,
};

export function paymentMode(): "paymongo-test" | "paymongo-live" | "mock" | "off" {
  const k = config.paymongoSecret();
  if (k.startsWith("sk_live_")) return "paymongo-live";
  if (k.startsWith("sk_test_")) return "paymongo-test";
  if (config.mockPayments()) return "mock";
  return "off";
}
