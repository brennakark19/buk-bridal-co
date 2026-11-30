"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { PageTitle, Panel, Empty } from "@/components/planner/Shell";
import { MoneyInput, TextInput } from "@/components/planner/inputs";
import { formatMoney } from "@/lib/finance";
import { uid, type Vendor, type VendorStage } from "@/lib/model";

const STAGES: VendorStage[] = ["researching", "contacted", "meeting", "proposal", "booked", "declined"];
const MEETING_QUESTIONS = [
  "Is our date available, and how long will you hold it?",
  "What exactly is included in the quote? What costs extra?",
  "Are tax, service fees and gratuity included?",
  "Deposit amount and payment schedule?",
  "Cancellation and rescheduling policy?",
  "Who will actually be there on the day?",
  "Insurance and venue requirements?",
];

export default function Vendors() {
  const { data, update } = usePlanner();
  const [compare, setCompare] = useState<string>("");
  const [open, setOpen] = useState<string | null>(null);
  if (!data) return null;
  const cats = [...new Set(data.vendors.map((v) => v.category))];
  const setV = (id: string, s: string, fn: (v: Vendor) => void) => update(s, (d) => fn(d.vendors.find((x) => x.id === id)!));
  const compareList = data.vendors.filter((v) => v.category === compare);

  return (
    <>
      <PageTitle eyebrow="Vendors" title="Your team" />
      <Panel title="Pipeline" className="mb-6">
        <div className="overflow-x-auto">
          <div className="grid grid-cols-6 gap-3 min-w-[860px]">
            {STAGES.map((s) => (
              <div key={s}>
                <h3 className="eyebrow mb-2">{s}</h3>
                <ul className="space-y-2 min-h-12">
                  {data.vendors.filter((v) => v.stage === s).map((v) => (
                    <li key={v.id} className={`p-2 text-sm border hairline ${s === "booked" ? "bg-blue/50" : "bg-ivory"}`}>
                      <button className="text-left w-full" onClick={() => setOpen(open === v.id ? null : v.id)} aria-expanded={open === v.id}>
                        <span className="eyebrow !text-[.55rem] block">{v.category}</span>{v.name}
                        {v.quote ? <span className="block text-xs text-espresso-soft">{formatMoney(v.quote)}</span> : null}
                      </button>
                      <select aria-label={`Stage for ${v.name}`} className="field !py-0.5 !text-xs mt-1" value={v.stage} onChange={(e) => setV(v.id, `${v.name} → ${e.target.value}`, (x) => { x.stage = e.target.value as VendorStage; })}>
                        {STAGES.map((st) => <option key={st}>{st}</option>)}
                      </select>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        {data.vendors.length === 0 && <Empty>No vendors yet. Add one below.</Empty>}
      </Panel>

      {open && (() => {
        const v = data.vendors.find((x) => x.id === open);
        if (!v) return null;
        return (
          <Panel title={v.name} className="mb-6" action={<button className="text-xs underline" onClick={() => setOpen(null)}>Close</button>}>
            <div className="grid md:grid-cols-3 gap-3 text-xs">
              <label>Name<TextInput label="Vendor name" value={v.name} required onCommit={(s) => setV(v.id, `Renamed vendor to ${s}`, (x) => { x.name = s; })} /></label>
              <label>Category<TextInput label="Vendor category" value={v.category} required onCommit={(s) => setV(v.id, `${v.name}: category ${s}`, (x) => { x.category = s; })} /></label>
              <label>Quote<MoneyInput label="Quote" className="w-full" cents={v.quote || 0} onCommit={(c) => setV(v.id, `${v.name}: quote ${formatMoney(c)}`, (x) => { x.quote = c || undefined; })} /></label>
              <label>Contact<TextInput label="Contact" value={v.contact} onCommit={(s) => setV(v.id, `${v.name}: contact updated`, (x) => { x.contact = s; })} /></label>
              <label>Email<TextInput label="Email" value={v.email} onCommit={(s) => setV(v.id, `${v.name}: email updated`, (x) => { x.email = s; })} /></label>
              <label>Phone<TextInput label="Phone" value={v.phone} onCommit={(s) => setV(v.id, `${v.name}: phone updated`, (x) => { x.phone = s; })} /></label>
              <label>Your rating
                <select className="field" value={v.rating || ""} onChange={(e) => setV(v.id, `${v.name}: rated ${e.target.value}`, (x) => { x.rating = Number(e.target.value) || undefined; })}>
                  <option value="">—</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
                </select>
              </label>
            </div>
            <label className="text-xs block mt-3">Notes
              <textarea className="field min-h-24" defaultValue={v.notes} onBlur={(e) => e.target.value !== (v.notes || "") && setV(v.id, `${v.name}: notes updated`, (x) => { x.notes = e.target.value; })} />
            </label>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer underline text-xs">Meeting questions template</summary>
              <ul className="list-disc pl-5 mt-2 space-y-1">{MEETING_QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul>
              <button className="btn btn-ghost !py-1.5 !text-[.6rem] mt-2" onClick={() => setV(v.id, `${v.name}: added meeting questions to notes`, (x) => { x.notes = `${x.notes ? x.notes + "\n\n" : ""}${MEETING_QUESTIONS.map((q) => `• ${q}\n  → `).join("\n")}`; })}>Copy into notes</button>
            </details>
            <button className="text-xs underline text-rose mt-4" onClick={() => { update(`Removed vendor ${v.name}`, (d) => { d.vendors = d.vendors.filter((x) => x.id !== v.id); }); setOpen(null); }}>Remove vendor</button>
          </Panel>
        );
      })()}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Compare options">
          <select className="field mb-4" aria-label="Category to compare" value={compare} onChange={(e) => setCompare(e.target.value)}>
            <option value="">Choose a category…</option>{cats.map((c) => <option key={c}>{c}</option>)}
          </select>
          {compare && (compareList.length < 2 ? <Empty>Add at least two {compare.toLowerCase()} options to compare.</Empty> : (
            <div className="overflow-x-auto"><table className="w-full text-sm">
              <thead><tr className="eyebrow !text-[.6rem] text-left"><th className="p-2"></th>{compareList.map((v) => <th key={v.id} className="p-2">{v.name}</th>)}</tr></thead>
              <tbody>
                {([["Stage", (v: Vendor) => v.stage], ["Quote", (v: Vendor) => (v.quote ? formatMoney(v.quote) : "—")], ["Your rating", (v: Vendor) => (v.rating ? "★".repeat(v.rating) : "—")], ["Notes", (v: Vendor) => v.notes || "—"]] as const).map(([label, fn]) => (
                  <tr key={label} className="border-t hairline align-top"><th className="p-2 text-left eyebrow !text-[.6rem]">{label}</th>{compareList.map((v) => <td key={v.id} className="p-2 whitespace-pre-wrap">{fn(v)}</td>)}</tr>
                ))}
              </tbody>
            </table></div>
          ))}
        </Panel>
        <Panel title="Add a vendor"><AddVendor /></Panel>
      </div>
    </>
  );
}

function AddVendor() {
  const { update } = usePlanner();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  return (
    <form id="add" className="space-y-2" onSubmit={(e) => {
      e.preventDefault();
      if (!name.trim() || !category.trim()) return;
      update(`Added vendor ${name.trim()}`, (d) => { d.vendors.push({ id: uid(), name: name.trim(), category: category.trim(), stage: "researching" }); });
      setName("");
    }}>
      <input className="field" aria-label="Vendor name" placeholder="Vendor name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className="field" aria-label="Category" placeholder="Category (e.g. Florals)" value={category} onChange={(e) => setCategory(e.target.value)} required list="vendor-cats" />
      <datalist id="vendor-cats">{["Venue", "Catering", "Photography", "Videography", "Music", "Florals", "Officiant", "Attire", "Hair & Makeup", "Cake", "Rentals", "Transportation", "Stationery"].map((c) => <option key={c} value={c} />)}</datalist>
      <button className="btn btn-dark w-full !py-2">Add vendor</button>
    </form>
  );
}
