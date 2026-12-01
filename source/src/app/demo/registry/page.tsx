"use client";
import { useState } from "react";
import Link from "next/link";
import { usePlanner } from "@/lib/store";
import { Page, Empty } from "@/components/planner/Shell";
import { uid, type Registry } from "@/lib/model";

const safeUrl = (u?: string) => {
  if (!u) return null;
  try { const x = new URL(u.startsWith("http") ? u : `https://${u}`); return x.protocol === "https:" || x.protocol === "http:" ? x.href : null; } catch { return null; }
};

export default function RegistryPage() {
  const { data, update } = usePlanner();
  const [f, setF] = useState({ name: "", url: "", note: "" });
  const [err, setErr] = useState("");
  if (!data) return null;
  const set = (id: string, s: string, fn: (r: Registry) => void) => update(s, (d) => fn(d.registries.find((x) => x.id === id)!));
  const gifts = data.guests.filter((g) => g.giftReceived);
  const thanked = gifts.filter((g) => g.thankYouSent).length;

  return (
    <Page eyebrow="Gifts" title="Registry" lead={<>Every registry you choose, gathered on one page of your wedding website. Your honeymoon fund has <Link href="/demo/honeymoon" className="underline">its own page</Link>.</>}>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {data.registries.map((r) => {
          const href = safeUrl(r.url);
          return (
            <article key={r.id} className="sheet p-6 text-center group">
              <input className="p-input display text-2xl text-center" aria-label="Registry name" defaultValue={r.name} onBlur={(e) => e.target.value.trim() && e.target.value !== r.name && set(r.id, `Renamed registry to ${e.target.value}`, (x) => { x.name = e.target.value.trim(); })} />
              <input className="p-input text-sm text-espresso-soft text-center mt-2" aria-label="Note" placeholder="A note for guests" defaultValue={r.note} onBlur={(e) => e.target.value !== (r.note || "") && set(r.id, `${r.name}: note updated`, (x) => { x.note = e.target.value; })} />
              <input className="p-input text-xs text-center mt-2" aria-label="Link" placeholder="https://…" defaultValue={r.url} onBlur={(e) => e.target.value !== (r.url || "") && set(r.id, `${r.name}: link updated`, (x) => { x.url = e.target.value.trim(); })} />
              <div className="flex justify-center gap-3 mt-5">
                {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !py-2">Open</a> : <span className="text-xs text-espresso-soft self-center">Add a link to open it</span>}
                <button className="btn btn-ghost !py-2" onClick={() => update(`Removed ${r.name}`, (d) => { d.registries = d.registries.filter((x) => x.id !== r.id); })}>Remove</button>
              </div>
            </article>
          );
        })}
        <form className="sheet p-6 space-y-3" onSubmit={(e) => {
          e.preventDefault();
          if (!f.name.trim()) return setErr("Give the registry a name.");
          if (f.url && !safeUrl(f.url)) return setErr("That link doesn't look right.");
          setErr("");
          update(`Added the ${f.name.trim()} registry`, (d) => { d.registries.push({ id: uid(), name: f.name.trim(), url: f.url.trim() || undefined, note: f.note.trim() || undefined }); });
          setF({ name: "", url: "", note: "" });
        }}>
          <p className="display text-2xl">Add a registry</p>
          <input className="field" aria-label="Registry name" placeholder="Store or registry name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input className="field" aria-label="Link" placeholder="Link (https://…)" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} />
          <input className="field" aria-label="Note" placeholder="A note for guests" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          {err && <p role="alert" className="text-xs text-rose">{err}</p>}
          <button className="btn btn-dark w-full">Add registry</button>
        </form>
      </div>

      <section className="mt-16" aria-label="Gifts and thank-you notes">
        <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b hairline">
          <h2 className="display text-3xl">Gifts &amp; thank-you notes</h2>
          <p className="text-sm text-espresso-soft">{gifts.length} gift{gifts.length === 1 ? "" : "s"} received · {thanked} thank-you{thanked === 1 ? "" : "s"} sent</p>
        </div>
        <table className="w-full text-sm mt-2">
          <thead><tr className="text-left text-espresso-soft"><th className="py-3 font-normal">Guest</th><th className="py-3 font-normal">Gift</th><th className="py-3 font-normal text-center w-28">Thank-you sent</th></tr></thead>
          <tbody>
            {data.guests.map((g) => (
              <tr key={g.id} className="border-t hairline">
                <td className="py-2.5 pr-3">{g.first} {g.last}</td>
                <td className="py-2.5 pr-3"><input className="p-input" aria-label={`Gift from ${g.first}`} placeholder="—" defaultValue={g.giftReceived} onBlur={(e) => e.target.value !== (g.giftReceived || "") && update(`Gift from ${g.first} updated`, (d) => { d.guests.find((x) => x.id === g.id)!.giftReceived = e.target.value || undefined; })} /></td>
                <td className="py-2.5 text-center"><input type="checkbox" className="accent-blue-ink w-4 h-4" aria-label={`Thank-you sent to ${g.first}`} checked={!!g.thankYouSent} onChange={(e) => update(`Thank-you to ${g.first} ${e.target.checked ? "sent" : "not sent"}`, (d) => { d.guests.find((x) => x.id === g.id)!.thankYouSent = e.target.checked; })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.guests.length === 0 && <Empty>Add guests to your guest list to track gifts here.</Empty>}
      </section>
    </Page>
  );
}
