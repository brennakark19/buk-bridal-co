import Link from "next/link";
import { BRAND, PACKAGES, pricingApproved } from "@/config/brand";
import { Logo } from "@/components/Logo";

const FEATURES = [
  ["Headquarters", "One calm page with your countdown, this week's tasks, payments due, RSVPs and the decisions waiting on you. Rearrange or hide anything."],
  ["True costs", "Budgets that include tax, gratuity, service and delivery fees — so a $16,800 catering quote shows what you'll actually pay."],
  ["Never miss a payment", "Every deposit and balance with its due date — what's paid, what's next, and what's overdue."],
  ["What if…?", "See what 25 more guests or a different band would do to your wedding budget. Nothing changes until you press apply."],
  ["Invitation strategy", "A/B/C lists, venue capacity and waves. BUK never invites anyone for you and never counts on people declining."],
  ["What am I forgetting?", "Plain-language reminders with the reason for each one — marriage license, rain plan, missing addresses."],
  ["Private by default", "We only ask about your wedding — never your income, savings or bank. Guest addresses stay private, and collaborators see only what their role allows."],
  ["No vendor spam", "We don't sell your details to vendors. Your inbox stays yours."],
  ["Your data, always", "Download everything anytime. You'll never have to keep paying just to get your own planning back."],
];

const FAQ = [
  ["Is BUK a planner or a website?", "A private planning website made just for you — your headquarters for budget, guests, vendors and decisions. A separate guest-facing site is planned for a later release."],
  ["Who can see my information?", "Only you and the people you invite, limited by role. A planner can help with vendors without seeing your guests' home addresses, and family can see the plan without seeing the budget."],
  ["Do you sell my information to vendors?", "No."],
  ["What does it cost?", "Pricing is being finalized and will be announced soon, including exactly how long your BUK is hosted and any renewal charge."],
  ["Can I take my data with me?", "Yes. You can export your planning data at any time, and we won't hold it hostage after the wedding."],
];

export default function Home() {
  return (
    <>
      <div className="stripes h-3" aria-hidden />
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Logo />
        <nav className="hidden md:flex gap-8 eyebrow" aria-label="Main">
          <a href="#features" className="hover:text-espresso">Features</a>
          <a href="#packages" className="hover:text-espresso">The BUKs</a>
          <a href="#compare" className="hover:text-espresso">Why BUK</a>
          <a href="#faq" className="hover:text-espresso">Questions</a>
          <Link href="/login" className="hover:text-espresso">Sign in</Link>
        </nav>
        <Link href="/demo" className="btn btn-ghost !py-2 !px-4">Open the demo</Link>
      </header>

      <main id="main">
        <section className="max-w-6xl mx-auto px-6 pt-10 pb-24 grid md:grid-cols-[1.1fr_.9fr] gap-14 items-center">
          <div className="rise">
            <p className="ribbon mb-8">{BRAND.tagline}</p>
            <h1 className="display text-5xl md:text-7xl leading-[1.02]">
              Every love story deserves its own <em className="italic">BUK</em><span className="dot">.</span>
            </h1>
            <p className="mt-6 text-lg max-w-lg text-espresso-soft leading-relaxed">
              A private wedding planning website, designed around the two of you. Budget with the real costs, guests, vendors, payments and every decision in one place. No ads, no vendor spam, nothing about you that isn&apos;t about the wedding.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/demo" className="btn btn-dark">Explore the demo</Link>
              <Link href="/start" className="btn btn-light">Start your BUK</Link>
            </div>
            <p className="mt-4 text-sm text-espresso-soft">The demo uses a fictional couple. Nothing you type leaves your browser.</p>
          </div>

          <div className="relative rise" style={{ animationDelay: ".15s" }} aria-hidden>
            <div className="board p-8 shadow-[0_30px_60px_-30px_rgba(75,46,42,.35)] rotate-[-1.5deg]">
              <div className="stripes-thin h-1.5 mb-6" />
              <div className="flex justify-between items-center pb-4 border-b hairline">
                <p className="eyebrow">Your BUK · fictional example</p>
              </div>
              <p className="script text-4xl mt-5">Eleanor &amp; James</p>
              <p className="text-xs text-espresso-soft mt-1">June 17 · 198 days to go</p>
              <ul className="mt-5 divide-y hairline text-sm">
                {[["Venue & photographer", "Contract signed", "Booked", "text-espresso"], ["Catering tasting", "Thursday, 5:30 pm", "This week", "text-blue-deep"], ["Photographer balance", "$3,700 incl. fees", "Due", "text-rose"], ["Buffet or plated?", "Decide by Friday", "To decide", "text-champagne"]].map(([t, sub, st, c]) => (
                  <li key={t} className="py-3 flex justify-between gap-4"><span><span className="block">{t}</span><span className="text-xs text-espresso-soft">{sub}</span></span><span className={`status text-xs whitespace-nowrap self-center ${c}`}><span className="text-espresso">{st}</span></span></li>
                ))}
              </ul>
            </div>
            <div className="seal w-20 h-20 text-3xl absolute -bottom-6 -right-2 md:-right-6">B</div>
          </div>
        </section>

        <section className="stripes scallop-bottom py-6" style={{ ["--scallop" as string]: "var(--color-blue)" }} aria-hidden />
        <section className="text-center py-20 px-6">
          <p className="script text-4xl md:text-5xl">{BRAND.secondary}</p>
        </section>

        <section id="features" className="max-w-6xl mx-auto px-6 pb-24">
          <p className="eyebrow text-center">What's inside</p>
          <h2 className="display text-4xl md:text-5xl text-center mt-3">Planning that does the arithmetic for you<span className="dot">.</span></h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line mt-14 border hairline">
            {FEATURES.map(([t, d], i) => (
              <div key={t} className="bg-paper p-8">
                <p className="display italic text-espresso-soft">{["i","ii","iii","iv","v","vi","vii","viii","ix"][i]}.</p>
                <h3 className="display text-2xl mt-2">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="compare" className="max-w-6xl mx-auto px-6 pb-24">
          <p className="eyebrow text-center">Why BUK</p>
          <h2 className="display text-4xl md:text-5xl text-center mt-3">Free apps are great. This is different<span className="dot">.</span></h2>
          <p className="text-center text-espresso-soft max-w-2xl mx-auto mt-4">The big free planning apps give everyone the same tools and the same look, and they earn money elsewhere: vendor advertising, registry fees, stationery. BUK is made for one couple at a time.</p>
          <div className="grid md:grid-cols-3 gap-4 mt-12">
            {[
              ["A spreadsheet", false, ["Private", "Free", "You build every formula", "Easy to break, hard to share safely", "Looks like a spreadsheet"]],
              ["Free all-in-one apps", false, ["Free core tools", "Website, RSVPs and registry built in", "Same templates as everyone else", "Supported by vendor marketing and fees", "Budgets usually show base prices"]],
              ["Your BUK", true, ["Designed around your wedding, names and colours", "Budgets with tax, gratuity and fees included", "Guest strategy that respects venue capacity", "Never sells your details to vendors", "Export everything, anytime"]],
            ].map(([title, ours, rows]) => (
              <div key={title as string} className={ours ? "sheet p-7 ring-1 ring-espresso" : "sheet p-7"}>
                <p className={`display text-2xl ${ours ? "italic" : ""}`}>{title as string}</p>
                <ul className="mt-5 space-y-2.5 text-sm">{(rows as string[]).map((r) => <li key={r} className="flex gap-2"><span aria-hidden className={ours ? "text-blue-deep" : "text-espresso-soft"}>{ours ? "✦" : "–"}</span>{r}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section id="packages" className="bg-champagne/40 border-y hairline py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <p className="eyebrow text-center">Choose your BUK</p>
            <h2 className="display text-4xl md:text-5xl text-center mt-3">Three ways to begin<span className="dot">.</span></h2>
            <div className="grid md:grid-cols-3 gap-6 mt-14">
              {PACKAGES.map((p) => (
                <article key={p.slug} className={`sheet p-8 flex flex-col ${p.featured ? "ring-1 ring-espresso" : ""}`}>
                  {p.featured && <span className="ribbon self-start mb-4">Most chosen</span>}
                  <h3 className="display text-3xl">{p.name}</h3>
                  <p className="text-sm text-espresso-soft mt-3 leading-relaxed">{p.blurb}</p>
                  <p className="display text-2xl mt-6">{pricingApproved(p) ? `$${p.price}` : "Pricing announced soon"}</p>
                  {pricingApproved(p) && <p className="text-xs text-espresso-soft mt-1">Hosted until {p.hostingMonthsAfterWedding} months after your wedding.{p.renewalNote ? ` ${p.renewalNote}` : ""}</p>}
                  <ul className="mt-6 space-y-2 text-sm flex-1">
                    {p.includes.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="text-blue-deep">✦</span>{x}</li>)}
                  </ul>
                  <Link href={`/start?package=${p.slug}`} className={`btn mt-8 ${p.featured ? "btn-dark" : "btn-light"}`}>Begin with {p.name.replace("The ", "")}</Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="max-w-3xl mx-auto px-6 py-24">
          <h2 className="display text-4xl text-center">Questions, answered<span className="dot">.</span></h2>
          <div className="mt-10 divide-y hairline border-y hairline">
            {FAQ.map(([q, a]) => (
              <details key={q} className="py-5 group">
                <summary className="display text-xl cursor-pointer list-none flex justify-between">{q}<span className="group-open:rotate-45 transition">+</span></summary>
                <p className="mt-3 text-espresso-soft leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-espresso text-ivory text-center py-20 px-6">
          <p className="script text-5xl text-champagne">Your something blue</p>
          <p className="mt-4 max-w-md mx-auto opacity-80">Questions, or want to talk through The Bespoke BUK?</p>
          <a className="btn mt-8 !border-champagne text-champagne hover:bg-champagne hover:text-espresso" href={`mailto:${BRAND.email}`}>Email us</a>
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-4 justify-between text-xs text-espresso-soft">
        <Logo small />
        <p>{BRAND.est} · Pronounced “{BRAND.pronounced}” · A sister studio of <a href={BRAND.parent.url} className="underline">{BRAND.parent.name}</a></p>
        <p><Link href="/privacy" className="underline">Privacy</Link></p>
      </footer>
      <div className="stripes h-3" aria-hidden />
    </>
  );
}
