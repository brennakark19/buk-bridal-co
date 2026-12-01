import Link from "next/link";
import { BRAND, PACKAGES, pricingApproved } from "@/config/brand";
import { SiteHeader, SiteFooter, SectionTitle } from "@/components/SiteChrome";
import { Bow, Flourish } from "@/components/Ornaments";
import { EnvelopeIntro } from "@/components/EnvelopeIntro";

const WHY = [
  ["Made for the two of you", "Your names, your colours, your monogram. Nothing about your BUK looks like anyone else's."],
  ["Private, always", "Your budget and guest addresses stay private. We never sell your details to vendors or market to your guests."],
  ["The real numbers", "Budgets include tax, gratuity and fees, so a quote shows what you'll truly pay — and every payment has a due date."],
  ["Everything in one place", "Planner, guest website, RSVPs and registry, all connected. A reply on your website lands in your guest list."],
];

const OFFER = [
  ["The planner", "Your private planning headquarters — vision board, weekend, budget, timeline, guests and vendors.", "/the-planner"],
  ["The wedding website", "A beautiful site for your guests with the schedule, travel, RSVP, registry and FAQ.", "/the-website"],
  ["Registry & honeymoon fund", "Every registry and your honeymoon fund on your website — plus gift and thank-you tracking.", "#registry"],
];

const STEPS = [
  ["Choose your BUK", "Pick the package that fits, and a design collection you love."],
  ["Tell us everything", "A short form for your details and your vision for your wedding website."],
  ["We dress it for you", "Your planner and website arrive styled, with a timeline built around your date."],
  ["Open your envelope", "Sign in from any device, invite your partner, and share your website with guests."],
];

const FAQ = [
  ["What is a BUK?", "A private wedding planner and a guest wedding website, designed just for you and connected to each other."],
  ["Who can see our plans?", "Only you and the people you invite, and only what you choose. Your guests see your wedding website — never your budget, guest list or notes."],
  ["Do you share our information with vendors?", "Never."],
  ["How much does it cost?", "Pricing will be announced soon, along with exactly how long your BUK stays online."],
  ["Can we keep everything afterwards?", "Yes. Download your planning at any time — it's yours."],
];


export default function Home() {
  return (
    <>
      <EnvelopeIntro
        storageKey="buk-home-envelope"
        label="Open the envelope"
        from="You have mail from"
        names="BUK Bridal Co."
        letterTop="For the bride-to-be"
        letterMain={BRAND.tagline}
      />

      <SiteHeader />

      <main id="main">
        {/* About */}
        <section className="relative max-w-6xl mx-auto px-6 pt-12 pb-24 text-center">
          <p className="script text-4xl md:text-5xl text-blue-ink">{BRAND.tagline}</p>
          <h1 className="display mt-5 text-5xl md:text-7xl leading-[1.05] max-w-4xl mx-auto">
            Every love story deserves<br className="hidden md:block" /> its own <em className="italic">BUK</em>
          </h1>
          <Flourish className="w-56 mx-auto mt-8" />
          <p className="mt-7 text-lg max-w-2xl mx-auto text-espresso-soft leading-relaxed">
            BUK Bridal Co. designs a private wedding planner and a beautiful wedding website for each couple — dressed in your colours, connected to each other, and made to feel like fine stationery.
          </p>
          <div className="mt-10 flex flex-wrap gap-3 justify-center">
            <a href="#offer" className="btn btn-dark">See what we offer</a>
            <a href="#pricing" className="btn btn-ghost">The BUKs &amp; pricing</a>
          </div>
        </section>

        {/* Why us */}
        <section className="bg-blue-soft/80 scallop-top scallop-bottom py-24 px-6" style={{ ["--scallop" as string]: "#e4f7f5" }}>
          <div className="max-w-6xl mx-auto">
            <SectionTitle kicker="why" title="Why BUK Bridal Co.">
              The big free planning apps give everyone the same look, and they earn their keep elsewhere — vendor advertising, registry fees, stationery. We make one BUK at a time, for one couple at a time.
            </SectionTitle>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
              {WHY.map(([t, d]) => (
                <div key={t} className="sheet p-7 text-center">
                  <p className="text-blue-ink text-xl" aria-hidden>♡</p>
                  <h3 className="display text-2xl mt-2">{t}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* What we offer */}
        <section id="offer" className="max-w-6xl mx-auto px-6 py-28">
          <SectionTitle kicker="what we" title="Offer" />
          <div className="grid md:grid-cols-3 gap-8 mt-16">
            {OFFER.map(([t, d, href], i) => (
              <Link key={t} href={href} className="relative arch bg-paper border hairline px-8 pt-16 pb-10 text-center shadow-[0_30px_60px_-40px_rgba(75,46,42,.35)] hover:-translate-y-1 transition">
                {i === 1 && <Bow className="absolute -top-7 left-1/2 -translate-x-1/2 w-28" />}
                <p className="script text-3xl text-blue-ink">{["one", "two", "three"][i]}</p>
                <h3 className="display text-3xl mt-1">{t}</h3>
                <p className="text-sm text-espresso-soft mt-3 leading-relaxed">{d}</p>
                <p className="eyebrow mt-6">{href.startsWith("#") ? "See more ↓" : "See more →"}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Registry */}
        <section id="registry" className="bg-blue-soft/80 scallop-top scallop-bottom py-28 px-6" style={{ ["--scallop" as string]: "#e4f7f5" }}>
          <div className="max-w-5xl mx-auto">
            <SectionTitle kicker="your" title="Registry & honeymoon fund">
              One graceful page on your wedding website for every registry you choose and your honeymoon fund — and in your planner, a quiet list of who sent what, so thank-you notes never slip.
            </SectionTitle>
            <div className="grid sm:grid-cols-3 gap-6 mt-14">
              {[["Your registries", "Link the stores you love — all in one place for guests."], ["Honeymoon fund", "Point guests to the fund you choose, with your own message."], ["Thank-you tracking", "Mark gifts received and notes sent from your guest list."]].map(([t, d]) => (
                <div key={t} className="sheet p-7 text-center"><h3 className="display text-2xl">{t}</h3><p className="mt-3 text-sm text-espresso-soft leading-relaxed">{d}</p></div>
              ))}
            </div>
            <p className="text-center text-xs text-espresso-soft mt-6">BUK links to the registries you already use — we never take a cut of your gifts.</p>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="bg-blush/70 scallop-top scallop-bottom py-28 px-6" style={{ ["--scallop" as string]: "#f6ece6" }}>
          <div className="max-w-6xl mx-auto">
            <SectionTitle kicker="choose your" title="The BUKs" />
            <div className="grid md:grid-cols-3 gap-8 mt-16 items-start">
              {PACKAGES.map((p) => (
                <article key={p.slug} className={`relative arch bg-paper border hairline px-8 pt-16 pb-10 text-center shadow-[0_30px_60px_-40px_rgba(75,46,42,.35)] ${p.featured ? "md:-mt-6 ring-1 ring-blue-deep" : ""}`}>
                  {p.featured && <Bow className="absolute -top-7 left-1/2 -translate-x-1/2 w-28" />}
                  {p.featured && <p className="ribbon mb-4">Most loved</p>}
                  <h3 className="display text-3xl">{p.name}</h3>
                  <p className="text-sm text-espresso-soft mt-3 leading-relaxed">{p.blurb}</p>
                  <p className="display italic text-2xl mt-6 text-blue-ink">{pricingApproved(p) ? `$${p.price}` : "Pricing announced soon"}</p>
                  {pricingApproved(p) && <p className="text-xs text-espresso-soft mt-1">Hosted until {p.hostingMonthsAfterWedding} months after your wedding.{p.renewalNote ? ` ${p.renewalNote}` : ""}</p>}
                  <div className="pearls my-6" />
                  <ul className="space-y-2.5 text-sm text-left">
                    {p.includes.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="text-blue-ink">♡</span>{x}</li>)}
                  </ul>
                  <Link href={`/start?package=${p.slug}`} className={`btn mt-9 w-full ${p.featured ? "btn-dark" : "btn-ghost"}`}>Begin with {p.name.replace("The ", "")}</Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-6xl mx-auto px-6 py-28">
          <SectionTitle kicker="from yes to" title="Your BUK in four steps" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
            {STEPS.map(([t, d], i) => (
              <div key={t} className="text-center px-2">
                <p className="script text-4xl text-blue-ink">{["one", "two", "three", "four"][i]}</p>
                <h3 className="display text-2xl mt-1">{t}</h3>
                <p className="mt-3 text-sm text-espresso-soft leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12"><Link href="/start" className="btn btn-dark">Begin your BUK</Link></div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-3xl mx-auto px-6 pb-28">
          <SectionTitle kicker="a few" title="Questions" />
          <div className="mt-12 space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="sheet px-6 py-5 group">
                <summary className="display text-xl cursor-pointer list-none flex justify-between items-center gap-4">{q}<span className="text-blue-ink text-2xl group-open:rotate-45 transition">+</span></summary>
                <p className="mt-3 text-espresso-soft leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="text-center pb-28 px-6">
          <div className="seal w-20 h-20 text-4xl mx-auto">B</div>
          <p className="script text-5xl md:text-6xl mt-8">{BRAND.tagline}</p>
          <p className="mt-4 text-espresso-soft max-w-md mx-auto">Questions, or dreaming of The Bespoke BUK? We would love to hear about your day.</p>
          <p className="mt-6"><a className="btn btn-dark" href={`mailto:${BRAND.email}`}>Write to us</a></p>
          <p className="mt-3 text-sm text-espresso-soft">{BRAND.email}</p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
