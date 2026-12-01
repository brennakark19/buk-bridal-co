import Link from "next/link";
import { BRAND } from "@/config/brand";
import { Logo } from "@/components/Logo";

export function SiteHeader() {
  return (
    <>
      <div className="stripes h-2" aria-hidden />
      <header className="max-w-6xl mx-auto px-6 pt-8 pb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <nav className="hidden md:flex gap-6 eyebrow" aria-label="Main">
          <Link href="/#offer" className="hover:text-espresso">What we offer</Link>
          <Link href="/the-planner" className="hover:text-espresso">Planner</Link>
          <Link href="/the-website" className="hover:text-espresso">Website</Link>
          <Link href="/#pricing" className="hover:text-espresso">Pricing</Link>
        </nav>
        <div className="md:hidden" />
        <Logo />
        <div className="flex justify-end gap-6 items-center">
          <Link href="/#faq" className="hidden md:inline eyebrow hover:text-espresso">Questions</Link>
          <Link href="/start" className="btn btn-ghost !py-2 !px-4 hidden sm:inline-flex">Begin yours</Link>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
      <footer className="border-t hairline">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row gap-6 justify-between items-center text-xs text-espresso-soft">
          <Logo small />
          <p>{BRAND.est} · Made with love in Michigan</p>
          <p className="flex gap-4"><Link href="/privacy" className="underline">Privacy</Link><Link href="/the-planner" className="underline">The planner</Link><Link href="/the-website" className="underline">The website</Link></p>
        </div>
        <div className="stripes h-2" aria-hidden />
      </footer>
  );
}

export function SectionTitle({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="text-center">
      <p className="script text-3xl text-blue-ink">{kicker}</p>
      <h2 className="display text-4xl md:text-5xl mt-1">{title}</h2>
      <div className="pearls mt-6" />
      {children && <p className="mt-6 text-espresso-soft leading-relaxed max-w-2xl mx-auto">{children}</p>}
    </div>
  );
}
