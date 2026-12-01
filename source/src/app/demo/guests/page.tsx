"use client";
import { useMemo, useRef, useState } from "react";
import { usePlanner } from "@/lib/store";
import { PageTitle, Panel, Empty, Stat } from "@/components/planner/Shell";
import { NumInput, TextInput, download } from "@/components/planner/inputs";
import {
  capacitySummary, suggestNextWave, findDuplicates, toCSV, importCSV, mailingLabels, tierCounts, mealCounts,
  type Guest, type Rsvp, type Tier,
} from "@/lib/guests";
import { uid } from "@/lib/model";

const RSVPS: [Rsvp, string][] = [["not_invited", "Not invited yet"], ["invited", "Invited"], ["attending", "Attending"], ["declined", "Declined"], ["no_response", "No response"]];
const TIERS: Tier[] = ["A", "B", "C"];

export default function Guests() {
  const { data, update } = usePlanner();
  const [q, setQ] = useState("");
  const [tier, setTier] = useState<"" | Tier>("");
  const [rsvp, setRsvp] = useState<"" | Rsvp>("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [waveSel, setWaveSel] = useState<Set<string>>(new Set());
  const [importMsg, setImportMsg] = useState<string[]>([]);
  const [showLabels, setShowLabels] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const guests = useMemo(() => data?.guests ?? [], [data]);
  const filtered = useMemo(() => guests.filter((g) =>
    (!q || `${g.first} ${g.last} ${g.relationship || ""}`.toLowerCase().includes(q.toLowerCase())) &&
    (!tier || g.tier === tier) && (!rsvp || g.rsvp === rsvp)), [guests, q, tier, rsvp]);
  if (!data) return null;

  const cap = capacitySummary(guests, data.capacity || 0, data.assumptions);
  const wave = suggestNextWave(guests, data.capacity || 0);
  const dupes = findDuplicates(guests);
  const tiers = tierCounts(guests);
  const meals = mealCounts(guests);
  const nextWave = Math.max(0, ...guests.map((g) => g.wave || 0)) + 1;
  const byId = new Map(guests.map((g) => [g.id, g]));
  const setG = (id: string, summary: string, fn: (g: Guest) => void) => update(summary, (d) => fn(d.guests.find((x) => x.id === id)!));

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14">
      <PageTitle eyebrow="Who's coming" title="Guest list">
        <div className="flex flex-wrap gap-2 no-print">
          <button className="btn btn-ghost !py-2" onClick={() => fileRef.current?.click()}>Import CSV</button>
          <button className="btn btn-ghost !py-2" onClick={() => download("buk-guests.csv", toCSV(guests))}>Export CSV</button>
          <button className="btn btn-ghost !py-2" onClick={() => setShowLabels(!showLabels)}>{showLabels ? "Hide labels" : "Mailing labels"}</button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (f.size > 2_000_000) return setImportMsg(["That file is over 2 MB — please split it."]);
            const r = importCSV(await f.text(), uid);
            if (r.guests.length) update(`Imported ${r.guests.length} guest(s) from CSV`, (d) => { d.guests.push(...r.guests); });
            setImportMsg([`Imported ${r.guests.length} guest(s).`, ...r.errors]);
            e.target.value = "";
          }} />
        </div>
      </PageTitle>
      {importMsg.length > 0 && <div role="status" className="sheet p-4 mb-6 text-sm">{importMsg.map((m) => <p key={m}>{m}</p>)}<button className="underline text-xs mt-2" onClick={() => setImportMsg([])}>Dismiss</button></div>}

      <section className="sheet p-6 grid grid-cols-2 md:grid-cols-5 gap-5 mb-6" aria-label="Guest summary">
        <Stat value={cap.confirmed} label="attending" />
        <Stat value={cap.pending} label="awaiting reply" />
        <Stat value={cap.declined} label="declined" />
        <Stat value={cap.estimatedAttendance} label="estimated (not confirmed)" />
        <Stat value={cap.worstCase} label="if everyone says yes" tone={cap.worstCase > (data.capacity || Infinity) ? "warn" : undefined} />
      </section>
      {cap.warnings.map((w) => <p key={w} role="alert" className="mb-3 text-sm text-rose">{w}</p>)}

      {showLabels && <Labels />}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6 min-w-0">
          <Panel title="Guest list" action={<span className="text-xs text-espresso-soft">{guests.length} records · {guests.reduce((s, g) => s + 1 + (g.plusOneAllowed ? 1 : 0), 0)} people</span>}>
            <div className="flex flex-wrap gap-2 mb-4">
              <input className="field !w-48" placeholder="Search" aria-label="Search guests" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className="field !w-auto" aria-label="Filter by tier" value={tier} onChange={(e) => setTier(e.target.value as Tier | "")}><option value="">All tiers</option>{TIERS.map((t) => <option key={t} value={t}>{t}-list</option>)}</select>
              <select className="field !w-auto" aria-label="Filter by RSVP" value={rsvp} onChange={(e) => setRsvp(e.target.value as Rsvp | "")}><option value="">All RSVPs</option>{RSVPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            </div>
            {selected.size > 0 && (
              <div className="flex flex-wrap gap-2 items-center bg-blue/40 p-2 mb-3 text-sm">
                <span>{selected.size} selected</span>
                <select className="field !w-auto !py-1" aria-label="Set tier for selected" value="" onChange={(e) => { const v = e.target.value as Tier; update(`Moved ${selected.size} guest(s) to ${v}-list`, (d) => d.guests.forEach((g) => selected.has(g.id) && (g.tier = v))); }}><option value="">Set tier…</option>{TIERS.map((t) => <option key={t}>{t}</option>)}</select>
                <select className="field !w-auto !py-1" aria-label="Set RSVP for selected" value="" onChange={(e) => { const v = e.target.value as Rsvp; update(`Set ${selected.size} guest(s) to ${v.replace("_", " ")}`, (d) => d.guests.forEach((g) => selected.has(g.id) && (g.rsvp = v))); }}><option value="">Set RSVP…</option>{RSVPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                <button className="underline text-rose" onClick={() => { if (confirm(`Delete ${selected.size} guest(s)? You can undo.`)) { update(`Deleted ${selected.size} guest(s)`, (d) => { d.guests = d.guests.filter((g) => !selected.has(g.id)); }); setSelected(new Set()); } }}>Delete</button>
                <button className="underline ml-auto" onClick={() => setSelected(new Set())}>Clear</button>
              </div>
            )}
            {filtered.length === 0 ? <Empty>{guests.length ? "No guests match these filters." : "No guests yet — add your first below or import a CSV."}</Empty> : (
              <div className="overflow-x-auto -mx-2">
                <table className="w-full text-sm min-w-[720px]">
                  <thead><tr className="eyebrow !text-[.6rem] text-left">
                    <th className="p-2"><input type="checkbox" aria-label="Select all shown" className="accent-blue-ink" checked={filtered.every((g) => selected.has(g.id))} onChange={(e) => setSelected(e.target.checked ? new Set(filtered.map((g) => g.id)) : new Set())} /></th>
                    <th className="p-2">Name</th><th className="p-2">Tier</th><th className="p-2">RSVP</th><th className="p-2">Meal</th><th className="p-2">+1</th><th className="p-2">Address</th><th className="p-2"></th>
                  </tr></thead>
                  <tbody>{filtered.map((g) => (
                    <tr key={g.id} className="border-t hairline align-top">
                      <td className="p-2"><input type="checkbox" className="accent-blue-ink" aria-label={`Select ${g.first} ${g.last}`} checked={selected.has(g.id)} onChange={(e) => { const s = new Set(selected); if (e.target.checked) s.add(g.id); else s.delete(g.id); setSelected(s); }} /></td>
                      <td className="p-2 min-w-40">
                        <div className="flex gap-1"><TextInput label="First name" value={g.first} required className="!px-1 !py-0.5" onCommit={(v) => setG(g.id, `Renamed guest to ${v}`, (x) => { x.first = v; })} /><TextInput label="Last name" value={g.last} className="!px-1 !py-0.5" onCommit={(v) => setG(g.id, `Updated last name`, (x) => { x.last = v; })} /></div>
                        <span className="text-xs text-espresso-soft">{g.relationship}{g.isChild ? " · child" : ""}{g.wave ? ` · wave ${g.wave}` : ""}{g.dietary ? ` · ${g.dietary}` : ""}</span>
                      </td>
                      <td className="p-2"><select className="field !py-1 !w-14" aria-label={`Tier for ${g.first}`} value={g.tier} onChange={(e) => setG(g.id, `${g.first}: ${e.target.value}-list`, (x) => { x.tier = e.target.value as Tier; })}>{TIERS.map((t) => <option key={t}>{t}</option>)}</select></td>
                      <td className="p-2"><select className="field !py-1 !text-xs" aria-label={`RSVP for ${g.first}`} value={g.rsvp} onChange={(e) => setG(g.id, `${g.first} ${g.last}: ${e.target.value.replace("_", " ")}`, (x) => { x.rsvp = e.target.value as Rsvp; })}>{RSVPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></td>
                      <td className="p-2"><TextInput label={`Meal for ${g.first}`} value={g.meal} className="!py-1 !text-xs !w-28" onCommit={(v) => setG(g.id, `${g.first}: meal ${v || "cleared"}`, (x) => { x.meal = v || undefined; })} /></td>
                      <td className="p-2 text-center"><input type="checkbox" className="accent-blue-ink" aria-label={`Plus-one for ${g.first}`} checked={!!g.plusOneAllowed} onChange={(e) => setG(g.id, `${g.first}: plus-one ${e.target.checked ? "allowed" : "removed"}`, (x) => { x.plusOneAllowed = e.target.checked; })} /></td>
                      <td className="p-2"><TextInput label={`Address for ${g.first}`} value={g.address} className="!py-1 !text-xs" placeholder="—" onCommit={(v) => setG(g.id, `${g.first}: address updated`, (x) => { x.address = v || undefined; })} /></td>
                      <td className="p-2"><button className="text-xs underline text-rose" onClick={() => update(`Removed ${g.first} ${g.last}`, (d) => { d.guests = d.guests.filter((x) => x.id !== g.id); })}>Remove</button></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            )}
            <AddGuest />
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Invitation strategy">
            <label className="text-xs eyebrow block mb-1">Venue capacity</label>
            <NumInput label="Venue capacity" value={data.capacity} max={5000} onCommit={(n) => update(`Venue capacity → ${n}`, (d) => { d.capacity = n; })} />
            <p className="eyebrow mt-5 mb-2">Your attendance assumptions</p>
            <div className="grid grid-cols-3 gap-2 text-xs">{TIERS.map((t) => (
              <label key={t}>{t}-list %<NumInput label={`${t}-list expected attendance percent`} value={data.assumptions.attendPct[t]} onCommit={(n) => update(`${t}-list assumption → ${n}%`, (d) => { d.assumptions.attendPct[t] = n; })} /></label>
            ))}</div>
            <p className="text-xs text-espresso-soft mt-2">Used only for the estimate. Seat planning always assumes everyone could say yes.</p>

            <h3 className="eyebrow mt-6 mb-2">Suggested wave {nextWave}</h3>
            <p className="text-xs mb-3">{wave.note}</p>
            {wave.suggested.length > 0 && (
              <>
                <ul className="space-y-1 text-sm max-h-48 overflow-auto">{wave.suggested.map((g) => (
                  <li key={g.id}><label className="flex gap-2 items-center"><input type="checkbox" className="accent-blue-ink" checked={waveSel.has(g.id)} onChange={(e) => { const s = new Set(waveSel); if (e.target.checked) s.add(g.id); else s.delete(g.id); setWaveSel(s); }} />{g.first} {g.last} <span className="text-xs text-espresso-soft">{g.tier}{g.plusOneAllowed ? " +1" : ""}</span></label></li>
                ))}</ul>
                <button className="btn btn-dark w-full mt-3 !py-2" disabled={!waveSel.size} onClick={() => {
                  const names = [...waveSel].map((id) => byId.get(id)?.first).join(", ");
                  if (!confirm(`Mark ${waveSel.size} guest(s) as invited in wave ${nextWave}? (${names}) This only updates your list — it doesn't send anything.`)) return;
                  update(`Wave ${nextWave}: marked ${waveSel.size} guest(s) invited`, (d) => d.guests.forEach((g) => { if (waveSel.has(g.id)) { g.rsvp = "invited"; g.wave = nextWave; } }));
                  setWaveSel(new Set());
                }}>Mark chosen as invited</button>
              </>
            )}
          </Panel>

          <Panel title="Lists & meals">
            <ul className="text-sm space-y-1">{TIERS.map((t) => <li key={t} className="flex justify-between"><span>{t}-list</span><span>{tiers[t].records} records · {tiers[t].people} people</span></li>)}</ul>
            <h3 className="eyebrow mt-5 mb-2">Meal counts (attending)</h3>
            {Object.keys(meals).length ? <ul className="text-sm space-y-1">{Object.entries(meals).map(([m, n]) => <li key={m} className="flex justify-between"><span>{m}</span><span>{n}</span></li>)}</ul> : <Empty>No meals chosen yet.</Empty>}
          </Panel>

          <Panel title="Possible duplicates">
            {dupes.length === 0 ? <Empty>No duplicates found.</Empty> : (
              <ul className="space-y-3 text-sm">{dupes.map((grp) => (
                <li key={grp.join()} className="bg-ivory p-2">
                  {grp.map((id) => { const g = byId.get(id)!; return <div key={id} className="flex justify-between gap-2"><span>{g.first} {g.last}{g.email ? ` · ${g.email}` : ""}</span><button className="text-xs underline" onClick={() => update(`Removed duplicate ${g.first} ${g.last}`, (d) => { d.guests = d.guests.filter((x) => x.id !== id); })}>Remove this one</button></div>; })}
                </li>
              ))}</ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function AddGuest() {
  const { update } = usePlanner();
  const [f, setF] = useState({ first: "", last: "", relationship: "", tier: "A" as Tier, plusOne: false });
  const [err, setErr] = useState("");
  return (
    <form id="add" className="mt-5 pt-5 border-t hairline grid sm:grid-cols-[1fr_1fr_1fr_5rem_auto_auto] gap-2 items-center" onSubmit={(e) => {
      e.preventDefault();
      if (!f.first.trim()) return setErr("A first name is required.");
      setErr("");
      update(`Added ${f.first.trim()} ${f.last.trim()}`, (d) => { d.guests.push({ id: uid(), first: f.first.trim(), last: f.last.trim(), relationship: f.relationship.trim() || undefined, tier: f.tier, plusOneAllowed: f.plusOne, rsvp: "not_invited" }); });
      setF({ ...f, first: "", last: "", plusOne: false });
    }}>
      <input className="field" aria-label="First name" placeholder="First name" value={f.first} onChange={(e) => setF({ ...f, first: e.target.value })} />
      <input className="field" aria-label="Last name" placeholder="Last name" value={f.last} onChange={(e) => setF({ ...f, last: e.target.value })} />
      <input className="field" aria-label="Relationship" placeholder="Relationship" value={f.relationship} onChange={(e) => setF({ ...f, relationship: e.target.value })} />
      <select className="field" aria-label="Tier" value={f.tier} onChange={(e) => setF({ ...f, tier: e.target.value as Tier })}>{TIERS.map((t) => <option key={t}>{t}</option>)}</select>
      <label className="text-xs flex gap-1 items-center"><input type="checkbox" className="accent-blue-ink" checked={f.plusOne} onChange={(e) => setF({ ...f, plusOne: e.target.checked })} />+1</label>
      <button className="btn btn-dark !py-2.5">Add guest</button>
      {err && <p role="alert" className="text-rose text-xs sm:col-span-6">{err}</p>}
    </form>
  );
}

function Labels() {
  const { data } = usePlanner();
  const labels = mailingLabels(data!.guests);
  return (
    <Panel title="Mailing labels" className="mb-6" action={<button className="btn btn-ghost !py-1.5 no-print" onClick={() => window.print()}>Print</button>}>
      <p className="text-xs text-espresso-soft mb-3 no-print">One label per household, for invited guests with an address. Sized for 3-across label sheets.</p>
      {labels.length === 0 ? <Empty>No invited guests have addresses yet.</Empty> : (
        <div className="grid grid-cols-3 gap-2">{labels.map((l, i) => <div key={i} className="border hairline p-3 text-xs leading-snug"><strong className="font-medium">{l.name}</strong><br />{l.address}</div>)}</div>
      )}
    </Panel>
  );
}
