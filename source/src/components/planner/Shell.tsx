"use client";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/italianno/400.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/allura/400.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/lora/400.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePlanner } from "@/lib/store";
import { weddingTitle } from "@/lib/model";
import { COLLECTIONS } from "@/config/collections";
import { Envelope } from "./Envelope";

export const TABS = [
  ["/demo", "Overview"],
  ["/demo/vision", "Vision"],
  ["/demo/weekend", "Weekend"],
  ["/demo/budget", "Budget"],
  ["/demo/timeline", "Timeline"],
  ["/demo/guests", "Guest list"],
  ["/demo/party", "Wedding party"],
  ["/demo/vendors", "Vendors"],
  ["/demo/registry", "Registry"],
  ["/demo/honeymoon", "Honeymoon fund"],
  ["/demo/notes", "Notes"],
  ["/demo/website", "Your website"],
  ["/demo/settings", "Settings"],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = (usePathname() || "/demo").replace(/\/$/, "") || "/demo";
  const { data, status, error, canUndo, undo, lastChange } = usePlanner();
  const c = COLLECTIONS.find((x) => x.slug === data?.collection) || COLLECTIONS[0];
  const k = c.colors;
  const vars = {
    "--p-bg": k.bg, "--p-paper": k.paper, "--p-ink": k.ink, "--p-muted": k.muted, "--p-line": k.line,
    "--p-accent": k.accent, "--p-accent2": k.accent2, "--p-seal": k.seal,
    "--p-display": `'${c.fonts.display}', Georgia, serif`, "--p-script": `'${c.fonts.script}', cursive`, "--p-body": `'${c.fonts.body}', system-ui, sans-serif`,
  } as React.CSSProperties;

  return (
    <div className="planner" style={vars}>
      {data && <Envelope data={data} />}
      <header className="no-print p-header">
        <div className="max-w-6xl mx-auto px-5 md:px-8 pt-6 flex items-center justify-between gap-4">
          <Link href="/demo" className="script p-title">{data ? weddingTitle(data) : "Your BUK"}</Link>
          <Link href="/" className="p-pill">BUK Bridal Co.</Link>
        </div>
        <nav className="max-w-6xl mx-auto px-5 md:px-8 mt-4 p-tabs" aria-label="Planner">
          {TABS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
      </header>
      {data?.demo && <p className="no-print p-demo">You&apos;re viewing a fictional demo couple. Changes save only in this browser.</p>}
      {error && <div role="alert" className="max-w-6xl mx-auto mt-4 px-5 text-sm" style={{ color: "#b5523f" }}>{error}</div>}
      <main id="main">{status === "loading" ? <div className="max-w-6xl mx-auto px-5 md:px-8 py-10"><Loading /></div> : children}</main>
      {canUndo && (
        <div role="status" className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 p-toast text-sm px-5 py-2.5 flex gap-4 items-center shadow-lg z-30">
          <span className="max-w-[50vw] truncate">{lastChange}</span>
          <button className="underline" onClick={undo}>Undo</button>
        </div>
      )}
    </div>
  );
}

export function Loading() {
  return <div aria-busy="true" className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 sheet animate-pulse" />)}</div>;
}

/** Page wrapper with the Allman-style script heading. */
export function Page({ eyebrow, title, lead, actions, children }: { eyebrow?: string; title: string; lead?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14">
      <header className="mb-10 pb-8 border-b hairline flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="script p-h1">{title}</h1>
          {lead && <p className="mt-4 text-lg leading-relaxed text-espresso-soft">{lead}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2 no-print">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

/** Kept for older pages: renders the same heading without the page wrapper. */
export function PageTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-10 pb-8 border-b hairline flex flex-wrap items-end justify-between gap-6">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="script p-h1">{title}</h1>
      </div>
      {children && <div className="no-print">{children}</div>}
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
