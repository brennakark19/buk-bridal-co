import Link from "next/link";
import { BRAND, PACKAGES, pricingApproved } from "@/config/brand";
import { Logo } from "@/components/Logo";
import { Bow, Sprig, Flourish } from "@/components/Ornaments";

const FEATURES = [
  ["Your headquarters", "One calm page with your countdown, this week's tasks, payments due, RSVPs and the decisions waiting on you. Arrange it however you like."],
  ["Every true cost", "Budgets that include tax, gratuity, service and delivery fees — so a catering quote shows what you'll really pay."],
  ["Never miss a payment", "Each deposit and balance with its due date: what's paid, what's next, and what needs you."],
  ["What if…?", "See what twenty more guests or a different band would mean for your budget. Nothing changes until you say so."],
  ["Your guest list, gracefully", "A, B and C lists, households, meals and RSVPs — with gentle guidance that never over-invites past your venue."],
  ["What am I forgetting?", "Soft reminders, each with its reason — the marriage license, a rain plan, a missing address."],
  ["Private by design", "We only ask about your wedding — never your income or savings. Guest addresses stay private."],
  ["No vendor spam", "We never sell your details. Your inbox stays yours."],
  ["Yours to keep", "Download everything, anytime. Your memories are never held hostage."],
];

const FAQ = [
  ["What is a BUK?", "A private wedding planning website made just for the two of you — your budget, guests, vendors and every decision, in one beautiful place."],
  ["Who can see our plans?", "Only you and the people you invite, and only what you choose. Your planner can help with vendors without seeing guest addresses; family can see the plan without seeing the budget."],
  ["Do you share our information with vendors?", "Never."],
  ["What does it cost?", "Pricing will be announced soon, along with exactly how long your BUK stays online."],
  ["Can we keep everything afterwards?", "Yes. Download your planning at any time — it's yours."],
];

export default function Home() {
  return (
    <>
      <div className="stripes h-2" aria-hidden />

      <header className="max-w-6xl mx-auto px-6 pt-8 pb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <nav className="hidden md:flex gap-7 eyebrow" aria-label="Main">
          <a href="#features" className="hover:text-espresso">The Details</a>
          <a href="#packages" className="hover:text-espresso">The BUKs</a>
          <a href="#faq" className="hover:text-espresso">Questions</a>
        </nav>
        <div className="md:hidden" />
        <Logo />
        <div className="flex justify-end gap-6 items-center">
          <Link href="/login" className="hidden md:inline eyebrow hover:text-espresso">Sign in</Link>
          <Link href="/demo" className="btn btn-ghost !py-2 !px-4 hidden sm:inline-flex">View the demo</Link>
        </div>
      </header>

      <main id="main">
        <section className="relative max-w-6xl mx-auto px-6 pt-12 pb-28 text-center">
          <Sprig className="hidden lg:block absolute left-4 top-24 w-24 opacity-90 rise" />
          <Sprig flip className="hidden lg:block absolute right-4 top-40 w-20 opacity-90 rise" />

          <p className="script text-4xl md:text-5xl text-blue-ink rise">{BRAND.tagline}</p>
          <h1 className="display mt-5 text-5xl md:text-7xl leading-[1.05] max-w-4xl mx-auto rise" style={{ animationDelay: ".1s" }}>
            Every love story deserves<br className="hidden md:block" /> its own <em className="italic">BUK</em>
          </h1>
          <Flourish className="w-56 mx-auto mt-8 rise" />
          <p className="mt-7 text-lg max-w-xl mx-auto text-espresso-soft leading-relaxed rise" style={{ animationDelay: ".2s" }}>
            A private wedding planning website, made beautifully for the two of you — your budget, your guests, your vendors and every lovely little decision, all in one place.
          </p>
          <div className="mt-10 flex flex-wrap gap-3 justify-center rise" style={{ animationDelay: ".3s" }}>
            <Link href="/demo" className="btn btn-dark">Explore the demo</Link>
            <Link href="/start" className="btn btn-ghost">Begin your BUK</Link>
          </div>
          <p className="mt-4 text-xs text-espresso-soft">The demo is a fictional couple. Nothing you type leaves your browser.</p>

          <div className="relative mt-20 max-w-md mx-auto rise" style={{ animationDelay: ".35s" }} aria-hidden>
            <Bow className="absolute -top-9 left-1/2 -translate-x-1/2 w-36 z-10 drop-shadow-sm" />
            <div className="arch bg-paper border hairline p-3 shadow-[0_40px_80px_-40px_rgba(75,46,42,.35)] float">
              <div className="arch border border-champagne/70 px-8 pt-16 pb-10 bg-[linear-gradient(180deg,#eef9f8,#fffdfa_45%)]">
                <p className="eyebrow">Together with their families</p>
                <p className="script text-6xl mt-4">Eleanor</p>
                <p className="display italic text-2xl text-espresso-soft">&amp;</p>
                <p className="script text-6xl">James</p>
                <div className="pearls mt-6" />
                <p className="eyebrow mt-5">Saturday, the seventeenth of June</p>
                <div className="mt-7 grid grid-cols-3 gap-3 text-center">
                  {[["198", "days to go"], ["64%", "planned"], ["12", "RSVPs in"]].map(([n, l]) => (
                    <div key={l} className="rounded-2xl bg-blue-soft/70 py-3"><p className="display text-3xl">{n}</p><p className="eyebrow !text-[.55rem] !tracking-[.2em] mt-1">{l}</p></div>
                  ))}
                </div>
                <ul className="mt-6 space-y-2 text-sm text-left">
                  {[["Catering tasting", "Thursday · 5:30"], ["Photographer balance", "due Friday"], ["Buffet or plated?", "decide soon"]].map(([a, b]) => (
                    <li key={a} className="flex justify-between gap-3 border-b hairline pb-2 last:border-0"><span>{a}</span><span className="text-espresso-soft italic display text-base">{b}</span></li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="seal w-16 h-16 text-3xl absolute -bottom-6 left-1/2 -translate-x-1/2">B</div>
          </div>
        </section>

        <section className="bg-blue-soft/80 scallop-top scallop-bottom py-16 text-center" style={{ ["--scallop" as string]: "#e4f7f5" }}>
          <p className="script text-4xl md:text-6xl text-espresso">{BRAND.secondary}</p>
          <p className="eyebrow mt-4">Pronounced “{BRAND.pronounced}”</p>
        </section>

        <section id="features" className="max-w-6xl mx-auto px-6 py-28">
          <div className="text-center">
            <p className="script text-3xl text-blue-ink">the details</p>
            <h2 className="display text-4xl md:text-5xl mt-2">Everything, beautifully handled</h2>
            <div className="pearls mt-6" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-14">
            {FEATURES.map(([t, d], i) => (
              <div key={t} className="sheet p-8 text-center">
                <p className="script text-3xl text-blue-ink">{["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][i]}</p>
                <h3 className="display text-2xl mt-1">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 pb-28 text-center">
          <Flourish className="w-56 mx-auto" />
          <h2 className="display text-4xl md:text-5xl mt-8">Made for one couple at a time</h2>
          <p className="mt-6 text-espresso-soft leading-relaxed max-w-2xl mx-auto">
            The big free planning apps give everyone the same look, and they earn their keep elsewhere — vendor advertising, registry fees, stationery. Your BUK is designed around your names, your colours and your day, and it never sells your details to anyone.
          </p>
        </section>

        <section id="packages" className="bg-blush/70 scallop-top scallop-bottom py-28 px-6" style={{ ["--scallop" as string]: "#f6ece6" }}>
          <div className="max-w-6xl mx-auto">
            <div className="text-center">
              <p className="script text-3xl text-blue-ink">choose your</p>
              <h2 className="display text-4xl md:text-5xl mt-1">The BUKs</h2>
              <div className="pearls mt-6" />
            </div>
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

        <section id="faq" className="max-w-3xl mx-auto px-6 py-28">
          <div className="text-center">
            <p className="script text-3xl text-blue-ink">a few</p>
            <h2 className="display text-4xl md:text-5xl mt-1">Questions</h2>
            <div className="pearls mt-6" />
          </div>
          <div className="mt-12 space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="sheet px-6 py-5 group">
                <summary className="display text-xl cursor-pointer list-none flex justify-between items-center gap-4">{q}<span className="text-blue-ink text-2xl group-open:rotate-45 transition">+</span></summary>
                <p className="mt-3 text-espresso-soft leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="relative text-center pb-28 px-6">
          <div className="seal w-20 h-20 text-4xl mx-auto">B</div>
          <p className="script text-5xl md:text-6xl mt-8">{BRAND.tagline}</p>
          <p className="mt-4 text-espresso-soft max-w-md mx-auto">Questions, or dreaming of The Bespoke BUK? We would love to hear from you.</p>
          <p className="mt-6"><a className="btn btn-dark" href={`mailto:${BRAND.email}`}>Write to us</a></p>
          <p className="mt-3 text-sm text-espresso-soft">{BRAND.email}</p>
        </section>
      </main>

      <footer className="border-t hairline">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-6 justify-between items-center text-xs text-espresso-soft">
          <Logo small />
          <p>{BRAND.est} · Made with love in Michigan</p>
          <p className="flex gap-4"><Link href="/privacy" className="underline">Privacy</Link><Link href="/demo" className="underline">Demo</Link></p>
        </div>
        <div className="stripes h-2" aria-hidden />
      </footer>
    </>
  );
}
