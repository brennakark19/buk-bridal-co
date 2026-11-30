"use client";
import { useRef, useState } from "react";
import { usePlanner, STORAGE_KEY } from "@/lib/store";
import { PageTitle, Panel } from "@/components/planner/Shell";
import { TextInput, download } from "@/components/planner/inputs";
import type { WeddingData } from "@/lib/model";

export default function Settings() {
  const { data, update, reset, replace } = usePlanner();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  if (!data) return null;

  return (
    <>
      <PageTitle eyebrow="Settings" title="Details & your data" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Wedding details">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label>Partner one<TextInput label="Partner one" value={data.couple.partner1} required onCommit={(v) => update(`Name → ${v}`, (d) => { d.couple.partner1 = v; })} /></label>
            <label>Partner two<TextInput label="Partner two" value={data.couple.partner2} required onCommit={(v) => update(`Name → ${v}`, (d) => { d.couple.partner2 = v; })} /></label>
            <label>Monogram<TextInput label="Monogram" value={data.couple.monogram} onCommit={(v) => update(`Monogram → ${v}`, (d) => { d.couple.monogram = v.slice(0, 5); })} /></label>
            <label>Wedding date<input type="date" className="field" value={data.date || ""} onChange={(e) => update(`Wedding date → ${e.target.value}`, (d) => { d.date = e.target.value || undefined; })} /></label>
            <label>Venue<TextInput label="Venue" value={data.venue} onCommit={(v) => update(`Venue → ${v}`, (d) => { d.venue = v; })} /></label>
            <label>City<TextInput label="City" value={data.city} onCommit={(v) => update(`City → ${v}`, (d) => { d.city = v; })} /></label>
          </div>
        </Panel>

        <Panel title="Your data">
          <p className="text-sm text-espresso-soft">Everything is yours. Download it anytime — you'll never have to keep paying just to get it back.</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <button className="btn btn-dark !py-2" onClick={() => download(`buk-${data.couple.partner1}-${data.couple.partner2}.json`.toLowerCase(), JSON.stringify(data, null, 2), "application/json")}>Download everything</button>
            <button className="btn btn-ghost !py-2" onClick={() => fileRef.current?.click()}>Restore from file</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const parsed = JSON.parse(await f.text()) as WeddingData;
                if (parsed?.version !== 2 || !Array.isArray(parsed.guests) || !parsed.finance) throw new Error();
                if (!confirm("Replace everything here with this file?")) return;
                replace(parsed);
                setMsg("Restored.");
              } catch { setMsg("That file isn't a BUK export, so nothing was changed."); }
            }} />
          </div>
          {msg && <p role="status" className="text-sm mt-3">{msg}</p>}
          <hr className="hairline my-6" />
          {data.demo ? (
            <button className="btn btn-ghost !py-2" onClick={() => { if (confirm("Reset the demo to its original fictional data?")) reset(); }}>Reset demo</button>
          ) : (
            <button className="btn btn-ghost !py-2 !border-rose !text-rose" onClick={() => {
              if (!confirm("Delete all planning data stored in this browser? Download a copy first if you want to keep it. This can't be undone.")) return;
              localStorage.removeItem(STORAGE_KEY);
              location.assign(new URL("/", location.origin));
            }}>Delete my data from this browser</button>
          )}
        </Panel>
      </div>
    </>
  );
}
