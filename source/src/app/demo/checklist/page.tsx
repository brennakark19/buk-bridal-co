"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { PageTitle, Panel, Empty } from "@/components/planner/Shell";
import { TextInput } from "@/components/planner/inputs";
import { bucketTasks, blocked, findCycle, proposeShift, progress, type Task } from "@/lib/tasks";
import { fmtDate, fmtTime } from "@/lib/derive";
import { uid } from "@/lib/model";

export default function Checklist() {
  const { data, update } = usePlanner();
  const [shift, setShift] = useState<{ id: string; due: string; proposals: ReturnType<typeof proposeShift> } | null>(null);
  if (!data) return null;
  const b = bucketTasks(data.tasks, new Date());
  const blockedIds = new Map(blocked(data.tasks).map((x) => [x.task.id, x.waitingOn]));
  const p = progress(data.tasks);

  const changeDue = (t: Task, due: string) => {
    if (!due) return update(`Cleared due date for “${t.title}”`, (d) => { delete d.tasks.find((x) => x.id === t.id)!.due; });
    const proposals = proposeShift(data.tasks, t.id, due);
    if (proposals.length) setShift({ id: t.id, due, proposals });
    else update(`“${t.title}” due ${fmtDate(due)}`, (d) => { d.tasks.find((x) => x.id === t.id)!.due = due; });
  };

  const Row = ({ t, tone }: { t: Task; tone?: "overdue" }) => {
    const waiting = blockedIds.get(t.id);
    return (
      <li className="py-3 border-t hairline grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] gap-x-3 gap-y-1 items-start">
        <input type="checkbox" className="accent-blue-ink w-4 h-4 mt-1.5" aria-label={`Done: ${t.title}`} checked={t.done}
          onChange={(e) => update(`${e.target.checked ? "Completed" : "Reopened"} “${t.title}”`, (d) => { d.tasks.find((x) => x.id === t.id)!.done = e.target.checked; })} />
        <div className="min-w-0">
          <TextInput label="Task" value={t.title} required className={`!border-transparent !bg-transparent !px-0 ${t.done ? "line-through text-espresso-soft" : ""}`} onCommit={(v) => update(`Renamed task to “${v}”`, (d) => { d.tasks.find((x) => x.id === t.id)!.title = v; })} />
          <p className="text-xs text-espresso-soft">
            {t.category}{t.owner ? ` · ${t.owner}` : ""}
            {waiting?.length ? <span className="text-rose"> · waiting on {waiting.map((w) => `“${w.title}”`).join(", ")}</span> : null}
          </p>
          <details className="text-xs mt-1">
            <summary className="cursor-pointer underline">Depends on</summary>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
              {data.tasks.filter((x) => x.id !== t.id).map((x) => (
                <label key={x.id} className="flex gap-1 items-center">
                  <input type="checkbox" className="accent-blue-ink" checked={!!t.dependsOn?.includes(x.id)} onChange={(e) => {
                    const next = e.target.checked ? [...(t.dependsOn || []), x.id] : (t.dependsOn || []).filter((i) => i !== x.id);
                    const test = data.tasks.map((y) => (y.id === t.id ? { ...y, dependsOn: next } : y));
                    if (findCycle(test)) return alertCycle();
                    update(`“${t.title}” dependencies updated`, (d) => { d.tasks.find((y) => y.id === t.id)!.dependsOn = next; });
                  }} />{x.title}
                </label>
              ))}
            </div>
          </details>
        </div>
        <div className="col-start-2 sm:col-start-auto flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1">
          <input type="date" aria-label={`Due date for ${t.title}`} className={`field !w-auto !py-1 !text-xs ${tone === "overdue" ? "!border-rose" : ""}`} value={t.due || ""} onChange={(e) => changeDue(t, e.target.value)} />
          <button className="text-xs underline text-rose" onClick={() => update(`Deleted “${t.title}”`, (d) => {
            d.tasks = d.tasks.filter((x) => x.id !== t.id);
            d.tasks.forEach((x) => { if (x.dependsOn) x.dependsOn = x.dependsOn.filter((i) => i !== t.id); });
          })}>Delete</button>
        </div>
      </li>
    );
  };

  return (
    <>
      <PageTitle eyebrow="Checklist" title="What's next">
        <p className="text-sm">{p.done} of {p.total} done · {p.pct}%</p>
      </PageTitle>

      {shift && (
        <div role="dialog" aria-label="Move dependent tasks" className="sheet p-5 mb-6 border-espresso">
          <p className="text-sm">Moving this task to {fmtDate(shift.due)} affects tasks that depend on it:</p>
          <ul className="text-sm my-3 list-disc pl-5">{shift.proposals.map((x) => <li key={x.id}>{x.title}: {x.from === "(none)" ? "no date" : fmtDate(x.from)} → {fmtDate(x.to)}</li>)}</ul>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-dark !py-2" onClick={() => { update(`Moved a task and ${shift.proposals.length} dependent(s)`, (d) => { d.tasks.find((x) => x.id === shift.id)!.due = shift.due; for (const pr of shift.proposals) d.tasks.find((x) => x.id === pr.id)!.due = pr.to; }); setShift(null); }}>Move all</button>
            <button className="btn btn-ghost !py-2" onClick={() => { update("Moved one task only", (d) => { d.tasks.find((x) => x.id === shift.id)!.due = shift.due; }); setShift(null); }}>Only this task</button>
            <button className="btn btn-ghost !py-2" onClick={() => setShift(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">
          <Panel title="Overdue">{b.overdue.length ? <ul>{b.overdue.map((t) => <Row key={t.id} t={t} tone="overdue" />)}</ul> : <Empty>Nothing overdue.</Empty>}</Panel>
          <Panel title="This week">{b.thisWeek.length ? <ul>{b.thisWeek.map((t) => <Row key={t.id} t={t} />)}</ul> : <Empty>Nothing due in the next 7 days.</Empty>}</Panel>
          <Panel title="Coming up">{b.later.length + b.undated.length ? <ul>{[...b.later, ...b.undated].map((t) => <Row key={t.id} t={t} />)}</ul> : <Empty>No upcoming tasks.</Empty>}<AddTask /></Panel>
          <Panel title="Done">{b.done.length ? <ul>{b.done.map((t) => <Row key={t.id} t={t} />)}</ul> : <Empty>Completed tasks land here.</Empty>}</Panel>
        </div>
        <Appointments />
      </div>
    </>
  );
}

function alertCycle() {
  alert("That would create a loop (each task waiting on the other), so it wasn't added.");
}

function AddTask() {
  const { update } = usePlanner();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [category, setCategory] = useState("");
  return (
    <form id="add" className="mt-4 pt-4 border-t hairline grid sm:grid-cols-[1fr_9rem_9rem_auto] gap-2" onSubmit={(e) => {
      e.preventDefault();
      if (!title.trim()) return;
      update(`Added task “${title.trim()}”`, (d) => { d.tasks.push({ id: uid(), title: title.trim(), due: due || undefined, category: category.trim() || undefined, done: false }); });
      setTitle(""); setDue("");
    }}>
      <input className="field" aria-label="New task" placeholder="New task" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <input className="field" aria-label="Category" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
      <input className="field" type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} />
      <button className="btn btn-dark !py-2.5">Add</button>
    </form>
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
