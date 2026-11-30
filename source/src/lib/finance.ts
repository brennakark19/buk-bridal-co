// BUK Financial Center — pure calculation functions.
// All money is handled in integer cents to avoid floating-point drift.
// Nothing in this file mutates its inputs; simulations return new objects.

export type Cents = number;

export const toCents = (dollars: number): Cents => Math.round(dollars * 100);
export const fromCents = (c: Cents): number => c / 100;

export function formatMoney(c: Cents, opts: { cents?: boolean } = {}): string {
  return (c / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: opts.cents ? 2 : 0,
    maximumFractionDigits: opts.cents ? 2 : 0,
  });
}

export type Status = "estimate" | "quoted" | "contracted" | "paid";

export interface BudgetLine {
  id: string;
  category: string;
  item: string;
  /** Base price before fees. */
  base: Cents;
  /** Percentages as whole numbers, e.g. 6 for 6%. */
  taxPct?: number;
  gratuityPct?: number;
  serviceFeePct?: number;
  /** Flat fees. */
  deliveryFee?: Cents;
  otherFees?: Cents;
  /** Whether tax applies to the service fee too (common for catering). */
  taxOnServiceFee?: boolean;
  status: Status;
  payments?: Payment[];
}

export interface Payment {
  id: string;
  amount: Cents;
  due?: string; // ISO date
  paidOn?: string; // ISO date; present = paid
  method?: string;
  note?: string;
}

export interface LineTotals {
  base: Cents;
  serviceFee: Cents;
  tax: Cents;
  gratuity: Cents;
  flatFees: Cents;
  total: Cents;
  paid: Cents;
  remaining: Cents;
}

const pct = (c: Cents, p = 0): Cents => Math.round((c * p) / 100);

/**
 * True cost of a line. Order: service fee on base, tax on base (+ service fee
 * if flagged) , gratuity on base. Flat fees are added untaxed.
 */
export function lineTotals(line: BudgetLine): LineTotals {
  const base = Math.max(0, line.base || 0);
  const serviceFee = pct(base, line.serviceFeePct);
  const taxable = base + (line.taxOnServiceFee ? serviceFee : 0);
  const tax = pct(taxable, line.taxPct);
  const gratuity = pct(base, line.gratuityPct);
  const flatFees = (line.deliveryFee || 0) + (line.otherFees || 0);
  const total = base + serviceFee + tax + gratuity + flatFees;
  const paid = (line.payments || [])
    .filter((p) => p.paidOn)
    .reduce((s, p) => s + p.amount, 0);
  return { base, serviceFee, tax, gratuity, flatFees, total, paid, remaining: total - paid };
}

export interface FinanceInput {
  budgetTarget: Cents;
  /** Percentage of the budget kept as a cushion for surprise costs. */
  emergencyPct: number;
  lines: BudgetLine[];
}

export interface FinanceSummary {
  committed: Cents; // contracted + paid lines, true cost
  estimated: Cents; // estimate + quoted lines, true cost
  projected: Cents; // committed + estimated
  paid: Cents;
  remainingToPay: Cents;
  emergencyFund: Cents;
  spendable: Cents; // target minus emergency fund
  headroom: Cents; // spendable minus projected (negative = over)
  overBudget: boolean;
  byCategory: { category: string; total: Cents; paid: Cents }[];
  feesTotal: Cents; // tax + gratuity + service + flat, across all lines
}

export function summarize(input: FinanceInput): FinanceSummary {
  let committed = 0,
    estimated = 0,
    paid = 0,
    feesTotal = 0;
  const cat = new Map<string, { total: number; paid: number }>();
  for (const l of input.lines) {
    const t = lineTotals(l);
    if (l.status === "contracted" || l.status === "paid") committed += t.total;
    else estimated += t.total;
    paid += t.paid;
    feesTotal += t.total - t.base;
    const c = cat.get(l.category) || { total: 0, paid: 0 };
    c.total += t.total;
    c.paid += t.paid;
    cat.set(l.category, c);
  }
  const projected = committed + estimated;
  const emergencyFund = pct(input.budgetTarget, input.emergencyPct);
  const spendable = input.budgetTarget - emergencyFund;
  return {
    committed,
    estimated,
    projected,
    paid,
    remainingToPay: projected - paid,
    emergencyFund,
    spendable,
    headroom: spendable - projected,
    overBudget: projected > spendable,
    byCategory: [...cat].map(([category, v]) => ({ category, ...v })).sort((a, b) => b.total - a.total),
    feesTotal,
  };
}

// ---------- Affordability simulator ----------

export type Scenario =
  | { kind: "addLine"; line: BudgetLine }
  | { kind: "removeLine"; id: string }
  | { kind: "changeBase"; id: string; base: Cents }
  | { kind: "guestCount"; perGuest: Cents; from: number; to: number; category?: string };

/**
 * Applies scenarios to a COPY of the finance input. The original is never
 * changed: the UI only writes back when the user presses "Apply to budget".
 */
export function simulate(input: FinanceInput, scenarios: Scenario[]): {
  before: FinanceSummary;
  after: FinanceSummary;
  delta: Cents;
  input: FinanceInput;
} {
  const copy: FinanceInput = structuredClone(input);
  for (const s of scenarios) {
    if (s.kind === "addLine") copy.lines.push(structuredClone(s.line));
    if (s.kind === "removeLine") copy.lines = copy.lines.filter((l) => l.id !== s.id);
    if (s.kind === "changeBase") {
      const l = copy.lines.find((x) => x.id === s.id);
      if (l) l.base = s.base;
    }
    if (s.kind === "guestCount") {
      copy.lines.push({
        id: `sim-guests-${s.from}-${s.to}`,
        category: s.category || "Catering",
        item: `Guest count ${s.from} → ${s.to}`,
        base: (s.to - s.from) * s.perGuest,
        status: "estimate",
      });
    }
  }
  const before = summarize(input);
  const after = summarize(copy);
  return { before, after, delta: after.projected - before.projected, input: copy };
}

/** Upcoming unpaid payments due within `days` of today, plus overdue ones. */
export function paymentsDue(lines: BudgetLine[], today: Date, days = 30) {
  const t0 = startOfDay(today).getTime();
  const limit = t0 + days * 864e5;
  const out: { line: string; payment: Payment; overdue: boolean }[] = [];
  for (const l of lines)
    for (const p of l.payments || []) {
      if (p.paidOn || !p.due) continue;
      const t = new Date(p.due + "T00:00:00").getTime();
      if (t <= limit) out.push({ line: l.item, payment: p, overdue: t < t0 });
    }
  return out.sort((a, b) => (a.payment.due! < b.payment.due! ? -1 : 1));
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
