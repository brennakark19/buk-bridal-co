"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { Logo } from "@/components/Logo";
import { Envelope } from "./Envelope";

const NAV = [
  ["/demo", "Headquarters"],
  ["/demo/budget", "Budget"],
  ["/demo/guests", "Guests"],
  ["/demo/checklist", "Checklist"],
  ["/demo/vendors", "Vendors"],
  ["/demo/decisions", "Decisions"],
  ["/demo/settings", "Settings & data"],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { data, status, error, canUndo, undo, lastChange } = usePlanner();
  const [open, setOpen] = useState(false);

  return (
    <>
    {data && <Envelope data={data} />}
    <div className="min-h-screen overflow-x-clip md:grid md:grid-cols-[230px_1fr]">
      <aside className={`no-print bg-paper/80 backdrop-blur border-r hairline md:sticky md:top-0 md:h-screen flex flex-col ${open ? "" : "max-md:hidden"}`}>
        <div className="stripes h-2" aria-hidden />
        <div className="p-7 text-center"><Logo small href="/" /><div className="pearls mt-5" /></div>
        <nav className="flex-1 px-3" aria-label="Planner">
          {NAV.map(([href, label]) => {
            const active = path === href;
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                className={`block px-4 py-2.5 my-0.5 text-sm rounded-full ${active ? "bg-blue/70 text-espresso" : "text-espresso-soft hover:bg-blush"}`}>
                {label}
              </Link>
            );
          })}
        </nav>
        {data?.demo && <p className="m-4 p-4 text-xs bg-blue-soft rounded-2xl leading-relaxed">You're viewing a <strong>fictional demo</strong>. Changes save only in this browser.</p>}
      </aside>

      <div className="min-w-0">
        <div className="no-print md:hidden flex items-center justify-between px-4 py-3 border-b hairline bg-paper sticky top-0 z-20">
          <Logo small href="/" />
          <button className="btn btn-ghost !py-1.5 !px-3" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        </div>
        {error && <div role="alert" className="m-4 p-3 border border-rose text-rose text-sm">{error}</div>}
        <main id="main" className="p-4 md:p-10 max-w-6xl">
          {status === "loading" ? <Loading /> : children}
        </main>
        {canUndo && (
          <div role="status" className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 bg-paper text-espresso border hairline rounded-full text-sm px-5 py-2.5 flex gap-4 items-center shadow-lg z-30">
            <span className="max-w-[50vw] truncate">{lastChange}</span>
            <button className="underline" onClick={undo}>Undo</button>
          </div>
        )}
      </div>
    </div>
    </>
  );
}

export function Loading() {
  return <div aria-busy="true" className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 sheet animate-pulse" />)}</div>;
}

export function PageTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="script text-2xl text-blue-ink">{eyebrow.toLowerCase()}</p>}
        <h1 className="display text-4xl md:text-5xl mt-1">{title}</h1>
      </div>
      {children}
    </header>
  );
}

export function Panel({ title, children, action, className = "" }: { title: string; children: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <section className={`sheet p-5 md:p-6 min-w-0 ${className}`} aria-label={title}>
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h2 className="display text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-espresso-soft italic py-2">{children}</p>;
}

export function Stat({ value, label, tone }: { value: React.ReactNode; label: string; tone?: "warn" | "good" }) {
  return (
    <div className="border-t hairline pt-3">
      <p className={`display text-3xl ${tone === "warn" ? "text-rose" : ""}`}>{value}</p>
      <p className="eyebrow !text-[.6rem] mt-1">{label}</p>
    </div>
  );
}
