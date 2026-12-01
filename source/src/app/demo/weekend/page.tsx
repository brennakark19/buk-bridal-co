"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { Page, Empty } from "@/components/planner/Shell";
import { fmtDate, fmtTime } from "@/lib/derive";
import { uid, type WeekendEvent } from "@/lib/model";

export default function Weekend() {
  const { data, update } = usePlanner();
  const [f, setF] = useState({ date: "", time: "", title: "", where: "" });
  if (!data) return null;
  // Group by date, in order.
  const days = [...new Set(data.weekend.map((e) => e.date || e.day))].sort();
  const byDay = days.map((d) => ({ key: d, events: data.weekend.filter((e) => (e.date || e.day) === d).sort((a, b) => (a.time || "").localeCompare(b.time || "")) }));
  const set = (id: string, s: string, fn: (e: WeekendEvent) => void) => update(s, (d) => fn(d.weekend.find((x) => x.id === id)!));

  return (
    <Page eyebrow="Your wedding weekend" title="The weekend" lead="Every event from the rehearsal to the farewell brunch. Your guest website's schedule can be built from this.">
      {byDay.length === 0 && <Empty>No events yet — add your first one below.</Empty>}
      <div className={`grid gap-10 ${byDay.length >= 3 ? "lg:grid-cols-3" : byDay.length === 2 ? "lg:grid-cols-2" : ""}`}>
        {byDay.map(({ key, events }) => {
          const isDate = /^\d{4}-\d{2}-\d{2}$/.test(key);
          const isWedding = key === data.date;
          return (
            <section key={key} aria-label={isDate ? fmtDate(key, { weekday: "long" }) : key}>
              <div className={`flex items-baseline justify-between pb-3 border-b ${isWedding ? "border-[var(--p-accent)]" : "hairline"}`}>
                <h2 className="display text-3xl" style={isWedding ? { color: "var(--p-accent)" } : undefined}>{isDate ? fmtDate(key, { weekday: "long" }) : key}</h2>
                {isDate && <span className="text-sm text-espresso-soft">{fmtDate(key, { weekday: "short", month: "short", day: "numeric" })}</span>}
              </div>
              <ul>
                {events.map((e) => (
                  <li key={e.id} className="py-5 border-b hairline grid grid-cols-[6.5rem_1fr] gap-4 group">
                    <p className="p-num text-xl pt-0.5 whitespace-nowrap">{e.time ? fmtTime(e.time) : "—"}</p>
                    <div>
                      <input className="p-input font-medium text-lg" aria-label="Event" defaultValue={e.title} onBlur={(ev) => ev.target.value.trim() && ev.target.value !== e.title && set(e.id, `Renamed to ${ev.target.value}`, (x) => { x.title = ev.target.value.trim(); })} />
                      <input className="p-input text-sm text-espresso-soft mt-1" aria-label="Where" placeholder="Where" defaultValue={e.where} onBlur={(ev) => ev.target.value !== (e.where || "") && set(e.id, `${e.title}: place updated`, (x) => { x.where = ev.target.value; })} />
                      <p className="text-xs text-espresso-soft mt-1 flex gap-3 items-center opacity-70 group-hover:opacity-100 focus-within:opacity-100"><input type="time" aria-label={`Time for ${e.title}`} className="p-input !w-auto text-xs" value={e.time || ""} onChange={(ev) => set(e.id, `${e.title}: time changed`, (x) => { x.time = ev.target.value; })} />
                        <button className="underline opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => update(`Removed ${e.title}`, (d) => { d.weekend = d.weekend.filter((x) => x.id !== e.id); })}>Remove</button></p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <form className="sheet p-5 mt-12 grid sm:grid-cols-[10rem_8rem_1fr_1fr_auto] gap-3 items-end" onSubmit={(e) => {
        e.preventDefault();
        if (!f.title.trim() || !f.date) return;
        update(`Added ${f.title.trim()} to the weekend`, (d) => { d.weekend.push({ id: uid(), day: fmtDate(f.date, { weekday: "long" }), date: f.date, time: f.time || undefined, title: f.title.trim(), where: f.where.trim() || undefined }); });
        setF({ ...f, time: "", title: "", where: "" });
      }}>
        <label className="text-xs">Day<input type="date" className="field mt-1" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></label>
        <label className="text-xs">Time<input type="time" className="field mt-1" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        <label className="text-xs">Event<input className="field mt-1" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Welcome bonfire" required /></label>
        <label className="text-xs">Where<input className="field mt-1" value={f.where} onChange={(e) => setF({ ...f, where: e.target.value })} /></label>
        <button className="btn btn-dark">Add event</button>
      </form>
    </Page>
  );
}
