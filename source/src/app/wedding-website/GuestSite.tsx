"use client";
// Example guest-facing wedding website (fictional couple).
// Shows what BUK builds for couples to send to guests. Styled by design collection.
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/italianno/400.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/inter/400.css";
import "@fontsource/allura/400.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/lora/400.css";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { COLLECTIONS } from "@/config/collections";
import { EnvelopeIntro } from "@/components/EnvelopeIntro";

// A Saturday in mid-June next year.
const WEDDING = (() => { const d = new Date(new Date().getFullYear() + 1, 5, 14); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7)); return d; })();
const DATE_LONG = WEDDING.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

const SCHEDULE = [
  { day: "Friday", time: "7:00 pm", title: "Welcome drinks", where: "The Boathouse, Lakeside Terrace", note: "Casual — come say hello." },
  { day: "Saturday", time: "4:00 pm", title: "Ceremony", where: "St. Margaret's Chapel", note: "Please arrive by 3:40 pm." },
  { day: "Saturday", time: "5:30 pm", title: "Cocktail hour & reception", where: "Hartwell House", note: "Dinner, dancing and a sparkler send-off." },
  { day: "Sunday", time: "10:00 am", title: "Farewell brunch", where: "Hartwell House garden room", note: "Drop in anytime before noon." },
];
const STAYS = [
  { name: "The Lakeview Inn", note: "Room block under “Whitmore Wedding” until May 1 · 5 minutes from the venue" },
  { name: "Harbour Hotel", note: "Shuttle to and from the reception · 12 minutes away" },
];
const REGISTRY = [
  { name: "Our home registry", note: "A few things for our first home together." },
  { name: "Honeymoon fund", note: "Help us explore the Amalfi Coast." },
  { name: "A cause we love", note: "A gift to the local animal shelter in our names." },
];
const FAQ = [
  ["What should I wear?", "Black tie optional. The ceremony is indoors; the garden can be cool in the evening."],
  ["Are children invited?", "We love your little ones, but the evening is adults only. Children in the wedding party are the exception."],
  ["Is there parking?", "Yes — free parking at both the chapel and Hartwell House."],
];

type Reply = { name: string; attending: "yes" | "no"; guests: number; meal: string; dietary: string; song: string };

export function GuestSite() {
  const [slug, setSlug] = useState("old-money");
  const [embed, setEmbed] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the URL once on mount
    if (p.get("c") && COLLECTIONS.some((c) => c.slug === p.get("c"))) setSlug(p.get("c")!);
    setEmbed(p.has("embed"));
  }, []);
  const c = useMemo(() => COLLECTIONS.find((x) => x.slug === slug) || COLLECTIONS[0], [slug]);
  const k = c.colors;
  const vars = {
    "--g-bg": k.bg, "--g-paper": k.paper, "--g-ink": k.ink, "--g-muted": k.muted, "--g-line": k.line, "--g-accent": k.accent, "--g-accent2": k.accent2,
    "--g-display": `'${c.fonts.display}', Georgia, serif`, "--g-script": `'${c.fonts.script}', cursive`, "--g-body": `'${c.fonts.body}', system-ui, sans-serif`,
  } as React.CSSProperties;

  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- countdown depends on the visitor's clock
    setDays(Math.max(0, Math.ceil((WEDDING.getTime() - Date.now()) / 864e5)));
  }, []);

  const changeStyle = (s: string) => {
    setSlug(s);
    const u = new URL(location.href);
    u.searchParams.set("c", s);
    history.replaceState(null, "", u);
  };

  return (
    <div className="guest" style={vars}>
      <EnvelopeIntro
        storageKey={`buk-guest-envelope-${slug}`}
        label="Open the invitation"
        from="You're invited by"
        names="Eleanor & James"
        letterTop="Save the date"
        letterMain={WEDDING.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        sealText="E&J"
        theme={{ bg: k.envelope, ink: k.envelopeInk, paper: k.paper, flap: k.line, letter: "#fffdfa", seal: k.seal, sealInk: k.envelopeInk }}
      />

      {!embed && (
        <div className="sticky top-0 z-40 bg-[#4b2e2a] text-[#faf7f2] text-sm" style={{ fontFamily: "Jost, system-ui, sans-serif" }}>
          <div className="max-w-5xl mx-auto px-4 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 justify-between">
            <span>Example guest website by BUK Bridal Co. · fictional couple</span>
            <span className="flex items-center gap-3">
              <label htmlFor="style" className="opacity-80">Style</label>
              <select id="style" value={slug} onChange={(e) => changeStyle(e.target.value)} className="bg-transparent border border-[#e5d6c3]/50 rounded-full px-3 py-1">
                {COLLECTIONS.map((x) => <option key={x.slug} value={x.slug} className="text-black">{x.name}</option>)}
              </select>
              <Link href="/" className="underline opacity-90">Back to BUK</Link>
            </span>
          </div>
        </div>
      )}

      <header className="g-hero text-center px-6 pt-16 pb-20">
        <nav className="g-nav flex flex-wrap justify-center gap-x-7 gap-y-2" aria-label="Wedding website">
          {["Our story", "Schedule", "Travel", "RSVP", "Registry", "Honeymoon", "FAQ"].map((n) => <a key={n} href={`#${n.toLowerCase().replace(/\s/g, "-")}`}>{n}</a>)}
        </nav>
        <p className="g-caps mt-16">Together with their families</p>
        <h1 className="g-script mt-4">Eleanor <span className="g-amp">&amp;</span> James</h1>
        <p className="g-display text-2xl mt-6">{DATE_LONG}</p>
        <p className="g-muted mt-2">Hartwell House · Lake Geneva, Wisconsin</p>
        {days !== null && <p className="g-caps mt-8">{days} days to go</p>}
        <a href="#rsvp" className="g-btn mt-8 inline-block">Kindly reply</a>
      </header>

      <section id="our-story" className="g-section">
        <p className="g-caps">Our story</p>
        <h2 className="g-h2">It started with a borrowed umbrella</h2>
        <p className="g-p">James offered Eleanor his umbrella outside a bookshop in the rain. Six years, two apartments and one very spoiled dog later, he asked her to marry him on the same street corner — on a sunny day, as it happens.</p>
      </section>

      <section id="schedule" className="g-section">
        <p className="g-caps">The weekend</p>
        <h2 className="g-h2">Schedule</h2>
        <ul className="mt-10 grid gap-4 text-left max-w-2xl mx-auto">
          {SCHEDULE.map((e) => (
            <li key={e.title} className="g-card grid grid-cols-[6.5rem_1fr] gap-4 items-start">
              <div><p className="g-caps !text-[.6rem]">{e.day}</p><p className="g-display text-2xl">{e.time}</p></div>
              <div><p className="g-display text-2xl">{e.title}</p><p className="g-muted text-sm">{e.where}</p><p className="text-sm mt-1">{e.note}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section id="travel" className="g-section">
        <p className="g-caps">Travel &amp; stay</p>
        <h2 className="g-h2">Where to stay</h2>
        <div className="mt-10 grid sm:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
          {STAYS.map((s) => <div key={s.name} className="g-card"><p className="g-display text-2xl">{s.name}</p><p className="g-muted text-sm mt-1">{s.note}</p></div>)}
        </div>
        <p className="g-p !mt-8">The nearest airport is Milwaukee (MKE), about an hour away.</p>
      </section>

      <Rsvp />

      <section id="registry" className="g-section">
        <p className="g-caps">Registry</p>
        <h2 className="g-h2">Your presence is the present</h2>
        <p className="g-p">If you'd like to give a gift, here are a few places we've chosen.</p>
        <RegistryCards />
      </section>

      <section id="honeymoon" className="g-section">
        <p className="g-caps">Honeymoon fund</p>
        <h2 className="g-h2">The Amalfi Coast</h2>
        <p className="g-p">Help us toast to our first adventure as newlyweds — a dinner in Positano, a boat day, a sunset or two.</p>
        <HoneymoonCard />
      </section>

      <section id="faq" className="g-section">
        <p className="g-caps">Good to know</p>
        <h2 className="g-h2">Questions</h2>
        <div className="mt-10 max-w-2xl mx-auto text-left space-y-3">
          {FAQ.map(([q, a]) => <details key={q} className="g-card"><summary className="g-display text-xl cursor-pointer">{q}</summary><p className="mt-2 text-sm">{a}</p></details>)}
        </div>
      </section>

      <footer className="text-center py-16 g-muted text-sm">
        <p className="g-script !text-5xl">E &amp; J</p>
        <p className="mt-4">Made with BUK Bridal Co.</p>
      </footer>
    </div>
  );
}

function RegistryCards() {
  const [note, setNote] = useState<string | null>(null);
  return (
    <>
      <div className="mt-10 grid sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
        {REGISTRY.map((r) => (
          <div key={r.name} className="g-card text-center">
            <p className="g-display text-2xl">{r.name}</p>
            <p className="g-muted text-sm mt-2">{r.note}</p>
            <button className="g-btn g-btn-ghost mt-5" onClick={() => setNote(r.name)}>View</button>
          </div>
        ))}
      </div>
      {note && <p role="status" className="g-p !mt-6">This is an example. On a real BUK, “{note}” opens the couple&apos;s own registry page.</p>}
    </>
  );
}

function HoneymoonCard() {
  const [note, setNote] = useState(false);
  const raised = 650, goal = 6000;
  return (
    <div className="g-card max-w-md mx-auto mt-10">
      <p className="g-display text-4xl">${raised.toLocaleString()} <span className="g-muted text-lg">of ${goal.toLocaleString()}</span></p>
      <div className="h-1.5 rounded-full mt-4" style={{ background: "var(--g-line)" }}><div className="h-1.5 rounded-full" style={{ width: `${(raised / goal) * 100}%`, background: "var(--g-accent)" }} /></div>
      <button className="g-btn mt-6" onClick={() => setNote(true)}>Contribute</button>
      {note && <p role="status" className="g-muted text-sm mt-4">This is an example. On a real BUK, this opens the couple&apos;s own honeymoon fund — BUK never handles the money.</p>}
    </div>
  );
}

function Rsvp() {
  const empty: Reply = { name: "", attending: "yes", guests: 1, meal: "", dietary: "", song: "" };
  const [f, setF] = useState<Reply>(empty);
  const [errors, setErrors] = useState<string[]>([]);
  const [sent, setSent] = useState<Reply | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    if (!f.name.trim()) errs.push("Please add your name.");
    if (f.attending === "yes" && !f.meal) errs.push("Please choose a meal.");
    if (f.guests < 1 || f.guests > 6) errs.push("Party size should be between 1 and 6.");
    setErrors(errs);
    if (errs.length) return;
    try {
      const all = JSON.parse(localStorage.getItem("buk-example-rsvps") || "[]");
      localStorage.setItem("buk-example-rsvps", JSON.stringify([...all, { ...f, at: new Date().toISOString() }]));
    } catch {}
    setSent(f);
  };
  return (
    <section id="rsvp" className="g-section g-rsvp">
      <p className="g-caps">Kindly reply by May 1</p>
      <h2 className="g-h2">RSVP</h2>
      {sent ? (
        <div className="g-card max-w-md mx-auto mt-10" role="status">
          <p className="g-script !text-5xl">Thank you</p>
          <p className="mt-3">{sent.attending === "yes" ? `We can't wait to celebrate with you, ${sent.name.split(" ")[0]}!` : `We'll miss you, ${sent.name.split(" ")[0]}.`}</p>
          <p className="g-muted text-xs mt-4">Example only: this reply stays in your browser. On a real BUK it goes straight to the couple&apos;s guest list.</p>
          <button className="g-btn g-btn-ghost mt-5" onClick={() => { setSent(null); setF(empty); }}>Send another</button>
        </div>
      ) : (
        <form onSubmit={submit} className="g-card max-w-md mx-auto mt-10 text-left space-y-4" noValidate>
          {errors.length > 0 && <div role="alert" className="text-sm" style={{ color: "#b5523f" }}>{errors.map((x) => <p key={x}>{x}</p>)}</div>}
          <label className="block text-sm">Your name<input className="g-field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
          <fieldset className="text-sm"><legend>Will you join us?</legend>
            <div className="flex gap-4 mt-2">
              {(["yes", "no"] as const).map((v) => <label key={v} className="flex gap-2 items-center"><input type="radio" name="att" checked={f.attending === v} onChange={() => setF({ ...f, attending: v })} />{v === "yes" ? "Joyfully accepts" : "Regretfully declines"}</label>)}
            </div>
          </fieldset>
          {f.attending === "yes" && <>
            <label className="block text-sm">Number in your party<input type="number" min={1} max={6} className="g-field" value={f.guests} onChange={(e) => setF({ ...f, guests: Number(e.target.value) })} /></label>
            <label className="block text-sm">Dinner
              <select className="g-field" value={f.meal} onChange={(e) => setF({ ...f, meal: e.target.value })}>
                <option value="">Choose…</option><option>Beef tenderloin</option><option>Roast chicken</option><option>Wild mushroom risotto</option>
              </select>
            </label>
            <label className="block text-sm">Allergies or dietary needs<input className="g-field" value={f.dietary} onChange={(e) => setF({ ...f, dietary: e.target.value })} /></label>
            <label className="block text-sm">A song that will get you dancing<input className="g-field" value={f.song} onChange={(e) => setF({ ...f, song: e.target.value })} /></label>
          </>}
          <button className="g-btn w-full">Send reply</button>
        </form>
      )}
    </section>
  );
}
