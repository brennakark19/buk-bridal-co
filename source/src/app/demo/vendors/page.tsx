"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { Page, Empty } from "@/components/planner/Shell";
import { MoneyInput } from "@/components/planner/inputs";
import { formatMoney } from "@/lib/finance";
import { uid, type Vendor, type VendorStage } from "@/lib/model";

const STAGES: [VendorStage, string][] = [
  ["researching", "Not contacted"], ["contacted", "Contacted"], ["meeting", "Meeting"], ["proposal", "Quote in"], ["booked", "Booked"], ["declined", "Passed"],
];
const pillState = (s: VendorStage) => (s === "booked" ? "done" : s === "researching" || s === "declined" ? "todo" : "waiting");
const QUESTIONS = [
  "Is our date available, and how long will you hold it?",
  "What exactly is included? What costs extra?",
  "Are tax, service fees and gratuity included in the quote?",
  "Deposit amount and payment schedule?",
  "Cancellation and rescheduling policy?",
  "Who will actually be there on the day?",
];

export default function Vendors() {
  const { data, update } = usePlanner();
  const [compare, setCompare] = useState("");
  const [f, setF] = useState({ category: "", name: "" });
  if (!data) return null;
  const set = (id: string, s: string, fn: (v: Vendor) => void) => update(s, (d) => fn(d.vendors.find((x) => x.id === id)!));
  const cats = [...new Set(data.vendors.map((v) => v.category))];
  const rows = [...data.vendors].sort((a, b) => cats.indexOf(a.category) - cats.indexOf(b.category));
  const compareList = data.vendors.filter((v) => v.category === compare);

  return (
    <Page eyebrow="Your team" title="Vendors" lead="Everyone you're considering and everyone you've booked, with how to reach them.">
      <div className="overflow-x-auto -mx-2">
        <table className="w-full text-[15px] min-w-[980px]">
          <thead><tr className="text-left text-espresso-soft border-b-2" style={{ borderColor: "var(--p-ink)" }}>
            <th className="p-3 font-normal w-40">Category</th><th className="p-3 font-normal">Vendor</th><th className="p-3 font-normal w-40">Status</th>
            <th className="p-3 font-normal w-56">Contact</th><th className="p-3 font-normal w-32">Quote</th><th className="p-3 font-normal">Notes</th><th className="p-3 w-8"><span className="sr-only">Remove</span></th>
          </tr></thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id} className="border-b hairline align-top">
                <td className="p-3"><input className="p-input" aria-label="Category" defaultValue={v.category} list="vendor-cats" onBlur={(e) => e.target.value.trim() && e.target.value !== v.category && set(v.id, `${v.name}: category ${e.target.value}`, (x) => { x.category = e.target.value.trim(); })} /></td>
                <td className="p-3"><input className="p-input" aria-label="Vendor" defaultValue={v.name} onBlur={(e) => e.target.value.trim() && e.target.value !== v.name && set(v.id, `Renamed vendor to ${e.target.value}`, (x) => { x.name = e.target.value.trim(); })} />
                  <input className="p-input text-xs text-espresso-soft" aria-label="Website" placeholder="Website" defaultValue={v.website} onBlur={(e) => e.target.value !== (v.website || "") && set(v.id, `${v.name}: website updated`, (x) => { x.website = e.target.value; })} /></td>
                <td className="p-3">
                  <select className="p-status !min-w-0 w-full cursor-pointer" data-s={pillState(v.stage)} aria-label={`Status for ${v.name}`} value={v.stage} onChange={(e) => set(v.id, `${v.name} → ${STAGES.find(([s]) => s === e.target.value)?.[1]}`, (x) => { x.stage = e.target.value as VendorStage; })}>
                    {STAGES.map(([s, l]) => <option key={s} value={s}>{l}</option>)}
                  </select>
                </td>
                <td className="p-3 space-y-0.5">
                  <input className="p-input" aria-label="Contact name" placeholder="Name" defaultValue={v.contact} onBlur={(e) => e.target.value !== (v.contact || "") && set(v.id, `${v.name}: contact updated`, (x) => { x.contact = e.target.value; })} />
                  <input className="p-input text-sm" type="email" aria-label="Email" placeholder="Email" defaultValue={v.email} onBlur={(e) => e.target.value !== (v.email || "") && set(v.id, `${v.name}: email updated`, (x) => { x.email = e.target.value; })} />
                  <input className="p-input text-sm" type="tel" aria-label="Phone" placeholder="Phone" defaultValue={v.phone} onBlur={(e) => e.target.value !== (v.phone || "") && set(v.id, `${v.name}: phone updated`, (x) => { x.phone = e.target.value; })} />
                </td>
                <td className="p-3"><MoneyInput label={`Quote from ${v.name}`} className="w-28" cents={v.quote || 0} onCommit={(c) => set(v.id, `${v.name}: quote ${formatMoney(c)}`, (x) => { x.quote = c || undefined; })} /></td>
                <td className="p-3"><textarea className="p-input resize-y min-h-10 text-sm" aria-label="Notes" placeholder="Notes" defaultValue={v.notes} onBlur={(e) => e.target.value !== (v.notes || "") && set(v.id, `${v.name}: notes updated`, (x) => { x.notes = e.target.value; })} /></td>
                <td className="p-3"><button className="text-espresso-soft hover:text-rose" aria-label={`Remove ${v.name}`} onClick={() => update(`Removed ${v.name}`, (d) => { d.vendors = d.vendors.filter((x) => x.id !== v.id); })}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <Empty>No vendors yet — add your first below.</Empty>}
      <datalist id="vendor-cats">{["Venue", "Ceremony", "Catering", "Bar", "Photography", "Videography", "Band", "DJ", "Florals", "Officiant", "Attire", "Hair & Makeup", "Cake & desserts", "Rentals", "Transportation", "Stationery", "Day-of coordinator"].map((c) => <option key={c} value={c} />)}</datalist>

      <form className="sheet p-5 mt-8 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end" onSubmit={(e) => {
        e.preventDefault();
        if (!f.name.trim() || !f.category.trim()) return;
        update(`Added ${f.name.trim()}`, (d) => { d.vendors.push({ id: uid(), name: f.name.trim(), category: f.category.trim(), stage: "researching" }); });
        setF({ ...f, name: "" });
      }}>
        <label className="text-xs">Category<input className="field mt-1" list="vendor-cats" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} required /></label>
        <label className="text-xs">Vendor<input className="field mt-1" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></label>
        <button className="btn btn-dark">Add vendor</button>
      </form>

      <div className="grid lg:grid-cols-2 gap-8 mt-14">
        <section aria-label="Compare options">
          <h2 className="display text-3xl pb-3 border-b hairline">Compare options</h2>
          <select className="field mt-4" aria-label="Category to compare" value={compare} onChange={(e) => setCompare(e.target.value)}>
            <option value="">Choose a category…</option>{cats.map((c) => <option key={c}>{c}</option>)}
          </select>
          {compare && (compareList.length < 2 ? <Empty>Add at least two {compare.toLowerCase()} options to compare.</Empty> : (
            <div className="overflow-x-auto mt-4"><table className="w-full text-sm">
              <thead><tr><th />{compareList.map((v) => <th key={v.id} className="p-2 text-left display text-lg font-normal">{v.name}</th>)}</tr></thead>
              <tbody>
                {([["Status", (v: Vendor) => STAGES.find(([s]) => s === v.stage)?.[1]], ["Quote", (v: Vendor) => (v.quote ? formatMoney(v.quote) : "—")], ["Notes", (v: Vendor) => v.notes || "—"]] as const).map(([l, fn]) => (
                  <tr key={l} className="border-t hairline align-top"><th className="p-2 text-left text-espresso-soft font-normal">{l}</th>{compareList.map((v) => <td key={v.id} className="p-2 whitespace-pre-wrap">{fn(v)}</td>)}</tr>
                ))}
              </tbody>
            </table></div>
          ))}
        </section>
        <section aria-label="Questions to ask">
          <h2 className="display text-3xl pb-3 border-b hairline">Questions to ask every vendor</h2>
          <ul className="mt-4 space-y-2 text-sm list-disc pl-5">{QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul>
        </section>
      </div>
    </Page>
  );
}
