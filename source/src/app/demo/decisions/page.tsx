"use client";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { PageTitle, Panel, Empty } from "@/components/planner/Shell";
import { openDecisions, whatAmIForgetting } from "@/lib/tasks";
import { snapshot, fmtDate } from "@/lib/derive";
import { uid } from "@/lib/model";

export default function Decisions() {
  const { data, update } = usePlanner();
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState("");
  const [by, setBy] = useState("");
  if (!data) return null;
  const today = new Date();
  const open = openDecisions(data.decisions, today);
  const made = data.decisions.filter((d) => d.decided);
  const reminders = whatAmIForgetting(snapshot(data), today);

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14">
      <PageTitle eyebrow="Decide, then let it go" title="Decisions" />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          <Panel title="Waiting on you">
            {open.length === 0 ? <Empty>No open decisions.</Empty> : (
              <ul className="space-y-4">{open.map((d) => (
                <li key={d.id} className="border-t hairline pt-3">
                  <div className="flex justify-between gap-3"><p className="display text-xl">{d.question}</p>{d.decideBy && <span className={`text-xs ${d.overdue ? "text-rose" : "text-espresso-soft"}`}>{d.overdue ? "Past" : "By"} {fmtDate(d.decideBy)}</span>}</div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(d.options || []).map((o) => (
                      <button key={o} className="btn btn-ghost !py-1.5 !text-[.62rem]" onClick={() => update(`Decided: ${d.question} → ${o}`, (x) => { x.decisions.find((y) => y.id === d.id)!.decided = o; })}>{o}</button>
                    ))}
                  </div>
                  <textarea aria-label={`Notes on ${d.question}`} className="field mt-2 !text-xs min-h-12" placeholder="Notes, pros and cons…" defaultValue={d.notes}
                    onBlur={(e) => e.target.value !== (d.notes || "") && update(`Notes on “${d.question}”`, (x) => { x.decisions.find((y) => y.id === d.id)!.notes = e.target.value; })} />
                  <button className="text-xs underline text-rose" onClick={() => update(`Removed decision “${d.question}”`, (x) => { x.decisions = x.decisions.filter((y) => y.id !== d.id); })}>Remove</button>
                </li>
              ))}</ul>
            )}
            <form className="mt-6 pt-4 border-t hairline grid sm:grid-cols-[1fr_1fr_9rem_auto] gap-2" onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) return;
              update(`New decision: ${q.trim()}`, (x) => { x.decisions.push({ id: uid(), question: q.trim(), options: opts.split(",").map((s) => s.trim()).filter(Boolean), decideBy: by || undefined }); });
              setQ(""); setOpts(""); setBy("");
            }}>
              <input className="field" aria-label="Question" placeholder="What needs deciding?" value={q} onChange={(e) => setQ(e.target.value)} required />
              <input className="field" aria-label="Options, comma separated" placeholder="Options, comma separated" value={opts} onChange={(e) => setOpts(e.target.value)} />
              <input className="field" type="date" aria-label="Decide by" value={by} onChange={(e) => setBy(e.target.value)} />
              <button className="btn btn-dark !py-2.5">Add</button>
            </form>
          </Panel>
          <Panel title="Decided">
            {made.length === 0 ? <Empty>Your decisions will be kept here.</Empty> : (
              <ul className="space-y-2 text-sm">{made.map((d) => (
                <li key={d.id} className="flex justify-between gap-3 border-t hairline pt-2"><span>{d.question} <strong className="font-medium">→ {d.decided}</strong></span>
                  <button className="text-xs underline" onClick={() => update(`Reopened “${d.question}”`, (x) => { delete x.decisions.find((y) => y.id === d.id)!.decided; })}>Reopen</button></li>
              ))}</ul>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="What am I forgetting?">
            <p className="text-xs text-espresso-soft mb-3">These are simple, transparent rules checked against your plan — each one says why it appeared.</p>
            {reminders.length === 0 ? <Empty>Nothing obvious is missing.</Empty> : (
              <ul className="space-y-3">{reminders.map((r) => (
                <li key={r.id} className={`p-3 bg-ivory border-l-2 text-sm ${r.severity === "important" ? "border-rose" : "border-blue-deep"}`}>
                  <p>{r.text}</p><p className="text-xs text-espresso-soft mt-1">{r.because}</p>
                  {r.id === "license" && <button className="text-xs underline mt-1" onClick={() => update("Added marriage license task", (x) => { x.tasks.push({ id: uid(), title: "Get marriage license", done: false, category: "Legal" }); })}>Add the task</button>}
                </li>
              ))}</ul>
            )}
          </Panel>
          <Panel title="About your plan">
            {([["outdoorElements", "Some of our plans are outdoors"], ["hasRainPlan", "We have a weather backup plan"], ["hasDayOfTimeline", "Our day-of timeline is written"]] as const).map(([k, label]) => (
              <label key={k} className="flex gap-2 items-center text-sm py-1"><input type="checkbox" className="accent-blue-ink" checked={data.flags[k]} onChange={(e) => update(`${label}: ${e.target.checked ? "yes" : "no"}`, (x) => { x.flags[k] = e.target.checked; })} />{label}</label>
            ))}
          </Panel>
        </div>
      </div>
    </div>
  );
}
