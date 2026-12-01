"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { Page, Empty } from "@/components/planner/Shell";
import { MoneyInput } from "@/components/planner/inputs";
import { formatMoney } from "@/lib/finance";
import { uid } from "@/lib/model";

export default function Honeymoon() {
  const { data, update } = usePlanner();
  const [f, setF] = useState({ from: "", amount: "", note: "" });
  const [err, setErr] = useState("");
  if (!data) return null;
  const h = data.honeymoon;
  const raised = h.gifts.reduce((s, g) => s + g.amount, 0);
  const pct = h.goal ? Math.min(100, Math.round((raised / h.goal) * 100)) : 0;
  let link: string | null = null;
  try { link = h.link ? new URL(h.link.startsWith("http") ? h.link : `https://${h.link}`).href : null; } catch { link = null; }

  return (
    <Page eyebrow="Your first adventure" title="Honeymoon fund">
      <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-12">
        <section aria-label="Fund details">
          <label className="block"><span className="eyebrow">Destination</span>
            <input className="p-input script text-5xl md:text-6xl mt-2" placeholder="Where are you going?" defaultValue={h.destination} onBlur={(e) => e.target.value !== h.destination && update("Honeymoon destination updated", (d) => { d.honeymoon.destination = e.target.value; })} />
          </label>
          <label className="block mt-8"><span className="eyebrow">Message for guests</span>
            <textarea className="p-input text-lg leading-relaxed mt-2 min-h-20 resize-none" defaultValue={h.message} placeholder="A sentence your guests will see on your website" onBlur={(e) => e.target.value !== h.message && update("Honeymoon message updated", (d) => { d.honeymoon.message = e.target.value; })} />
          </label>
          <label className="block mt-6"><span className="eyebrow">Link to your fund</span>
            <input className="p-input mt-2" placeholder="https://…" defaultValue={h.link} onBlur={(e) => e.target.value !== h.link && update("Honeymoon fund link updated", (d) => { d.honeymoon.link = e.target.value.trim(); })} />
          </label>
          {link && <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !py-2 mt-4">Open your fund</a>}
          <p className="text-xs text-espresso-soft mt-4">Guests give through the fund you choose; BUK never handles the money. Log gifts here to keep track and send thank-yous.</p>
        </section>

        <section aria-label="Progress" className="lg:pl-12 lg:border-l hairline">
          <p className="p-num text-6xl md:text-7xl">{formatMoney(raised)}</p>
          <p className="text-lg mt-2">{h.goal ? `of your ${formatMoney(h.goal)} goal` : "raised so far"}</p>
          {h.goal > 0 && <div className="h-1.5 bg-line rounded-full mt-5" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-1.5 bg-blue-deep rounded-full" style={{ width: `${pct}%` }} /></div>}
          <label className="block mt-6 text-sm">Goal<MoneyInput label="Honeymoon goal" className="block w-48 mt-1" cents={h.goal} onCommit={(c) => update(`Honeymoon goal → ${formatMoney(c)}`, (d) => { d.honeymoon.goal = c; })} /></label>
        </section>
      </div>

      <section className="mt-14" aria-label="Gifts">
        <h2 className="display text-3xl pb-3 border-b hairline">Gifts received</h2>
        {h.gifts.length === 0 && <Empty>No gifts logged yet.</Empty>}
        <ul>
          {h.gifts.map((g) => (
            <li key={g.id} className="py-4 border-b hairline grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center">
              <span><span className="text-lg">{g.from}</span>{g.note && <span className="block text-sm text-espresso-soft">{g.note}</span>}</span>
              <span className="p-num text-xl">{formatMoney(g.amount)}</span>
              <label className="text-sm flex gap-2 items-center"><input type="checkbox" className="accent-blue-ink w-4 h-4" checked={!!g.thanked} onChange={(e) => update(`Thank-you to ${g.from} ${e.target.checked ? "sent" : "not sent"}`, (d) => { d.honeymoon.gifts.find((x) => x.id === g.id)!.thanked = e.target.checked; })} />Thanked</label>
              <button className="text-xs underline text-espresso-soft" onClick={() => update(`Removed gift from ${g.from}`, (d) => { d.honeymoon.gifts = d.honeymoon.gifts.filter((x) => x.id !== g.id); })}>Remove</button>
            </li>
          ))}
        </ul>
        <form className="sheet p-5 mt-8 grid sm:grid-cols-[1fr_9rem_1fr_auto] gap-3 items-end" onSubmit={(e) => {
          e.preventDefault();
          const n = Number(f.amount.replace(/[$,\s]/g, ""));
          if (!f.from.trim()) return setErr("Who is the gift from?");
          if (!Number.isFinite(n) || n <= 0) return setErr("Enter the amount.");
          setErr("");
          update(`Logged a gift from ${f.from.trim()}`, (d) => { d.honeymoon.gifts.push({ id: uid(), from: f.from.trim(), amount: Math.round(n * 100), note: f.note.trim() || undefined }); });
          setF({ from: "", amount: "", note: "" });
        }}>
          <label className="text-xs">From<input className="field mt-1" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></label>
          <label className="text-xs">Amount<input className="field mt-1" inputMode="decimal" placeholder="$" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></label>
          <label className="text-xs">Note<input className="field mt-1" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          <button className="btn btn-dark">Log gift</button>
          {err && <p role="alert" className="text-xs text-rose sm:col-span-4">{err}</p>}
        </form>
      </section>
    </Page>
  );
}
