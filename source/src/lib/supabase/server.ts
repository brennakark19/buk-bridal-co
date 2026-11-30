import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { env, supabaseConfigured } from "../env";

/** Per-request client acting AS the signed-in user (RLS applies). */
export async function supabaseUser() {
  if (!supabaseConfigured()) return null;
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}

/**
 * Service-role client that BYPASSES RLS. Only for trusted server jobs such as
 * the Stripe webhook. Never import this into client code or use it with
 * user-supplied wedding ids without checking ownership first.
 */
export function supabaseService() {
  if (!env.supabaseUrl || !env.supabaseServiceKey) return null;
  return createClient(env.supabaseUrl, env.supabaseServiceKey, { auth: { persistSession: false } });
}
