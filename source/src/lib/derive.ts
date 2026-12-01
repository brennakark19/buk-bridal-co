// Turns WeddingData into the inputs the pure calculators need.
import type { WeddingData } from "./model";
import { summarize, lineTotals, type FinanceInput } from "./finance";
import { capacitySummary } from "./guests";
import type { PlanSnapshot } from "./tasks";

export const financeInput = (d: WeddingData): FinanceInput => ({
  budgetTarget: d.finance.budgetTarget,
  emergencyPct: d.finance.emergencyPct,
  lines: d.finance.lines,
});

export function snapshot(d: WeddingData): PlanSnapshot {
  const booked = d.vendors.filter((v) => v.stage === "booked").map((v) => v.category);
  const cap = capacitySummary(d.guests, d.capacity || 0, d.assumptions);
  return {
    weddingDate: d.date,
    venueBooked: booked.includes("Venue"),
    guestCount: d.guests.reduce((s, g) => s + 1 + (g.plusOneAllowed ? 1 : 0), 0),
    capacity: d.capacity,
    vendorCategoriesBooked: booked,
    hasBudget: d.finance.budgetTarget > 0,
    hasEmergencyFund: d.finance.emergencyPct > 0,
    guestsMissingAddress: d.guests.filter((g) => g.rsvp !== "declined" && !g.address && !g.householdId).length +
      new Set(d.guests.filter((g) => g.householdId && !g.address).map((g) => g.householdId)).size,
    guestsMissingMeal: d.guests.filter((g) => g.rsvp === "attending" && !g.meal).length,
    attendingCount: cap.confirmed,
    hasRainPlan: d.flags.hasRainPlan,
    hasDayOfTimeline: d.flags.hasDayOfTimeline,
    hasMarriageLicenseTask: d.tasks.some((t) => /marriage licen/i.test(t.title)),
    unpaidBalancesNoSchedule: d.finance.lines.filter((l) => {
      const t = lineTotals(l);
      const scheduled = (l.payments || []).filter((p) => !p.paidOn && p.due).reduce((s, p) => s + p.amount, 0);
      return (l.status === "contracted" || l.status === "quoted") && t.remaining - scheduled > 0;
    }).length,
    outdoorElements: d.flags.outdoorElements,
  };
}

export const summary = (d: WeddingData) => summarize(financeInput(d));

export const daysUntil = (iso?: string, today = new Date()) => {
  if (!iso) return null;
  const t = new Date(iso + "T00:00:00").getTime();
  const n = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((t - n) / 864e5);
};

export const fmtDate = (iso?: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-US", opts) : "";

/** "19:00" → "7:00 PM" */
export const fmtTime = (t?: string) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  if (!Number.isFinite(h)) return t;
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
