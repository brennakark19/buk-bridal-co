"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { Page, Empty, Panel } from "@/components/planner/Shell";
import { fmtDate, fmtTime } from "@/lib/derive";
import { progress, type Task } from "@/lib/tasks";
import { uid } from "@/lib/model";

type S = "todo" | "waiting" | "done";
const statusOf = (t: Task): S => (t.done ? "done" : t.waiting ? "waiting" : "todo");
const LABEL: Record<S, string> = { todo: "To do", waiting: "Waiting", done: "Done" };
const NEXT: Record<S, S> = { todo: "waiting", waiting: "done", done: "todo" };
const monthLabel = (iso?: string) => (iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Anytime");

export default function Timeline() {
  const { data, update } = usePlanner();
  const [hide, setHide] = useState(false);
  const [f, setF] = useState({ title: "", due: "", notes: "" });
  if (!data) return null;
  const p = progress(data.tasks);
  const list = [...data.tasks].sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999")).filter((t) => !hide || !t.done);
  const today = new Date().toISOString().slice(0, 10);
  const set = (id: string, s: string, fn: (t: Task) => void) => update(s, (d) => fn(d.tasks.find((x) => x.id === id)!));

  return (
    <Page eyebrow="Step by step" title="Timeline"
      lead={`${p.done} of ${p.total} steps done, from now to the week of.`}
      actions={<label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-blue-ink w-4 h-4" checked={hide} onChange={(e) => setHide(e.target.checked)} />Hide finished</label>}>
      {list.length === 0 && <Empty>{hide ? "Everything is finished!" : "No steps yet — add your first below."}</Empty>}
      <ul className="border-t hairline">
        {list.map((t) => {
          const s = statusOf(t);
          const overdue = s !== "done" && t.due && t.due < today;
          return (
            <li key={t.id} className="py-6 border-b hairline grid grid-cols-1 md:grid-cols-[10rem_1fr_9rem] gap-x-6 gap-y-2 items-start group">
              <div>
                <p className={`p-num text-2xl ${overdue ? "!text-rose" : ""}`}>{monthLabel(t.due)}</p>
                <input type="date" aria-label={`Due date for ${t.title}`} className="p-input text-xs text-espresso-soft !w-auto" value={t.due || ""} onChange={(e) => set(t.id, `“${t.title}” date changed`, (x) => { x.due = e.target.value || undefined; })} />
              </div>
              <div className="min-w-0">
                <input className={`p-input text-lg font-medium ${s === "done" ? "line-through opacity-70" : ""}`} aria-label="Step" defaultValue={t.title}
                  onBlur={(e) => e.target.value.trim() && e.target.value !== t.title && set(t.id, `Renamed to “${e.target.value}”`, (x) => { x.title = e.target.value.trim(); })} />
                <input className="p-input text-sm text-espresso-soft mt-1" aria-label="Notes" placeholder="Add a note" defaultValue={t.notes}
                  onBlur={(e) => e.target.value !== (t.notes || "") && set(t.id, `Note on “${t.title}”`, (x) => { x.notes = e.target.value; })} />
                <button className="text-xs underline text-espresso-soft opacity-0 group-hover:opacity-100 focus:opacity-100 mt-1" onClick={() => update(`Deleted “${t.title}”`, (d) => {
                  d.tasks = d.tasks.filter((x) => x.id !== t.id);
                  d.tasks.forEach((x) => { if (x.dependsOn) x.dependsOn = x.dependsOn.filter((i) => i !== t.id); });
                })}>Delete</button>
              </div>
              <button className="p-status justify-self-start md:justify-self-end" data-s={s} aria-label={`${t.title}: ${LABEL[s]}. Change status`}
                onClick={() => set(t.id, `“${t.title}” → ${LABEL[NEXT[s]]}`, (x) => { const n = NEXT[s]; x.done = n === "done"; x.waiting = n === "waiting"; })}>{LABEL[s]}</button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-espresso-soft mt-3">Tap a status to move it along: To do → Waiting → Done.</p>

      <form className="sheet p-5 mt-10 grid sm:grid-cols-[1fr_1fr_10rem_auto] gap-3 items-end" onSubmit={(e) => {
        e.preventDefault();
        if (!f.title.trim()) return;
        update(`Added “${f.title.trim()}”`, (d) => { d.tasks.push({ id: uid(), title: f.title.trim(), notes: f.notes.trim() || undefined, due: f.due || undefined, done: false }); });
        setF({ title: "", due: "", notes: "" });
      }}>
        <label className="text-xs">Step<input className="field mt-1" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Book the florist" required /></label>
        <label className="text-xs">Note<input className="field mt-1" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></label>
        <label className="text-xs">By<input type="date" className="field mt-1" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></label>
        <button className="btn btn-dark">Add step</button>
      </form>
      <div className="mt-12 max-w-xl"><Appointments /></div>
    </Page>
  );
}

function Appointments() {
  const { data, update } = usePlanner();
  const [f, setF] = useState({ title: "", date: "", time: "", where: "" });
  const list = [...data!.appointments].sort((a, b) => (a.date < b.date ? -1 : 1));
  return (
    <Panel title="Appointments">
      {list.length ? <ul className="space-y-2 text-sm">{list.map((a) => (
        <li key={a.id} className="flex justify-between gap-2 border-t hairline pt-2">
          <span>{a.title}<span className="block text-xs text-espresso-soft">{fmtDate(a.date, { weekday: "short", month: "short", day: "numeric" })}{a.time ? ` · ${fmtTime(a.time)}` : ""}{a.where ? ` · ${a.where}` : ""}</span></span>
          <button className="text-xs underline text-rose" onClick={() => update(`Removed appointment ${a.title}`, (d) => { d.appointments = d.appointments.filter((x) => x.id !== a.id); })}>Remove</button>
        </li>
      ))}</ul> : <Empty>No appointments yet.</Empty>}
      <form className="mt-4 space-y-2" onSubmit={(e) => {
        e.preventDefault();
        if (!f.title.trim() || !f.date) return;
        update(`Added appointment ${f.title.trim()}`, (d) => { d.appointments.push({ id: uid(), title: f.title.trim(), date: f.date, time: f.time || undefined, where: f.where.trim() || undefined }); });
        setF({ title: "", date: "", time: "", where: "" });
      }}>
        <input className="field" aria-label="Appointment" placeholder="Appointment" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required />
        <div className="grid grid-cols-2 gap-2"><input className="field" type="date" aria-label="Date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /><input className="field" type="time" aria-label="Time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></div>
        <input className="field" aria-label="Where" placeholder="Where" value={f.where} onChange={(e) => setF({ ...f, where: e.target.value })} />
        <button className="btn btn-ghost w-full !py-2">Add appointment</button>
      </form>
    </Panel>
  );
}
