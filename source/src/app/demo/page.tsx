"use client";
import Link from "next/link";
import { useState } from "react";
import { usePlanner } from "@/lib/store";
import { PageTitle, Panel, Empty, Stat } from "@/components/planner/Shell";
import { WIDGETS, type WidgetId, type WidgetPref, type WeddingData } from "@/lib/model";
import { summary, snapshot, daysUntil, fmtDate, fmtTime } from "@/lib/derive";
import { formatMoney, paymentsDue } from "@/lib/finance";
import { bucketTasks, progress, openDecisions, whatAmIForgetting } from "@/lib/tasks";
import { capacitySummary } from "@/lib/guests";

const LABEL: Record<WidgetId, string> = {
  greeting: "Countdown", progress: "Planning progress", appointments: "Upcoming appointments", tasks: "This week",
  payments: "Payments due", budget: "Budget", rsvp: "RSVPs & capacity", decisions: "Decisions needed",
  vendors: "Vendor bookings", forgetting: "What am I forgetting?", activity: "Recent activity", quick: "Quick access",
};
const WIDE: WidgetId[] = ["greeting", "tasks", "forgetting"];

export default function Headquarters() {
  const { data, update } = usePlanner();
  const [editing, setEditing] = useState(false);
  const [dragId, setDragId] = useState<WidgetId | null>(null);
  if (!data) return null;

  // Keep layout complete if new widgets were added in an update.
  const layout: WidgetPref[] = [...data.dashboard, ...WIDGETS.filter((w) => !data.dashboard.some((d) => d.id === w)).map((id) => ({ id }))];
  const visible = layout.filter((w) => editing || !w.hidden);

  const move = (id: WidgetId, to: number) =>
    update(`Moved “${LABEL[id]}” widget`, (d) => {
      const arr = [...layout];
      const from = arr.findIndex((w) => w.id === id);
      const [item] = arr.splice(from, 1);
      arr.splice(Math.max(0, Math.min(arr.length, to)), 0, item);
      d.dashboard = arr;
    });
  const toggle = (id: WidgetId) =>
    update(`${layout.find((w) => w.id === id)?.hidden ? "Showed" : "Hid"} “${LABEL[id]}” widget`, (d) => {
      d.dashboard = layout.map((w) => (w.id === id ? { ...w, hidden: !w.hidden } : w));
    });

  return (
    <>
      <PageTitle eyebrow={data.demo ? "Fictional demo · Headquarters" : "Headquarters"} title={`${data.couple.partner1} & ${data.couple.partner2}`}>
        <button className="btn btn-ghost !py-2" onClick={() => setEditing(!editing)} aria-pressed={editing}>
          {editing ? "Done arranging" : "Arrange widgets"}
        </button>
      </PageTitle>
      {editing && <p className="mb-4 text-sm text-espresso-soft">Drag widgets, or use the arrows. Hidden widgets stay here so you can bring them back.</p>}

      <div className="grid md:grid-cols-2 gap-5">
        {visible.map((w) => {
          const idx = layout.findIndex((x) => x.id === w.id);
          return (
            <div key={w.id}
              className={`${WIDE.includes(w.id) ? "md:col-span-2" : ""} ${w.hidden ? "opacity-45" : ""} ${editing ? "outline-dashed outline-1 outline-espresso-soft/40 cursor-move" : ""}`}
              draggable={editing}
              onDragStart={() => setDragId(w.id)}
              onDragOver={(e) => editing && e.preventDefault()}
              onDrop={() => { if (dragId && dragId !== w.id) move(dragId, idx); setDragId(null); }}>
              {editing && (
                <div className="flex justify-between items-center bg-blue/50 px-3 py-1.5 text-xs">
                  <span className="eyebrow !text-[.6rem]">{LABEL[w.id]}</span>
                  <span className="flex gap-1">
                    <button aria-label={`Move ${LABEL[w.id]} up`} className="px-2" onClick={() => move(w.id, idx - 1)} disabled={idx === 0}>↑</button>
                    <button aria-label={`Move ${LABEL[w.id]} down`} className="px-2" onClick={() => move(w.id, idx + 1)} disabled={idx === layout.length - 1}>↓</button>
                    <button className="px-2 underline" onClick={() => toggle(w.id)}>{w.hidden ? "Show" : "Hide"}</button>
                  </span>
                </div>
              )}
              <Widget id={w.id} data={data} />
            </div>
          );
        })}
      </div>
    </>
  );
}

function Widget({ id, data }: { id: WidgetId; data: WeddingData }) {
  const { update } = usePlanner();
  const today = new Date();
  switch (id) {
    case "greeting": {
      const days = daysUntil(data.date);
      return (
        <section className="sheet p-8 relative overflow-hidden" aria-label="Countdown">
          <div className="stripes-thin h-1.5 absolute top-0 inset-x-0" aria-hidden />
          <div className="flex flex-wrap items-center gap-8">
            <div className="seal w-20 h-20 text-2xl shrink-0">{data.couple.monogram || data.couple.partner1[0] + "&" + data.couple.partner2[0]}</div>
            <div className="flex-1 min-w-[12rem]">
              <p className="script text-4xl">{greeting()}, {data.couple.partner1}</p>
              <p className="text-espresso-soft mt-1">{data.date ? fmtDate(data.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "No date yet"}{data.venue ? ` · ${data.venue}` : ""}</p>
            </div>
            {days !== null && <div className="text-center"><p className="display text-6xl leading-none">{Math.max(days, 0)}</p><p className="eyebrow mt-3">days to go</p></div>}
          </div>
        </section>
      );
    }
    case "progress": {
      const p = progress(data.tasks);
      const booked = data.vendors.filter((v) => v.stage === "booked").length;
      return (
        <Panel title="Planning progress">
          <div className="h-2 bg-line rounded-full" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Checklist complete">
            <div className="h-2 bg-blue-deep rounded-full" style={{ width: `${p.pct}%` }} />
          </div>
          <div className="grid grid-cols-3 gap-4 mt-5">
            <Stat value={`${p.pct}%`} label="checklist" />
            <Stat value={`${p.done}/${p.total}`} label="tasks done" />
            <Stat value={booked} label="vendors booked" />
          </div>
        </Panel>
      );
    }
    case "appointments": {
      const upcoming = data.appointments.filter((a) => (daysUntil(a.date) ?? -1) >= 0).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 4);
      return (
        <Panel title="Upcoming appointments">
          {upcoming.length ? (
            <ul className="divide-y hairline">{upcoming.map((a) => (
              <li key={a.id} className="py-2.5 flex justify-between gap-4 text-sm"><span>{a.title}{a.where && <span className="text-espresso-soft"> · {a.where}</span>}</span><span className="text-espresso-soft whitespace-nowrap">{fmtDate(a.date, { weekday: "short", month: "short", day: "numeric" })}{a.time ? ` · ${fmtTime(a.time)}` : ""}</span></li>
            ))}</ul>
          ) : <Empty>Nothing scheduled. Add appointments from the checklist page.</Empty>}
        </Panel>
      );
    }
    case "tasks": {
      const b = bucketTasks(data.tasks, today);
      const rows = [...b.overdue.map((t) => ({ t, overdue: true })), ...b.thisWeek.map((t) => ({ t, overdue: false }))];
      return (
        <Panel title="This week" action={<Link href="/demo/checklist" className="eyebrow underline">Checklist</Link>}>
          {rows.length ? (
            <ul className="divide-y hairline">{rows.map(({ t, overdue }) => (
              <li key={t.id} className="py-2.5 flex items-center gap-3 text-sm">
                <input type="checkbox" className="accent-blue-ink w-4 h-4" aria-label={`Mark “${t.title}” done`} checked={t.done}
                  onChange={() => update(`Completed “${t.title}”`, (d) => { d.tasks.find((x) => x.id === t.id)!.done = true; })} />
                <span className="flex-1">{t.title}</span>
                <span className={overdue ? "text-rose" : "text-espresso-soft"}>{overdue ? `Overdue · ${fmtDate(t.due)}` : fmtDate(t.due, { weekday: "short" })}</span>
              </li>
            ))}</ul>
          ) : <Empty>Nothing due this week. Enjoy it.</Empty>}
        </Panel>
      );
    }
    case "payments": {
      const due = paymentsDue(data.finance.lines, today, 30);
      return (
        <Panel title="Payments due" action={<Link href="/demo/budget" className="eyebrow underline">Budget</Link>}>
          {due.length ? (
            <ul className="divide-y hairline">{due.map(({ line, payment, overdue }) => (
              <li key={payment.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <span>{line}<br /><span className={overdue ? "text-rose text-xs" : "text-espresso-soft text-xs"}>{overdue ? "Overdue · " : "Due "}{fmtDate(payment.due)}</span></span>
                <span className="text-right">{formatMoney(payment.amount)}<br />
                  <button className="text-xs underline" onClick={() => update(`Marked ${formatMoney(payment.amount)} to ${line} paid`, (d) => {
                    for (const l of d.finance.lines) for (const p of l.payments || []) if (p.id === payment.id) p.paidOn = new Date().toISOString().slice(0, 10);
                  })}>Mark paid</button></span>
              </li>
            ))}</ul>
          ) : <Empty>No payments due in the next 30 days.</Empty>}
        </Panel>
      );
    }
    case "budget": {
      const s = summary(data);
      return (
        <Panel title="Budget">
          <div className="grid grid-cols-2 gap-4">
            <Stat value={formatMoney(data.finance.budgetTarget)} label="total budget" />
            <Stat value={formatMoney(s.headroom)} label={s.overBudget ? "over budget" : "left to allocate"} tone={s.overBudget ? "warn" : undefined} />
            <Stat value={formatMoney(s.paid)} label="paid so far" />
            <Stat value={formatMoney(s.remainingToPay)} label="still to pay" />
          </div>
          <p className="text-xs text-espresso-soft mt-4">Includes tax, gratuity and fees. {formatMoney(s.emergencyFund)} kept as a cushion for surprises.</p>
        </Panel>
      );
    }
    case "rsvp": {
      const c = capacitySummary(data.guests, data.capacity || 0, data.assumptions);
      return (
        <Panel title="RSVPs & capacity" action={<Link href="/demo/guests" className="eyebrow underline">Guests</Link>}>
          <div className="grid grid-cols-3 gap-4">
            <Stat value={c.confirmed} label="attending" />
            <Stat value={c.pending} label="awaiting reply" />
            <Stat value={data.capacity || "—"} label="venue capacity" />
          </div>
          <p className="text-sm mt-4">Estimated attendance <strong>{c.estimatedAttendance}</strong> <span className="text-espresso-soft text-xs">(estimate from your assumptions — not confirmed)</span></p>
          {c.warnings.map((w) => <p key={w} className="text-sm text-rose mt-2">{w}</p>)}
        </Panel>
      );
    }
    case "decisions": {
      const open = openDecisions(data.decisions, today).slice(0, 4);
      return (
        <Panel title="Decisions needed" action={<Link href="/demo/decisions" className="eyebrow underline">All</Link>}>
          {open.length ? <ul className="divide-y hairline">{open.map((d) => (
            <li key={d.id} className="py-2.5 flex justify-between gap-3 text-sm"><span>{d.question}</span><span className={d.overdue ? "text-rose" : "text-espresso-soft"}>{d.decideBy ? `by ${fmtDate(d.decideBy)}` : ""}</span></li>
          ))}</ul> : <Empty>No open decisions.</Empty>}
        </Panel>
      );
    }
    case "vendors": {
      const cats = [...new Set(data.vendors.map((v) => v.category))];
      return (
        <Panel title="Vendor bookings" action={<Link href="/demo/vendors" className="eyebrow underline">Vendors</Link>}>
          {cats.length ? <ul className="space-y-2 text-sm">{cats.map((c) => {
            const vs = data.vendors.filter((v) => v.category === c);
            const booked = vs.find((v) => v.stage === "booked");
            return <li key={c} className="flex justify-between"><span>{c}</span><span className={booked ? "" : "text-espresso-soft"}>{booked ? `✓ ${booked.name}` : `${vs.length} option${vs.length > 1 ? "s" : ""}`}</span></li>;
          })}</ul> : <Empty>No vendors yet.</Empty>}
        </Panel>
      );
    }
    case "forgetting": {
      const r = whatAmIForgetting(snapshot(data), today).slice(0, 6);
      return (
        <Panel title="What am I forgetting?" action={<Link href="/demo/decisions" className="eyebrow underline">See all</Link>}>
          {r.length ? <ul className="grid md:grid-cols-2 gap-3">{r.map((x) => (
            <li key={x.id} className={`p-3 border-l-2 text-sm ${x.severity === "important" ? "border-rose" : "border-blue-deep"} bg-ivory`}>
              <p>{x.text}</p><p className="text-xs text-espresso-soft mt-1">{x.because}</p>
            </li>
          ))}</ul> : <Empty>Nothing obvious is missing right now.</Empty>}
        </Panel>
      );
    }
    case "activity":
      return (
        <Panel title="Recent activity">
          {data.activity.length ? <ul className="space-y-2 text-sm">{data.activity.slice(0, 6).map((a, i) => (
            <li key={i} className="flex justify-between gap-3"><span>{a.text}</span><time className="text-espresso-soft text-xs whitespace-nowrap" dateTime={a.at}>{ago(a.at)}</time></li>
          ))}</ul> : <Empty>Changes you make will appear here.</Empty>}
        </Panel>
      );
    case "quick":
      return (
        <Panel title="Quick access">
          <div className="grid grid-cols-2 gap-2">
            {[["/demo/guests#add", "Add a guest"], ["/demo/budget#simulator", "Try a budget change"], ["/demo/checklist#add", "Add a task"], ["/demo/vendors#add", "Add a vendor"]].map(([h, l]) => (
              <Link key={h} href={h} className="btn btn-ghost !text-[.62rem] !px-2">{l}</Link>
            ))}
          </div>
        </Panel>
      );
  }
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}
