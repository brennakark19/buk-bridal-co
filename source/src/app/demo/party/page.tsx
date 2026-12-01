"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { Page, Empty } from "@/components/planner/Shell";
import { uid, type PartyMember } from "@/lib/model";

export default function Party() {
  const { data, update } = usePlanner();
  const [f, setF] = useState<{ name: string; role: string; side: PartyMember["side"] }>({ name: "", role: "", side: "partner1" });
  if (!data) return null;
  const sides: [PartyMember["side"], string][] = [["partner1", `${data.couple.partner1}'s side`], ["partner2", `${data.couple.partner2}'s side`], ["both", "Readings, ushers & honors"]];
  const set = (id: string, s: string, fn: (m: PartyMember) => void) => update(s, (d) => fn(d.party.find((x) => x.id === id)!));

  return (
    <Page eyebrow="Standing beside you" title="Wedding party" lead="Everyone with a role on the day — and how to reach them.">
      <div className="grid lg:grid-cols-3 gap-10">
        {sides.map(([side, label]) => {
          const people = data.party.filter((m) => m.side === side);
          return (
            <section key={side} aria-label={label}>
              <h2 className="display text-3xl pb-3 border-b hairline">{label}</h2>
              {people.length === 0 && <Empty>No one here yet.</Empty>}
              <ul>
                {people.map((m) => (
                  <li key={m.id} className="py-4 border-b hairline group">
                    <input className="p-input text-lg" aria-label="Name" defaultValue={m.name} onBlur={(e) => e.target.value.trim() && e.target.value !== m.name && set(m.id, `Renamed to ${e.target.value}`, (x) => { x.name = e.target.value.trim(); })} />
                    <input className="p-input p-num text-sm" aria-label="Role" defaultValue={m.role} onBlur={(e) => e.target.value !== m.role && set(m.id, `${m.name}: role updated`, (x) => { x.role = e.target.value; })} />
                    <input className="p-input text-sm text-espresso-soft" aria-label="Phone" placeholder="Phone" defaultValue={m.phone} onBlur={(e) => e.target.value !== (m.phone || "") && set(m.id, `${m.name}: phone updated`, (x) => { x.phone = e.target.value; })} />
                    <button className="text-xs underline text-espresso-soft opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => update(`Removed ${m.name}`, (d) => { d.party = d.party.filter((x) => x.id !== m.id); })}>Remove</button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <form className="sheet p-5 mt-12 grid sm:grid-cols-[1fr_1fr_14rem_auto] gap-3 items-end" onSubmit={(e) => {
        e.preventDefault();
        if (!f.name.trim()) return;
        update(`Added ${f.name.trim()} to the wedding party`, (d) => { d.party.push({ id: uid(), name: f.name.trim(), role: f.role.trim() || "Wedding party", side: f.side }); });
        setF({ ...f, name: "", role: "" });
      }}>
        <label className="text-xs">Name<input className="field mt-1" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></label>
        <label className="text-xs">Role<input className="field mt-1" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} placeholder="e.g. Bridesmaid" /></label>
        <label className="text-xs">Side<select className="field mt-1" value={f.side} onChange={(e) => setF({ ...f, side: e.target.value as PartyMember["side"] })}>{sides.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <button className="btn btn-dark">Add</button>
      </form>
    </Page>
  );
}
