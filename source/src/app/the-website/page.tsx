import Link from "next/link";
import { BASE } from "@/config/site";
import { SiteHeader, SiteFooter, SectionTitle } from "@/components/SiteChrome";
import { ScaledFrame } from "@/components/ScaledFrame";
import { COLLECTIONS } from "@/config/collections";
import { EnvelopeArt } from "@/components/WaxSeal";

export const metadata = { title: "The wedding website" };

const WEBSITE_POINTS = [
  "Opens like an invitation, with your wax seal",
  "Schedule for the whole weekend, travel and hotel blocks",
  "Online RSVP with meal choices and dietary needs",
  "Your registry, FAQ and dress code",
  "Never shows guest addresses, your budget or private notes",
];

export default function TheWebsite() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-[1fr_auto] gap-14 items-center">
            <div className="order-2 lg:order-1">
              <p className="script text-3xl text-blue-ink">for your guests</p>
              <h2 className="display text-4xl md:text-5xl mt-1">Your wedding website</h2>
              <p className="mt-5 text-espresso-soft leading-relaxed max-w-xl">We build a wedding website for you to send to your guests, with everything they need for the day — in the same design as your planner.</p>
              <ul className="mt-6 space-y-2.5 text-sm">{WEBSITE_POINTS.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="text-blue-ink">♡</span>{x}</li>)}</ul>
              <div className="mt-8"><Link href="/wedding-website" className="btn btn-dark">See an example website</Link></div>
            </div>
            <div className="order-1 lg:order-2 mx-auto w-[260px] sm:w-[290px]">
              <div className="rounded-[42px] bg-[#3b2a27] p-2.5 shadow-[0_40px_80px_-40px_rgba(75,46,42,.6)]">
                <ScaledFrame src={`${BASE}/wedding-website/?embed=1&c=old-money`} title="Wedding website preview" width={390} height={800} className="rounded-[34px] bg-ivory" />
              </div>
            </div>
          </div>
        </section>


        <section className="bg-blue-soft/80 scallop-top scallop-bottom py-24 px-6" style={{ ["--scallop" as string]: "#e4f7f5" }}>
          <div className="max-w-4xl mx-auto">
            <SectionTitle kicker="how it" title="Comes together">
              After you choose your BUK, a short form in your planner asks for your story, your details and your vision. Your schedule, registries, honeymoon fund and colours come straight from your planner — then we build your website and send you the link to share.
            </SectionTitle>
          </div>
        </section>
        <section id="collections" className="max-w-6xl mx-auto px-6 py-28">
          <SectionTitle kicker="choose the" title="Design collections">
            Each collection changes the lettering, colours, envelope and details of your wedding website. Tap one to see the example website in that style.
          </SectionTitle>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-14">
            {COLLECTIONS.map((c) => (
              <Link key={c.slug} href={`/wedding-website?c=${c.slug}`} className="sheet p-4 hover:-translate-y-1 transition">
                <div className="rounded-xl p-6" style={{ background: c.colors.envelope }}>
                  <EnvelopeArt paper={c.colors.paper} flap={c.colors.line} seal={c.colors.seal} ink={c.colors.envelopeInk} text="&" className="w-4/5 mx-auto" />
                </div>
                <h3 className="display text-xl mt-4">{c.name}</h3>
                <p className="text-xs text-espresso-soft mt-1">{c.tagline}</p>
                <div className="flex gap-1.5 mt-3">{[c.colors.accent, c.colors.accent2, c.colors.seal, c.colors.line].map((x, i) => <span key={i} className="w-3.5 h-3.5 rounded-full border hairline" style={{ background: x }} />)}</div>
              </Link>
            ))}
          </div>
        </section>

      </main>
      <SiteFooter />
    </>
  );
}
