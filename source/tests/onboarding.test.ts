import { describe, it, expect } from "vitest";
import { buildPlan, validate } from "../src/lib/onboarding";
import { summarize } from "../src/lib/finance";

describe("onboarding", () => {
  const answers = { partner1: "Brenna", partner2: "Sam", date: "2028-12-09", guests: 200, budget: 80000, priorities: ["Music"], collection: "old-money" };
  it("validates required fields and ranges", () => {
    expect(validate({ partner1: "", partner2: "x" })).toHaveLength(1);
    expect(validate({ partner1: "a", partner2: "b", guests: -1, budget: -5 })).toHaveLength(2);
    expect(validate(answers)).toHaveLength(0);
  });
  it("builds a plan with dated tasks that never start overdue", () => {
    const p = buildPlan(answers, new Date("2028-06-01T12:00:00"));
    expect(p.demo).toBe(false);
    expect(p.tasks.every((t) => t.due! >= "2028-06-01")).toBe(true);
    expect(p.tasks.find((t) => /license/i.test(t.title))).toBeTruthy();
    expect(p.capacity).toBe(200);
  });
  it("allocates 95% of the budget, leaving a 5% cushion", () => {
    const p = buildPlan(answers);
    const s = summarize({ ...p.finance, budgetTarget: p.finance.budgetTarget });
    expect(s.projected).toBe(Math.round(8_000_000 * 0.95));
    expect(s.overBudget).toBe(false);
  });
  it("weights priorities higher", () => {
    const base = buildPlan({ ...answers, priorities: [] }).finance.lines.find((l) => l.category === "Music")!.base;
    const boosted = buildPlan(answers).finance.lines.find((l) => l.category === "Music")!.base;
    expect(boosted).toBeGreaterThan(base);
  });
});

import { rateLimit } from "../src/lib/rate-limit";
describe("rate limit", () => {
  it("allows up to the limit per window then blocks until reset", () => {
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 1000, 0)).toBe(true);
    expect(rateLimit("k", 3, 1000, 10)).toBe(false);
    expect(rateLimit("k", 3, 1000, 1001)).toBe(true);
  });
});
