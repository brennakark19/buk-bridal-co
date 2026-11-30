import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { supabaseUser } from "@/lib/supabase/server";

export const metadata = { title: "Admin" };

// Admin sees account + billing metadata only. Private planning data stays
// hidden by RLS unless the couple grants time-limited support access.
export default function AdminPage() {
  return (
    <main id="main" className="max-w-6xl mx-auto px-6 py-10">
      <Logo />
      <Suspense fallback={<p className="mt-10">Loading…</p>}><Admin /></Suspense>
    </main>
  );
}

async function Admin() {
  const supabase = await supabaseUser();
  if (!supabase) return <p className="mt-10">The admin dashboard needs the database connected (see README).</p>;
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = user ? await supabase.from("profiles").select("is_admin").eq("id", user.id).single() : { data: null };
  if (!me?.is_admin) return <p className="mt-10" role="alert">You don't have access to this page.</p>;

  const [weddings, orders, packages, audit] = await Promise.all([
    supabase.from("weddings").select("id, display_name, wedding_date, package_slug, status, created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("orders").select("id, package_slug, amount_cents, status, created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("packages").select("slug, name, price_cents, price_approved, hosting_months").order("sort"),
    supabase.from("admin_audit_log").select("action, target, created_at").order("created_at", { ascending: false }).limit(20),
  ]);
  const paid = (orders.data || []).filter((o) => o.status === "paid");

  return (
    <>
      <h1 className="display text-5xl mt-8">Admin</h1>
      <section className="grid grid-cols-3 gap-5 sheet p-6 mt-6">
        <div><p className="display text-4xl">{weddings.data?.length ?? 0}</p><p className="eyebrow">weddings</p></div>
        <div><p className="display text-4xl">{paid.length}</p><p className="eyebrow">paid orders</p></div>
        <div><p className="display text-4xl">${(paid.reduce((s, o) => s + (o.amount_cents || 0), 0) / 100).toLocaleString()}</p><p className="eyebrow">revenue</p></div>
      </section>
      <section className="sheet p-6 mt-6">
        <h2 className="display text-2xl mb-3">Packages</h2>
        <table className="w-full text-sm"><tbody>{(packages.data || []).map((p) => (
          <tr key={p.slug} className="border-t hairline"><td className="p-2">{p.name}</td><td className="p-2">{p.price_cents == null ? "No price" : `$${p.price_cents / 100}`}</td><td className="p-2">{p.price_approved ? "Approved" : "Awaiting owner approval"}</td><td className="p-2">{p.hosting_months ? `${p.hosting_months} mo hosting` : "Hosting period not set"}</td></tr>
        ))}</tbody></table>
      </section>
      <section className="sheet p-6 mt-6">
        <h2 className="display text-2xl mb-3">Weddings</h2>
        <table className="w-full text-sm"><tbody>{(weddings.data || []).map((w) => (
          <tr key={w.id} className="border-t hairline"><td className="p-2">{w.display_name}</td><td className="p-2">{w.wedding_date || "—"}</td><td className="p-2">{w.package_slug || "—"}</td><td className="p-2">{w.status}</td></tr>
        ))}</tbody></table>
      </section>
      <section className="sheet p-6 mt-6">
        <h2 className="display text-2xl mb-3">Recent sensitive actions</h2>
        <ul className="text-sm">{(audit.data || []).map((a, i) => <li key={i} className="border-t hairline py-1">{a.created_at} · {a.action} · {a.target}</li>)}</ul>
      </section>
    </>
  );
}
