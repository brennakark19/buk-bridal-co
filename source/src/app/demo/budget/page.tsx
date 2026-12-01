"use client";
import { useMemo, useState } from "react";
import { usePlanner } from "@/lib/store";
import { PageTitle, Panel, Empty, Stat } from "@/components/planner/Shell";
import { MoneyInput, NumInput, TextInput, download } from "@/components/planner/inputs";
import { financeInput, fmtDate } from "@/lib/derive";
import {
  summarize, lineTotals, simulate, formatMoney,
  type BudgetLine, type Scenario, type Status,
} from "@/lib/finance";
import { uid } from "@/lib/model";

const STATUSES: Status[] = ["estimate", "quoted", "contracted", "paid"];

export default function FinanceCenter() {
  const { data, update } = usePlanner();
  const [openLine, setOpenLine] = useState<string | null>(null);
  if (!data) return null;
  const input = financeInput(data);
  const s = summarize(input);

  const exportCSV = () => {
    const rows = [["Category", "Item", "Status", "Base", "Service fee", "Tax", "Gratuity", "Flat fees", "True total", "Paid", "Remaining"]];
    for (const l of data.finance.lines) {
      const t = lineTotals(l);
      rows.push([l.category, l.item, l.status, ...[t.base, t.serviceFee, t.tax, t.gratuity, t.flatFees, t.total, t.paid, t.remaining].map((c) => (c / 100).toFixed(2))]);
    }
    download("buk-budget.csv", rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\n"));
  };

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14">
      <PageTitle eyebrow="Where the money goes" title="Budget">
        <div className="flex gap-2 no-print">
          <button className="btn btn-ghost !py-2" onClick={exportCSV}>Export CSV</button>
          <button className="btn btn-ghost !py-2" onClick={() => window.print()}>Print report</button>
        </div>
      </PageTitle>

      <section className="grid lg:grid-cols-[1fr_1fr] gap-12 mb-12" aria-label="Summary">
        <div>
          <p className="p-num text-6xl md:text-8xl leading-none">{formatMoney(s.projected)}</p>
          <p className="text-xl mt-3">{s.overBudget ? `${formatMoney(-s.headroom)} over` : `${formatMoney(s.headroom)} under`} the {formatMoney(s.spendable)} you planned to spend</p>
          <div className="h-1.5 bg-line rounded-full mt-6" role="progressbar" aria-valuenow={Math.round((s.projected / Math.max(1, data.finance.budgetTarget)) * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-1.5 rounded-full ${s.overBudget ? "bg-rose" : "bg-blue-deep"}`} style={{ width: `${Math.min(100, (s.projected / Math.max(1, data.finance.budgetTarget)) * 100)}%` }} />
          </div>
          <div className="flex justify-between text-sm text-espresso-soft mt-2"><span>{Math.round((s.projected / Math.max(1, data.finance.budgetTarget)) * 100)}% of your {formatMoney(data.finance.budgetTarget)} budget</span><span>{formatMoney(s.paid)} paid so far</span></div>
          <p className="text-xs text-espresso-soft mt-4">Every total includes tax, service fees, gratuity and delivery. {formatMoney(s.emergencyFund)} is kept aside as a cushion.</p>
        </div>
        <div>
          <p className="eyebrow pb-2">Where the money goes</p>
          <ul>{s.byCategory.map((c) => (
            <li key={c.category} className="grid grid-cols-[8rem_1fr_6rem] gap-4 items-center py-2.5 border-b hairline">
              <span>{c.category}</span>
              <span className="h-1.5 bg-line rounded-full"><span className="block h-1.5 bg-blue-deep rounded-full" style={{ width: `${Math.min(100, (c.total / Math.max(1, s.byCategory[0]?.total || 1)) * 100)}%` }} /></span>
              <span className="text-right tabular-nums">{formatMoney(c.total)}</span>
            </li>
          ))}</ul>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6 min-w-0">
          <Panel title="Budget lines" action={<span className="text-xs text-espresso-soft">Fees, tax &amp; gratuity included in totals</span>}>
            {data.finance.lines.length === 0 && <Empty>No budget lines yet. Add your first one below.</Empty>}
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-sm min-w-[640px]">
                <thead><tr className="text-left eyebrow !text-[.6rem]"><th className="p-2">Item</th><th className="p-2">Status</th><th className="p-2 text-right">Base</th><th className="p-2 text-right">True total</th><th className="p-2 text-right">Paid</th><th className="p-2"><span className="sr-only">Details</span></th></tr></thead>
                <tbody>
                  {data.finance.lines.map((l) => {
                    const t = lineTotals(l);
                    const isOpen = openLine === l.id;
                    return (
                      <FragmentRow key={l.id}>
                        <tr className="border-t hairline align-top">
                          <td className="p-2"><span className="eyebrow !text-[.58rem] block">{l.category}</span>{l.item}</td>
                          <td className="p-2">
                            <select aria-label={`Status of ${l.item}`} className="field !py-1 !text-xs" value={l.status}
                              onChange={(e) => update(`${l.item}: status → ${e.target.value}`, (d) => { d.finance.lines.find((x) => x.id === l.id)!.status = e.target.value as Status; })}>
                              {STATUSES.map((x) => <option key={x}>{x}</option>)}
                            </select>
                          </td>
                          <td className="p-2 text-right tabular-nums">{formatMoney(t.base)}</td>
                          <td className="p-2 text-right tabular-nums">{formatMoney(t.total)}{t.total > t.base && <span className="block text-xs text-espresso-soft">+{formatMoney(t.total - t.base)} fees</span>}</td>
                          <td className="p-2 text-right tabular-nums">{formatMoney(t.paid)}</td>
                          <td className="p-2 text-right"><button className="underline text-xs" aria-expanded={isOpen} onClick={() => setOpenLine(isOpen ? null : l.id)}>{isOpen ? "Close" : "Edit"}</button></td>
                        </tr>
                        {isOpen && <tr><td colSpan={6} className="p-2"><LineEditor line={l} /></td></tr>}
                      </FragmentRow>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <AddLine />
          </Panel>

          <Simulator />

        </div>

        <div className="space-y-6">
          <Panel title="Budget target">
            <label className="text-xs eyebrow block mb-1">Total budget</label>
            <MoneyInput label="Total budget" className="w-full" cents={data.finance.budgetTarget} onCommit={(c) => update(`Budget target → ${formatMoney(c)}`, (d) => { d.finance.budgetTarget = c; })} />
            <label className="text-xs eyebrow block mt-4 mb-1">Cushion for surprises (%)</label>
            <NumInput label="Cushion percent" value={data.finance.emergencyPct} max={50} onCommit={(n) => update(`Cushion → ${n}%`, (d) => { d.finance.emergencyPct = n; })} />
            <p className="text-xs text-espresso-soft mt-2">{formatMoney(s.emergencyFund)} kept as a cushion · {formatMoney(s.spendable)} to plan with</p>
          </Panel>



        </div>
      </div>
    </div>
  );
}

function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function LineEditor({ line }: { line: BudgetLine }) {
  const { update } = usePlanner();
  const set = (summary: string, fn: (l: BudgetLine) => void) => update(summary, (d) => fn(d.finance.lines.find((x) => x.id === line.id)!));
  const t = lineTotals(line);
  return (
    <div className="bg-ivory p-4 space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <label>Category<TextInput label="Category" value={line.category} required onCommit={(v) => set(`${line.item}: category → ${v}`, (l) => { l.category = v; })} /></label>
        <label>Item<TextInput label="Item" value={line.item} required onCommit={(v) => set(`Renamed to ${v}`, (l) => { l.item = v; })} /></label>
        <label>Base price<MoneyInput label="Base price" className="w-full" cents={line.base} onCommit={(v) => set(`${line.item}: base → ${formatMoney(v)}`, (l) => { l.base = v; })} /></label>
        <label>Service fee %<NumInput label="Service fee percent" value={line.serviceFeePct ?? 0} step={0.5} onCommit={(v) => set(`${line.item}: service fee ${v}%`, (l) => { l.serviceFeePct = v; })} /></label>
        <label>Tax %<NumInput label="Tax percent" value={line.taxPct ?? 0} step={0.25} onCommit={(v) => set(`${line.item}: tax ${v}%`, (l) => { l.taxPct = v; })} /></label>
        <label>Gratuity %<NumInput label="Gratuity percent" value={line.gratuityPct ?? 0} step={0.5} onCommit={(v) => set(`${line.item}: gratuity ${v}%`, (l) => { l.gratuityPct = v; })} /></label>
        <label>Delivery fee<MoneyInput label="Delivery fee" className="w-full" cents={line.deliveryFee || 0} onCommit={(v) => set(`${line.item}: delivery ${formatMoney(v)}`, (l) => { l.deliveryFee = v; })} /></label>
      </div>
      <label className="text-xs flex items-center gap-2"><input type="checkbox" className="accent-blue-ink" checked={!!line.taxOnServiceFee} onChange={(e) => set(`${line.item}: tax on service fee ${e.target.checked ? "on" : "off"}`, (l) => { l.taxOnServiceFee = e.target.checked; })} />Tax also applies to the service fee</label>
      <p className="text-xs text-espresso-soft">Base {formatMoney(t.base)} + service {formatMoney(t.serviceFee)} + tax {formatMoney(t.tax)} + gratuity {formatMoney(t.gratuity)} + fees {formatMoney(t.flatFees)} = <strong className="text-espresso">{formatMoney(t.total)}</strong></p>

      <div>
        <h4 className="eyebrow mb-2">Payment schedule</h4>
        {(line.payments || []).length === 0 && <Empty>No payments scheduled.</Empty>}
        <ul className="space-y-2">
          {(line.payments || []).map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-2 text-sm">
              <MoneyInput label="Payment amount" cents={p.amount} className="w-28" onCommit={(v) => set(`Payment → ${formatMoney(v)}`, (l) => { l.payments!.find((x) => x.id === p.id)!.amount = v; })} />
              <input type="date" aria-label="Due date" className="field !w-auto" value={p.due || ""} onChange={(e) => set(`Payment due ${e.target.value}`, (l) => { l.payments!.find((x) => x.id === p.id)!.due = e.target.value || undefined; })} />
              {p.paidOn
                ? <span className="text-xs">Paid {fmtDate(p.paidOn)} <button className="underline" onClick={() => set("Marked payment unpaid", (l) => { delete l.payments!.find((x) => x.id === p.id)!.paidOn; })}>undo</button></span>
                : <button className="text-xs underline" onClick={() => set(`Paid ${formatMoney(p.amount)} to ${line.item}`, (l) => { l.payments!.find((x) => x.id === p.id)!.paidOn = new Date().toISOString().slice(0, 10); })}>Mark paid</button>}
              <input aria-label="Payment method" placeholder="Method" className="field !w-28 !text-xs" defaultValue={p.method} onBlur={(e) => e.target.value !== (p.method || "") && set("Payment method updated", (l) => { l.payments!.find((x) => x.id === p.id)!.method = e.target.value; })} />
              <button className="text-xs underline text-rose" onClick={() => set("Removed a payment", (l) => { l.payments = l.payments!.filter((x) => x.id !== p.id); })}>Remove</button>
            </li>
          ))}
        </ul>
        <button className="btn btn-ghost !py-1.5 !text-[.62rem] mt-3" onClick={() => set(`Scheduled a payment for ${line.item}`, (l) => { l.payments = [...(l.payments || []), { id: uid(), amount: Math.max(0, t.remaining) }]; })}>Add payment</button>
      </div>
      <button className="text-xs underline text-rose" onClick={() => update(`Deleted budget line ${line.item}`, (d) => { d.finance.lines = d.finance.lines.filter((x) => x.id !== line.id); })}>Delete this line</button>
    </div>
  );
}

function AddLine() {
  const { update } = usePlanner();
  const [item, setItem] = useState("");
  const [category, setCategory] = useState("");
  const [base, setBase] = useState("");
  const [err, setErr] = useState("");
  return (
    <form id="add" className="mt-5 pt-5 border-t hairline grid sm:grid-cols-[1fr_1fr_8rem_auto] gap-2 items-start" onSubmit={(e) => {
      e.preventDefault();
      const n = Number(base.replace(/[$,]/g, "") || 0);
      if (!item.trim() || !category.trim()) return setErr("Add a category and an item.");
      if (!Number.isFinite(n) || n < 0) return setErr("Enter a positive amount.");
      setErr("");
      update(`Added ${item.trim()} to the budget`, (d) => { d.finance.lines.push({ id: uid(), category: category.trim(), item: item.trim(), base: Math.round(n * 100), status: "estimate" }); });
      setItem(""); setBase("");
    }}>
      <input className="field" aria-label="New line category" placeholder="Category (e.g. Florals)" value={category} onChange={(e) => setCategory(e.target.value)} />
      <input className="field" aria-label="New line item" placeholder="Item" value={item} onChange={(e) => setItem(e.target.value)} />
      <input className="field" aria-label="New line base price" inputMode="decimal" placeholder="$ base" value={base} onChange={(e) => setBase(e.target.value)} />
      <button className="btn btn-dark !py-2.5">Add</button>
      {err && <p role="alert" className="text-rose text-xs sm:col-span-4">{err}</p>}
    </form>
  );
}

function Simulator() {
  const { data, update } = usePlanner();
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [from, setFrom] = useState(String(data!.guests.length ? data!.capacity || 0 : 0));
  const [to, setTo] = useState("");
  const [perGuest, setPerGuest] = useState("125");
  const [addItem, setAddItem] = useState("");
  const [addAmt, setAddAmt] = useState("");
  const result = useMemo(() => simulate(financeInput(data!), scenarios), [data, scenarios]);
  const describe = (s: Scenario) =>
    s.kind === "guestCount" ? `Guests ${s.from} → ${s.to} at ${formatMoney(s.perGuest)} each` :
    s.kind === "addLine" ? `Add ${s.line.item} (${formatMoney(s.line.base)})` :
    s.kind === "removeLine" ? `Remove ${data!.finance.lines.find((l) => l.id === s.id)?.item}` :
    `Change ${data!.finance.lines.find((l) => l.id === s.id)?.item} to ${formatMoney(s.base)}`;

  return (
    <Panel title="What if…?" action={<span className="ribbon !text-[.58rem]">Nothing changes until you apply</span>}>
      <div id="simulator" className="grid md:grid-cols-2 gap-6 text-sm">
        <form className="space-y-2" onSubmit={(e) => {
          e.preventDefault();
          const f = Number(from), t = Number(to), p = Number(perGuest);
          if ([f, t, p].every(Number.isFinite) && t >= 0 && p >= 0 && t !== f) setScenarios([...scenarios, { kind: "guestCount", from: f, to: t, perGuest: Math.round(p * 100) }]);
        }}>
          <p className="eyebrow">What if our guest count changes?</p>
          <div className="flex gap-2 items-center"><input className="field !w-20" aria-label="Current guest count" value={from} onChange={(e) => setFrom(e.target.value)} /> → <input className="field !w-20" aria-label="New guest count" value={to} onChange={(e) => setTo(e.target.value)} placeholder="new" /></div>
          <label className="block text-xs">Cost per guest (food, bar, rentals)<input className="field" inputMode="decimal" value={perGuest} onChange={(e) => setPerGuest(e.target.value)} /></label>
          <button className="btn btn-ghost !py-1.5 !text-[.62rem]">Add to scenario</button>
        </form>
        <form className="space-y-2" onSubmit={(e) => {
          e.preventDefault();
          const n = Number(addAmt.replace(/[$,]/g, ""));
          if (addItem.trim() && Number.isFinite(n) && n >= 0) { setScenarios([...scenarios, { kind: "addLine", line: { id: uid(), category: "Simulated", item: addItem.trim(), base: Math.round(n * 100), status: "estimate" } }]); setAddItem(""); setAddAmt(""); }
        }}>
          <p className="eyebrow">What if we add something?</p>
          <input className="field" aria-label="Simulated item" placeholder="e.g. Sparkler exit" value={addItem} onChange={(e) => setAddItem(e.target.value)} />
          <input className="field" aria-label="Simulated amount" inputMode="decimal" placeholder="$ amount" value={addAmt} onChange={(e) => setAddAmt(e.target.value)} />
          <button className="btn btn-ghost !py-1.5 !text-[.62rem]">Add to scenario</button>
        </form>
      </div>
      {scenarios.length > 0 && (
        <div className="mt-6 bg-ivory p-4">
          <ul className="text-sm space-y-1">{scenarios.map((s, i) => <li key={i} className="flex justify-between">{describe(s)}<button className="text-xs underline" onClick={() => setScenarios(scenarios.filter((_, j) => j !== i))}>remove</button></li>)}</ul>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <Stat value={formatMoney(result.before.projected)} label="projected now" />
            <Stat value={formatMoney(result.after.projected)} label="with these changes" />
            <Stat value={`${result.delta >= 0 ? "+" : ""}${formatMoney(result.delta)}`} label={result.after.overBudget ? "would put you over budget" : "difference"} tone={result.after.overBudget ? "warn" : undefined} />
          </div>
          <div className="flex gap-2 mt-4">
            <button className="btn btn-dark !py-2" onClick={() => {
              if (!confirm("Apply these changes to your real budget? You can undo afterwards.")) return;
              update(`Applied ${scenarios.length} simulated change(s) to the budget`, (d) => { d.finance.lines = result.input.lines; });
              setScenarios([]);
            }}>Apply to budget</button>
            <button className="btn btn-ghost !py-2" onClick={() => setScenarios([])}>Discard</button>
          </div>
        </div>
      )}
    </Panel>
  );
}

