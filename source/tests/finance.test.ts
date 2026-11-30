import { describe, it, expect } from "vitest";
import { lineTotals, summarize, simulate, paymentsDue, type FinanceInput, type BudgetLine } from "../src/lib/finance";

const catering: BudgetLine = {
  id: "cat", category: "Catering", item: "Buffet", base: 1_000_000, // $10,000
  serviceFeePct: 20, taxPct: 6, gratuityPct: 18, taxOnServiceFee: true, deliveryFee: 15_000,
  status: "contracted",
  payments: [
    { id: "p1", amount: 300_000, paidOn: "2027-01-10", due: "2027-01-10" },
    { id: "p2", amount: 500_000, due: "2028-11-01" },
  ],
};

const input = (): FinanceInput => ({
  budgetTarget: 8_000_000, emergencyPct: 5,
  lines: [catering, { id: "flw", category: "Florals", item: "Baby's breath", base: 200_000, status: "estimate" }],
});

describe("lineTotals", () => {
  it("adds service fee, tax (incl. on service fee), gratuity and flat fees", () => {
    const t = lineTotals(catering);
    expect(t.serviceFee).toBe(200_000);
    expect(t.tax).toBe(72_000); // 6% of 12,000
    expect(t.gratuity).toBe(180_000);
    expect(t.flatFees).toBe(15_000);
    expect(t.total).toBe(1_467_000);
    expect(t.paid).toBe(300_000); // only paid payments count
    expect(t.remaining).toBe(1_167_000);
  });
  it("taxes base only when taxOnServiceFee is false", () => {
    expect(lineTotals({ ...catering, taxOnServiceFee: false }).tax).toBe(60_000);
  });
  it("never goes negative on a negative base", () => {
    expect(lineTotals({ id: "x", category: "x", item: "x", base: -500, status: "estimate" }).total).toBe(0);
  });
  it("rounds percentage math to whole cents", () => {
    expect(lineTotals({ id: "x", category: "x", item: "x", base: 333, taxPct: 6, status: "estimate" }).tax).toBe(20);
  });
});

describe("summarize", () => {
  it("separates committed from estimated and holds back the cushion", () => {
    const s = summarize(input());
    expect(s.committed).toBe(1_467_000);
    expect(s.estimated).toBe(200_000);
    expect(s.projected).toBe(1_667_000);
    expect(s.emergencyFund).toBe(400_000);
    expect(s.spendable).toBe(7_600_000);
    expect(s.headroom).toBe(7_600_000 - 1_667_000);
    expect(s.overBudget).toBe(false);
    expect(s.feesTotal).toBe(467_000);
  });
  it("flags over budget when projected exceeds spendable (target minus emergency)", () => {
    const i = input();
    i.budgetTarget = 1_700_000; // emergency 85,000 → spendable 1,615,000 < 1,667,000
    expect(summarize(i).overBudget).toBe(true);
  });
});

describe("simulate (affordability)", () => {
  it("does not modify the original budget", () => {
    const i = input();
    const snapshot = JSON.stringify(i);
    const r = simulate(i, [{ kind: "guestCount", perGuest: 12_500, from: 200, to: 225 }]);
    expect(JSON.stringify(i)).toBe(snapshot);
    expect(r.delta).toBe(25 * 12_500);
    expect(r.after.projected).toBe(r.before.projected + 312_500);
  });
  it("supports remove and change scenarios", () => {
    const r = simulate(input(), [{ kind: "removeLine", id: "flw" }, { kind: "changeBase", id: "cat", base: 900_000 }]);
    expect(r.after.estimated).toBe(0);
    expect(r.delta).toBeLessThan(0);
  });
});

describe("payments", () => {
  it("lists overdue and upcoming payments", () => {
    const due = paymentsDue(input().lines, new Date(2028, 10, 5), 30);
    expect(due).toHaveLength(1);
    expect(due[0].overdue).toBe(true);
  });
});
