import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { env, stripeConfigured } from "@/lib/env";
import { supabaseService } from "@/lib/supabase/server";

// Stripe calls this after payment. The signature check proves the request is
// really from Stripe; only then do we record the order and create the wedding.
export async function POST(req: NextRequest) {
  if (!stripeConfigured()) return NextResponse.json({ error: "Payments not configured" }, { status: 503 });
  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const stripe = new Stripe(env.stripeSecret);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), sig, env.stripeWebhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const db = supabaseService();
    if (!db) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    const userId = s.metadata?.user_id;
    const pkg = s.metadata?.package;
    if (!userId || !pkg) return NextResponse.json({ received: true });

    // Idempotent: Stripe may deliver the same event more than once.
    const { data: existing } = await db.from("orders").select("id").eq("stripe_session_id", s.id).maybeSingle();
    if (existing) return NextResponse.json({ received: true });

    const { data: wedding, error: wErr } = await db.from("weddings").insert({ display_name: "Our wedding", package_slug: pkg, created_by: userId }).select("id").single();
    if (wErr || !wedding) return NextResponse.json({ error: "Could not create wedding" }, { status: 500 });
    await db.from("wedding_members").insert({ wedding_id: wedding.id, user_id: userId, role: "owner" });
    await db.from("orders").insert({ user_id: userId, wedding_id: wedding.id, package_slug: pkg, stripe_session_id: s.id, amount_cents: s.amount_total, status: "paid" });
  }
  return NextResponse.json({ received: true });
}
