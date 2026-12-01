"use client";
import { useRef, useState } from "react";
import { usePlanner } from "@/lib/store";
import { Page, Empty } from "@/components/planner/Shell";
import { uid } from "@/lib/model";
import { photoToDataURL } from "@/lib/image";

export default function Vision() {
  const { data, update } = usePlanner();
  const fileRef = useRef<HTMLInputElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!data) return null;
  const v = data.vision;
  const scroll = (dir: number) => strip.current?.scrollBy({ left: dir * (strip.current.clientWidth * 0.8), behavior: "smooth" });

  return (
    <Page eyebrow="The aesthetic" title="Our vision"
      lead={<textarea aria-label="Describe your vision" className="p-input resize-none w-full min-h-[5.5rem] text-lg leading-relaxed" placeholder="Describe the feeling of your day — the setting, the light, the mood…" defaultValue={v.text}
        onBlur={(e) => e.target.value !== v.text && update("Updated your vision", (d) => { d.vision.text = e.target.value; })} />}
      actions={<>
        <button className="btn btn-ghost !px-4" aria-label="Scroll photos left" onClick={() => scroll(-1)}>←</button>
        <button className="btn btn-ghost !px-4" aria-label="Scroll photos right" onClick={() => scroll(1)}>→</button>
      </>}>

      <section aria-label="Colour palette" className="flex flex-wrap gap-x-8 gap-y-4 items-center pb-8 border-b hairline">
        {v.palette.map((s) => (
          <div key={s.id} className="flex items-center gap-3 group">
            <label className="relative w-12 h-12 rounded-full border hairline overflow-hidden cursor-pointer" style={{ background: s.color }} title="Change colour">
              <input type="color" className="opacity-0 absolute inset-0 cursor-pointer" value={s.color} aria-label={`Colour for ${s.name}`}
                onChange={(e) => update(`Changed ${s.name}`, (d) => { d.vision.palette.find((x) => x.id === s.id)!.color = e.target.value; })} />
            </label>
            <input className="p-input !w-36 text-lg" aria-label="Colour name" defaultValue={s.name}
              onBlur={(e) => e.target.value.trim() && e.target.value !== s.name && update(`Renamed colour to ${e.target.value}`, (d) => { d.vision.palette.find((x) => x.id === s.id)!.name = e.target.value.trim(); })} />
            <button className="text-xs opacity-0 group-hover:opacity-100 focus:opacity-100 text-espresso-soft" aria-label={`Remove ${s.name}`}
              onClick={() => update(`Removed ${s.name}`, (d) => { d.vision.palette = d.vision.palette.filter((x) => x.id !== s.id); })}>✕</button>
          </div>
        ))}
        <button className="btn btn-ghost !py-2" onClick={() => update("Added a colour", (d) => { d.vision.palette.push({ id: uid(), name: "New colour", color: "#d9cbb8" }); })}>+ Add colour</button>
      </section>

      <section aria-label="Inspiration photos" className="mt-10">
        <div ref={strip} className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4">
          {v.photos.map((p) => (
            <figure key={p.id} className="snap-start flex-none w-[78%] sm:w-[46%] lg:w-[31%] relative group">
              {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own uploaded photo */}
              <img src={p.src} alt={p.caption || "Inspiration photo"} className="w-full aspect-[4/5] object-cover rounded-sm" />
              <input className="p-input mt-2 text-sm" placeholder="Add a caption" aria-label="Caption" defaultValue={p.caption}
                onBlur={(e) => e.target.value !== (p.caption || "") && update("Captioned a photo", (d) => { d.vision.photos.find((x) => x.id === p.id)!.caption = e.target.value; })} />
              <button className="absolute top-2 right-2 text-xs bg-black/50 text-white rounded-full px-3 py-1 opacity-0 group-hover:opacity-100 focus:opacity-100"
                onClick={() => update("Removed a photo", (d) => { d.vision.photos = d.vision.photos.filter((x) => x.id !== p.id); })}>Remove</button>
            </figure>
          ))}
          <button onClick={() => fileRef.current?.click()} disabled={busy}
            className="snap-start flex-none w-[78%] sm:w-[46%] lg:w-[31%] aspect-[4/5] border border-dashed hairline rounded-sm grid place-items-center text-espresso-soft hover:text-espresso">
            <span className="text-center px-6"><span className="script text-5xl block">{busy ? "Adding…" : "Add photos"}</span><span className="text-sm block mt-2">Dresses, flowers, tables, light — anything that feels like your day.</span></span>
          </button>
        </div>
        {v.photos.length === 0 && <Empty>No inspiration photos yet. Your photos stay private to your BUK.</Empty>}
        {err && <p role="alert" className="text-sm text-rose mt-2">{err}</p>}
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={async (e) => {
          const files = [...(e.target.files || [])]; e.target.value = "";
          if (!files.length) return;
          setBusy(true); setErr("");
          try {
            const srcs: string[] = [];
            for (const f of files.slice(0, 12)) srcs.push(await photoToDataURL(f, 1000, 0.8));
            update(`Added ${srcs.length} photo${srcs.length > 1 ? "s" : ""} to your vision`, (d) => { d.vision.photos.push(...srcs.map((src) => ({ id: uid(), src }))); });
            if (files.length > 12) setErr("Added the first 12 photos — add more in another batch.");
          } catch (x) { setErr(x instanceof Error ? x.message : "A photo couldn't be added."); }
          setBusy(false);
        }} />
      </section>
    </Page>
  );
}
