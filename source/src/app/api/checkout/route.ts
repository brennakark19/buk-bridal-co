import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { PACKAGES, pricingApproved } from "@/config/brand";
import { env, stripeConfigured } from "@/lib/env";
import { supabaseUser } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";

const Body = z.object({ package: z.enum(["essential", "signature", "bespoke"]) });

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!rateLimit(`checkout:${ip}`, 10, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unknown package" }, { status: 400 });
  const pkg = PACKAGES.find((p) => p.slug === parsed.data.package)!;

  // Refuse to charge for anything the owner hasn't priced and approved.
  if (!pricingApproved(pkg)) return NextResponse.json({ error: "Pricing for this package hasn't been approved yet." }, { status: 409 });
  if (!stripeConfigured()) return NextResponse.json({ error: "Payments aren't switched on yet." }, { status: 503 });

  const supabase = await supabaseUser();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  const stripe = new Stripe(env.stripeSecret);
  // Price comes from server config, never from the request body.
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: user.email,
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: pkg.price! * 100, product_data: { name: pkg.name } } }],
    metadata: { user_id: user.id, package: pkg.slug },
    success_url: `${env.siteUrl}/account?paid=1`,
    cancel_url: `${env.siteUrl}/#packages`,
  });
  return NextResponse.json({ url: session.url });
}
