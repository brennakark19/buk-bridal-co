import Link from "next/link";
import { BASE } from "@/config/site";
import { SiteHeader, SiteFooter, SectionTitle } from "@/components/SiteChrome";
import { ScaledFrame } from "@/components/ScaledFrame";

export const metadata = { title: "The planner" };

const PLANNER_POINTS = [
  "Your photo, your names and a live countdown to the day",
  "A vision board with your colours and inspiration photos",
  "Your whole wedding weekend, day by day",
  "A budget broken down, with tax, gratuity and fees included",
  "A timeline you check off as you go",
  "Guest list, wedding party and every vendor's contact details",
  "Registry, honeymoon fund and thank-you tracking",
];

const TABS = [
  ["Overview", "Your photo, your names and a live countdown, with this week's tasks and payments due underneath."],
  ["Vision", "A vision board: name your colours and upload every inspiration photo you love."],
  ["Weekend", "The rehearsal, the ceremony, the reception and the farewell brunch, day by day."],
  ["Budget", "The big total, how far under budget you are, and where the money goes — fees and gratuity included."],
  ["Timeline", "Every step by month. Tap to move it from To do, to Waiting, to Done."],
  ["Guests & wedding party", "Households, A, B and C lists, meals and RSVPs — and everyone standing beside you."],
  ["Vendors", "Every vendor with their status, contact name, email, phone, quote and notes."],
  ["Registry & honeymoon fund", "Your registry links and honeymoon fund, with gifts received and thank-you notes sent."],
];

export default function ThePlanner() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="py-20 px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[.85fr_1.15fr] gap-14 items-center">
            <div>
              <p className="script text-3xl text-blue-ink">your private</p>
              <h2 className="display text-4xl md:text-5xl mt-1">Wedding planner</h2>
              <p className="mt-5 text-espresso-soft leading-relaxed">Everything you&apos;d keep in a binder, finally beautiful — and only for you and the people you invite.</p>
              <ul className="mt-6 space-y-2.5 text-sm">{PLANNER_POINTS.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="text-blue-ink">♡</span>{x}</li>)}</ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/demo" className="btn btn-dark">Open the planner demo</Link>
              </div>
              <p className="mt-3 text-xs text-espresso-soft">A fictional couple — try anything, nothing leaves your browser.</p>
            </div>
            <div className="relative">
              <div className="rounded-[22px] bg-[#3b2a27] p-2.5 shadow-[0_40px_80px_-40px_rgba(75,46,42,.6)]">
                <ScaledFrame src={`${BASE}/demo/?embed=1`} title="Planner preview" className="rounded-[14px] bg-ivory" />
              </div>
              <div className="mx-auto h-3 w-2/3 rounded-b-2xl bg-[#d8ccbd]" />
            </div>
          </div>
        </section>


        <section className="bg-blue-soft/80 scallop-top scallop-bottom py-24 px-6" style={{ ["--scallop" as string]: "#e4f7f5" }}>
          <div className="max-w-6xl mx-auto">
            <SectionTitle kicker="inside your" title="Planner" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
              {TABS.map(([t, d]) => (
                <div key={t} className="sheet p-7 text-center">
                  <h3 className="display text-2xl">{t}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-espresso-soft">{d}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-12 flex flex-wrap gap-3 justify-center">
              <Link href="/demo" className="btn btn-dark">Open the planner demo</Link>
              <Link href="/#pricing" className="btn btn-ghost">See the BUKs &amp; pricing</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
