"use client";
import { useState } from "react";
import Link from "next/link";
import { usePlanner } from "@/lib/store";
import { Page } from "@/components/planner/Shell";
import { download } from "@/components/planner/inputs";
import { COLLECTIONS } from "@/config/collections";
import { BRAND } from "@/config/brand";
import { fmtDate, fmtTime } from "@/lib/derive";
import { formatMoney } from "@/lib/finance";
import { familyName, type WebsiteRequest, type WeddingData } from "@/lib/model";

type Field = { key: keyof WebsiteRequest; label: string; hint?: string; long?: boolean; required?: boolean; type?: string };

const SECTIONS: { title: string; fields: Field[] }[] = [
  { title: "The two of you", fields: [
    { key: "displayNames", label: "Your names as they should appear", hint: "e.g. Eleanor Ellis & James Whitmore", required: true },
    { key: "story", label: "Your story", hint: "How you met, the proposal — a few sentences or a few paragraphs.", long: true },
  ] },
  { title: "For your guests", fields: [
    { key: "dressCode", label: "Dress code", hint: "e.g. Black tie optional" },
    { key: "kids", label: "Children", hint: "e.g. Adults only, or children welcome" },
    { key: "rsvpBy", label: "RSVP deadline", type: "date" },
    { key: "meals", label: "Meal choices for the RSVP", hint: "e.g. Beef, chicken, vegetarian — or buffet" },
    { key: "travel", label: "Travel", hint: "Nearest airport, parking, shuttles", long: true },
    { key: "hotels", label: "Hotels & room blocks", hint: "Hotel names, block names, booking deadlines", long: true },
    { key: "faq", label: "Anything guests often ask", hint: "Weather, plus-ones, accessibility, gifts…", long: true },
  ] },
  { title: "The look", fields: [
    { key: "domain", label: "Web address you'd love (optional)", hint: "e.g. eleanorandjames.com — included with The Bespoke BUK" },
    { key: "extras", label: "Your vision for the website", hint: "Photos you want to use, words you love, anything we should know.", long: true, required: true },
  ] },
  { title: "How to reach you", fields: [
    { key: "contactEmail", label: "Your email", type: "email", required: true },
  ] },
];

function summaryText(d: WeddingData): string {
  const w = d.website;
  const c = COLLECTIONS.find((x) => x.slug === (w.collection || d.collection));
  const lines = [
    `WEDDING WEBSITE REQUEST — ${familyName(d)}`,
    `Submitted ${w.submittedAt ? new Date(w.submittedAt).toLocaleString() : new Date().toLocaleString()}`,
    "",
    ...SECTIONS.flatMap((s) => [`— ${s.title} —`, ...s.fields.map((f) => `${f.label}: ${w[f.key] || "(not given)"}`), ""]),
    `Design collection: ${c?.name || "(not chosen)"}`,
    `Wedding date: ${d.date ? fmtDate(d.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "(not set)"}`,
    `Venue: ${[d.venue, d.city].filter(Boolean).join(", ") || "(not set)"}`,
    `Colours: ${d.vision.palette.map((p) => `${p.name} ${p.color}`).join(", ") || "(none)"}`,
    "",
    "— Weekend schedule —",
    ...[...d.weekend].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map((e) => `${e.date ? fmtDate(e.date, { weekday: "short", month: "short", day: "numeric" }) : e.day} ${e.time ? fmtTime(e.time) : ""} · ${e.title}${e.where ? ` · ${e.where}` : ""}`),
    "",
    "— Registry —",
    ...d.registries.map((r) => `${r.name}${r.url ? ` · ${r.url}` : ""}${r.note ? ` · ${r.note}` : ""}`),
    d.honeymoon.destination || d.honeymoon.link ? `Honeymoon fund: ${d.honeymoon.destination}${d.honeymoon.link ? ` · ${d.honeymoon.link}` : ""}${d.honeymoon.goal ? ` · goal ${formatMoney(d.honeymoon.goal)}` : ""}` : "",
  ];
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

export default function WebsiteForm() {
  const { data, update } = usePlanner();
  const [errors, setErrors] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  if (!data) return null;
  const w = data.website;
  const submitted = w.status === "submitted";
  const set = (k: keyof WebsiteRequest, v: string) => v !== w[k] && update(`Website form: ${k} updated`, (d) => { (d.website as unknown as Record<string, string>)[k] = v; });

  const submit = () => {
    const errs: string[] = [];
    for (const s of SECTIONS) for (const f of s.fields) if (f.required && !String(w[f.key] || "").trim()) errs.push(`Please fill in “${f.label}”.`);
    if (w.contactEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(w.contactEmail)) errs.push("That email doesn't look right.");
    setErrors(errs);
    if (errs.length) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    update("Sent your website details to BUK", (d) => { d.website.status = "submitted"; d.website.submittedAt = new Date().toISOString(); });
    const body = summaryText({ ...data, website: { ...w, submittedAt: new Date().toISOString() } });
    location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(`Wedding website request — ${familyName(data)}`)}&body=${encodeURIComponent(body.slice(0, 1800))}`;
  };

  return (
    <Page eyebrow="Your official wedding website" title="Tell us everything"
      lead={<>Share your details and your vision, and we&apos;ll build the website you send to your guests. Your schedule, registries and honeymoon fund come straight from your planner. See an <Link href="/wedding-website" className="underline">example website</Link>.</>}>
      {submitted && (
        <div className="sheet p-6 mb-10" role="status">
          <p className="script text-5xl">Thank you</p>
          <p className="mt-2">We received your details{w.submittedAt ? ` on ${new Date(w.submittedAt).toLocaleDateString()}` : ""} and will be in touch at {w.contactEmail}. You can keep editing below and send an update anytime.</p>
        </div>
      )}
      {errors.length > 0 && <div role="alert" className="sheet p-5 mb-8 text-rose text-sm">{errors.map((e) => <p key={e}>{e}</p>)}</div>}

      <div className="grid lg:grid-cols-[1fr_20rem] gap-12">
        <div className="space-y-12">
          {SECTIONS.map((s) => (
            <section key={s.title} aria-label={s.title}>
              <h2 className="display text-3xl pb-3 border-b hairline">{s.title}</h2>
              <div className="mt-5 space-y-5">
                {s.fields.map((f) => (
                  <label key={f.key} className="block">
                    <span className="text-sm">{f.label}{f.required && <span className="text-rose"> *</span>}</span>
                    {f.hint && <span className="block text-xs text-espresso-soft">{f.hint}</span>}
                    {f.long
                      ? <textarea className="field mt-2 min-h-28" defaultValue={String(w[f.key] || "")} onBlur={(e) => set(f.key, e.target.value)} />
                      : <input type={f.type || "text"} className="field mt-2" defaultValue={String(w[f.key] || "")} onBlur={(e) => set(f.key, e.target.value)} />}
                  </label>
                ))}
                {s.title === "The look" && (
                  <label className="block">
                    <span className="text-sm">Design collection</span>
                    <select className="field mt-2" value={w.collection || data.collection} onChange={(e) => set("collection", e.target.value)}>
                      {COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name} — {c.tagline}</option>)}
                    </select>
                    <Link href={`/wedding-website?c=${w.collection || data.collection}`} className="text-xs underline mt-1 inline-block">Preview this style</Link>
                  </label>
                )}
              </div>
            </section>
          ))}
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-dark" onClick={submit}>{submitted ? "Send an update" : "Send to BUK Bridal Co."}</button>
            <button className="btn btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(summaryText(data)); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { download("wedding-website-details.txt", summaryText(data), "text/plain"); } }}>{copied ? "Copied" : "Copy all details"}</button>
            <button className="btn btn-ghost" onClick={() => download("wedding-website-details.txt", summaryText(data), "text/plain")}>Download</button>
          </div>
          <p className="text-xs text-espresso-soft">Sending opens an email to {BRAND.email} with your answers filled in. Once accounts are live, it will arrive with us automatically.</p>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-40 self-start" aria-label="Pulled from your planner">
          <div className="sheet p-5">
            <p className="eyebrow">From your planner</p>
            <ul className="text-sm mt-3 space-y-2">
              <li><Link href="/demo/weekend" className="underline">Weekend schedule</Link> · {data.weekend.length} events</li>
              <li><Link href="/demo/registry" className="underline">Registries</Link> · {data.registries.length}</li>
              <li><Link href="/demo/honeymoon" className="underline">Honeymoon fund</Link> · {data.honeymoon.destination || "not set"}</li>
              <li><Link href="/demo/vision" className="underline">Colours</Link> · {data.vision.palette.length}</li>
            </ul>
          </div>
          <div className="sheet p-5 text-sm text-espresso-soft">Your guest website never shows guest addresses, your budget or your private notes.</div>
        </aside>
      </div>
    </Page>
  );
}
