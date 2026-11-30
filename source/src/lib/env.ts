// Central place to read configuration. Secret keys are only ever read on the
// server (route handlers / server components) — never prefixed NEXT_PUBLIC_.
import "server-only";

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "", // publishable; safe in the browser, RLS protects data
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "", // SECRET — webhook only
  stripeSecret: process.env.STRIPE_SECRET_KEY || "", // SECRET
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "", // SECRET
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

export const supabaseConfigured = () => !!(env.supabaseUrl && env.supabaseAnonKey);
export const stripeConfigured = () => !!(env.stripeSecret && env.stripeWebhookSecret);
