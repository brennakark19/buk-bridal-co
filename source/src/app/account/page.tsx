import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { supabaseUser } from "@/lib/supabase/server";

export const metadata = { title: "Your account" };

export default function AccountPage() {
  return (
    <main id="main" className="max-w-3xl mx-auto px-6 py-12">
      <Logo />
      <Suspense fallback={<p className="mt-10">Loading…</p>}><Account /></Suspense>
    </main>
  );
}

async function Account() {
  const supabase = await supabaseUser();
  if (!supabase) return <p className="mt-10">Accounts aren't switched on yet.</p>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <p className="mt-10"><Link href="/login" className="underline">Sign in</Link> to see your BUK.</p>;
  // RLS returns only weddings this user belongs to.
  const { data: weddings, error } = await supabase.from("weddings").select("id, display_name, wedding_date, package_slug");
  return (
    <>
      <h1 className="display text-5xl mt-10">Your BUKs</h1>
      <p className="text-sm text-espresso-soft mt-2">Signed in as {user.email}</p>
      {error && <p role="alert" className="text-rose mt-4">We couldn't load your weddings. Please refresh.</p>}
      <ul className="mt-8 space-y-3">
        {(weddings || []).map((w) => (
          <li key={w.id} className="sheet p-5 flex justify-between"><span className="display text-2xl">{w.display_name}</span><span className="text-sm text-espresso-soft">{w.wedding_date || "date TBD"}</span></li>
        ))}
        {weddings?.length === 0 && <li className="text-sm">No BUK is linked to this account yet. Once checkout is live, your purchase creates one automatically.</li>}
      </ul>
      <p className="mt-10 text-xs text-espresso-soft">Cloud sync for the planner is in development; your planner currently saves in your browser (see feature status).</p>
    </>
  );
}
