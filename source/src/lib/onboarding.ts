// Builds a starting plan from the questionnaire. Pure + tested.
import type { WeddingData } from "./model";
import { WIDGETS, emptyWebsite } from "./model";
import { DEFAULT_ASSUMPTIONS } from "./guests";

export interface Answers {
  partner1: string;
  partner2: string;
  lastName?: string;
  date?: string; // ISO
  venue?: string;
  city?: string;
  guests: number;
  capacity?: number;
  budget: number; // dollars
  priorities: string[]; // categories they care most about
  collection: string;
}

export function validate(a: Partial<Answers>): string[] {
  const e: string[] = [];
  if (!a.partner1?.trim()) e.push("Please add your name.");
  if (!a.partner2?.trim()) e.push("Please add your partner's name.");
  if (a.guests !== undefined && (!Number.isFinite(a.guests) || a.guests < 0 || a.guests > 5000)) e.push("Guest count should be between 0 and 5,000.");
  if (a.budget !== undefined && (!Number.isFinite(a.budget) || a.budget < 0)) e.push("Budget should be a positive number.");
  if (a.date && Number.isNaN(new Date(a.date).getTime())) e.push("That date doesn't look right.");
  return e;
}

// Months before the wedding each task is typically done.
const TIMELINE: [number, string, string][] = [
  [14, "Set the budget and guest count", "Planning"],
  [13, "Book the venue", "Venue"],
  [12, "Book the photographer", "Vendors"],
  [11, "Book catering", "Vendors"],
  [10, "Book music (band or DJ)", "Vendors"],
  [10, "Start the guest list with addresses", "Guests"],
  [9, "Shop for attire", "Attire"],
  [8, "Reserve hotel room blocks", "Guests"],
  [8, "Send save-the-dates", "Guests"],
  [7, "Book florist", "Vendors"],
  [6, "Book officiant", "Vendors"],
  [5, "Book hair & makeup", "Attire"],
  [4, "Order invitations", "Guests"],
  [3, "Write the day-of timeline", "Planning"],
  [2, "Mail invitations", "Guests"],
  [2, "Get marriage license (check your county's validity window)", "Legal"],
  [1, "Final headcount and meals to caterer", "Guests"],
  [1, "Seating chart", "Guests"],
  [0.25, "Confirm all vendor arrival times", "Vendors"],
];

// Typical share of budget, used only as a starting point.
const SPLIT: [string, number][] = [
  ["Venue", 0.25], ["Catering", 0.28], ["Photography", 0.1], ["Music", 0.08], ["Florals", 0.07],
  ["Attire", 0.07], ["Bar", 0.08], ["Stationery", 0.02], ["Other", 0.05],
];

export function buildPlan(a: Answers, today = new Date()): WeddingData {
  const wd = a.date ? new Date(a.date + "T00:00:00") : null;
  const todayIso = today.toISOString().slice(0, 10);
  let n = 0;
  const id = (p: string) => `${p}${++n}`;
  const tasks = TIMELINE.map(([months, title, category]) => {
    let due: string | undefined;
    if (wd) {
      const d = new Date(wd);
      d.setDate(d.getDate() - Math.round(months * 30.44));
      due = d.toISOString().slice(0, 10);
      if (due < todayIso) due = todayIso; // never start a plan already overdue
    }
    return { id: id("t"), title, category, due, done: false };
  });
  // Boost priorities a little so the starting split reflects what matters to them.
  const weights = SPLIT.map(([c, w]) => [c, a.priorities.includes(c) ? w * 1.3 : w] as const);
  const total = weights.reduce((s, [, w]) => s + w, 0);
  const budgetCents = Math.round(a.budget * 100);
  let allocated = 0;
  const lines = weights.map(([category, w], i) => {
    const base = i === weights.length - 1 ? budgetCents * 0.95 - allocated : Math.round((budgetCents * 0.95 * w) / total);
    allocated += base;
    return { id: id("b"), category, item: `${category} (starting estimate)`, base: Math.max(0, Math.round(base)), status: "estimate" as const };
  });
  return {
    version: 2,
    demo: false,
    couple: { partner1: a.partner1.trim(), partner2: a.partner2.trim(), lastName: a.lastName?.trim() || undefined, monogram: `${a.partner1.trim()[0] || ""}&${a.partner2.trim()[0] || ""}` },
    date: a.date || undefined,
    venue: a.venue?.trim() || undefined,
    city: a.city?.trim() || undefined,
    capacity: a.capacity || a.guests || undefined,
    collection: a.collection || "old-money",
    finance: { budgetTarget: budgetCents, emergencyPct: 5, lines },
    guests: [],
    assumptions: DEFAULT_ASSUMPTIONS,
    tasks,
    decisions: [],
    vendors: [],
    appointments: [],
    activity: [{ at: today.toISOString(), text: "Your BUK was created" }],
    dashboard: WIDGETS.map((w) => ({ id: w })),
    flags: { hasRainPlan: false, hasDayOfTimeline: false, outdoorElements: false },
    vision: { text: "", palette: [], photos: [] },
    weekend: [],
    party: [],
    registries: [],
    honeymoon: { destination: "", goal: 0, link: "", message: "", gifts: [] },
    notes: [],
    website: { ...emptyWebsite(), displayNames: `${a.partner1.trim()} & ${a.partner2.trim()}`, collection: a.collection || "old-money" },
  };
}
