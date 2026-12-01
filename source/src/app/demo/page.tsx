"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePlanner } from "@/lib/store";
import { Panel, Empty, Stat } from "@/components/planner/Shell";
import { WIDGETS, familyName, type WidgetId, type WidgetPref, type WeddingData } from "@/lib/model";
import { photoToDataURL } from "@/lib/image";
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
  const visible = layout.filter((w) => w.id !== "greeting" && (editing || !w.hidden));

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
      <Hero data={data} />
      <Stats data={data} />
      {data.website.status !== "submitted" && (
        <div className="max-w-6xl mx-auto px-5 md:px-8 mt-10">
          <div className="sheet p-6 flex flex-wrap items-center justify-between gap-4">
            <div><p className="eyebrow">Next step</p><p className="display text-2xl mt-1">Tell us about your wedding website</p><p className="text-sm text-espresso-soft mt-1">Share your details and vision, and we&apos;ll build the website you send to your guests.</p></div>
            <Link href="/demo/website" className="btn btn-dark">Start the form</Link>
          </div>
        </div>
      )}
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div><p className="eyebrow">At a glance</p><h2 className="script text-5xl md:text-6xl mt-1">This week</h2></div>
        <button className="btn btn-ghost !py-2" onClick={() => setEditing(!editing)} aria-pressed={editing}>
          {editing ? "Done arranging" : "Arrange"}
        </button>
      </div>
      {editing && <p className="mb-4 text-sm text-espresso-soft">Drag sections, or use the arrows. Hidden sections stay here so you can bring them back.</p>}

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
        <Panel title="This week" action={<Link href="/demo/timeline" className="eyebrow underline">Timeline</Link>}>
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
            {[["/demo/guests#add", "Add a guest"], ["/demo/budget#simulator", "Try a budget change"], ["/demo/timeline", "Add a task"], ["/demo/vendors#add", "Add a vendor"]].map(([h, l]) => (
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

function Hero({ data }: { data: WeddingData }) {
  const { update } = usePlanner();
  const fileRef = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState("");
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start the live countdown on the visitor's clock
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const target = data.date ? new Date(data.date + "T16:00:00").getTime() : null;
  const left = target && now ? Math.max(0, target - now) : 0;
  const parts = [["days", Math.floor(left / 864e5)], ["hours", Math.floor(left / 36e5) % 24], ["minutes", Math.floor(left / 6e4) % 60], ["seconds", Math.floor(left / 1e3) % 60]] as const;
  const flakes = Array.from({ length: 28 }, (_, i) => ({ left: (i * 37) % 100, delay: (i * 1.7) % 12, dur: 9 + (i % 7), size: 2 + (i % 3) }));
  return (
    <section className="p-hero" aria-label="Wedding overview">
      {data.heroPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element -- couple's own uploaded photo (data URL)
        <img className="bg" src={data.heroPhoto} alt="" />
      ) : (
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, #6d6d6a, #2a2a28 70%)" }} aria-hidden>
          <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full opacity-40">
            <g fill="#1d1d1b">
              <path d="M0 600 V470 Q150 430 300 470 T600 460 T900 470 T1200 455 V600Z" opacity=".7" />
              <path d="M520 600 V300 L600 160 L680 300 V600Z" /><path d="M590 160 L600 90 L610 160Z" />
              <rect x="420" y="330" width="360" height="270" /><path d="M410 335 L600 240 L790 335Z" />
              <path d="M150 600 C150 520 170 460 200 420 C230 460 250 520 250 600Z" opacity=".8" />
              <path d="M960 600 C960 510 980 450 1010 400 C1040 450 1060 510 1060 600Z" opacity=".8" />
            </g>
          </svg>
        </div>
      )}
      <div className="shade" aria-hidden />
      {flakes.map((f, i) => <span key={i} className="flake" style={{ left: `${f.left}%`, animationDelay: `-${f.delay}s`, animationDuration: `${f.dur}s`, width: f.size, height: f.size }} aria-hidden />)}
      <div className="relative px-6 py-20">
        <p className="caps">Together with their families</p>
        <p className="names mt-4">{familyName(data)}</p>
        {data.date && <p className="caps mt-6">{fmtDate(data.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>}
        {(data.venue || data.city) && <p className="caps mt-4">{[data.city].filter(Boolean).join("")}</p>}
        <div className="mx-auto mt-8 h-px w-28 bg-white/50" />
        {target && now !== null && (
          <div className="mt-8 flex justify-center gap-6 sm:gap-12" role="timer" aria-label="Countdown to the wedding">
            {parts.map(([l, n]) => <div key={l}><p className="cd">{n}</p><p className="caps !text-[.62rem] mt-2">{l}</p></div>)}
          </div>
        )}
      </div>
      <div className="absolute bottom-4 right-4 flex gap-2 no-print">
        <button className="text-xs bg-black/40 hover:bg-black/60 rounded-full px-4 py-2" onClick={() => fileRef.current?.click()}>{data.heroPhoto ? "Change photo" : "Add your photo"}</button>
        {data.heroPhoto && <button className="text-xs bg-black/40 hover:bg-black/60 rounded-full px-4 py-2" onClick={() => update("Removed the cover photo", (d) => { delete d.heroPhoto; })}>Remove</button>}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = "";
          if (!f) return;
          try { const src = await photoToDataURL(f, 1800); update("Changed the cover photo", (d) => { d.heroPhoto = src; }); setErr(""); }
          catch (x) { setErr(x instanceof Error ? x.message : "That photo couldn't be used."); }
        }} />
      </div>
      {err && <p role="alert" className="absolute bottom-16 right-4 text-xs bg-black/60 rounded px-3 py-2">{err}</p>}
    </section>
  );
}

function Stats({ data }: { data: WeddingData }) {
  const s = summary(data);
  const p = progress(data.tasks);
  const people = data.guests.reduce((n, g) => n + 1 + (g.plusOneAllowed ? 1 : 0), 0);
  const booked = data.vendors.filter((v) => v.stage === "booked").length;
  const items: [string, string, string][] = [
    [formatMoney(s.projected), "projected budget", "/demo/budget"],
    [String(people), "guests on the list", "/demo/guests"],
    [`${p.done} of ${p.total}`, "timeline steps done", "/demo/timeline"],
    [`${booked} of ${data.vendors.length}`, "vendors booked", "/demo/vendors"],
  ];
  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 mt-12 grid grid-cols-2 md:grid-cols-4 border-t hairline">
      {items.map(([n, l, href], i) => (
        <Link key={l} href={href} className={`py-6 ${i % 2 ? "pl-5 border-l hairline" : "md:pl-0"} ${i >= 1 ? "md:pl-6 md:border-l" : ""} border-b md:border-b-0 hairline`}>
          <p className="p-num text-4xl md:text-5xl">{n}</p>
          <p className="eyebrow mt-2">{l}</p>
        </Link>
      ))}
    </div>
  );
}
