// Checklist, timeline dependencies, "decisions needed" and the
// "What am I forgetting?" review. Pure functions.

import { startOfDay } from "./finance";

export interface Task {
  id: string;
  title: string;
  due?: string; // ISO date
  done: boolean;
  category?: string;
  owner?: string;
  /** Ids of tasks that must be finished first. */
  dependsOn?: string[];
  notes?: string;
  /** Started but waiting on someone else (shown as "Waiting"). */
  waiting?: boolean;
}

const dayMs = 864e5;
const d0 = (iso: string) => new Date(iso + "T00:00:00").getTime();

export function bucketTasks(tasks: Task[], today: Date) {
  const t = startOfDay(today).getTime();
  // Week = today through the next 6 days.
  const weekEnd = t + 7 * dayMs;
  const overdue: Task[] = [],
    thisWeek: Task[] = [],
    later: Task[] = [],
    undated: Task[] = [],
    done: Task[] = [];
  for (const x of tasks) {
    if (x.done) done.push(x);
    else if (!x.due) undated.push(x);
    else if (d0(x.due) < t) overdue.push(x);
    else if (d0(x.due) < weekEnd) thisWeek.push(x);
    else later.push(x);
  }
  const byDue = (a: Task, b: Task) => (a.due! < b.due! ? -1 : 1);
  return { overdue: overdue.sort(byDue), thisWeek: thisWeek.sort(byDue), later: later.sort(byDue), undated, done };
}

export function progress(tasks: Task[]): { done: number; total: number; pct: number } {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

/** Tasks that can't start because a dependency is unfinished. */
export function blocked(tasks: Task[]): { task: Task; waitingOn: Task[] }[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  return tasks
    .filter((t) => !t.done && t.dependsOn?.length)
    .map((t) => ({ task: t, waitingOn: t.dependsOn!.map((id) => byId.get(id)!).filter((d) => d && !d.done) }))
    .filter((x) => x.waitingOn.length);
}

/** Detects dependency cycles; returns one cycle as ids, or null. */
export function findCycle(tasks: Task[]): string[] | null {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const visit = (id: string): string[] | null => {
    if (state.get(id) === 2) return null;
    if (state.get(id) === 1) return stack.slice(stack.indexOf(id)).concat(id);
    state.set(id, 1);
    stack.push(id);
    for (const dep of byId.get(id)?.dependsOn || []) {
      if (!byId.has(dep)) continue;
      const c = visit(dep);
      if (c) return c;
    }
    stack.pop();
    state.set(id, 2);
    return null;
  };
  for (const t of tasks) {
    const c = visit(t.id);
    if (c) return c;
  }
  return null;
}

/**
 * When a task's due date moves, dependents due before (new date + gap) are
 * proposed to shift. Returns proposals only; nothing is changed.
 */
export function proposeShift(tasks: Task[], movedId: string, newDue: string, gapDays = 1) {
  const out: { id: string; title: string; from: string; to: string }[] = [];
  const byId = new Map(tasks.map((t) => [t.id, { ...t }]));
  byId.get(movedId)!.due = newDue;
  const queue = [movedId];
  while (queue.length) {
    const cur = byId.get(queue.shift()!)!;
    for (const t of byId.values()) {
      if (!t.dependsOn?.includes(cur.id) || t.done || !cur.due) continue;
      const earliest = new Date(d0(cur.due) + gapDays * dayMs).toISOString().slice(0, 10);
      if (!t.due || t.due < earliest) {
        out.push({ id: t.id, title: t.title, from: t.due || "(none)", to: earliest });
        t.due = earliest;
        queue.push(t.id);
      }
    }
  }
  return out;
}

export interface Decision {
  id: string;
  question: string;
  options?: string[];
  decideBy?: string;
  decided?: string; // chosen option
  notes?: string;
}

export function openDecisions(ds: Decision[], today: Date) {
  const t = startOfDay(today).getTime();
  return ds
    .filter((d) => !d.decided)
    .map((d) => ({ ...d, overdue: !!d.decideBy && d0(d.decideBy) < t }))
    .sort((a, b) => (a.decideBy || "9999") < (b.decideBy || "9999") ? -1 : 1);
}

// ---------- What am I forgetting? ----------

export interface PlanSnapshot {
  weddingDate?: string;
  venueBooked: boolean;
  guestCount: number;
  capacity?: number;
  vendorCategoriesBooked: string[];
  hasBudget: boolean;
  hasEmergencyFund: boolean;
  guestsMissingAddress: number;
  guestsMissingMeal: number;
  attendingCount: number;
  hasRainPlan: boolean;
  hasDayOfTimeline: boolean;
  hasMarriageLicenseTask: boolean;
  unpaidBalancesNoSchedule: number;
  outdoorElements: boolean;
}

export interface Reminder {
  id: string;
  severity: "important" | "consider";
  text: string;
  /** Why we're flagging it — rules are transparent, not "AI magic". */
  because: string;
}

const CORE_VENDORS = ["Venue", "Catering", "Photography", "Officiant", "Music", "Florals", "Attire", "Hair & Makeup"];

export function whatAmIForgetting(p: PlanSnapshot, today: Date): Reminder[] {
  const r: Reminder[] = [];
  const monthsOut = p.weddingDate ? (d0(p.weddingDate) - startOfDay(today).getTime()) / (30.44 * dayMs) : undefined;
  if (!p.weddingDate) r.push({ id: "date", severity: "important", text: "Set a wedding date (even a tentative one).", because: "Every deadline in your checklist is calculated from it." });
  if (!p.hasBudget) r.push({ id: "budget", severity: "important", text: "Set a total budget target.", because: "Without one, we can't warn you before you overspend." });
  if (p.hasBudget && !p.hasEmergencyFund) r.push({ id: "emerg", severity: "consider", text: "Keep a cushion in your budget (many couples use 5–10%).", because: "Your budget has no room for surprise fees or overtime." });
  if (!p.venueBooked && monthsOut !== undefined && monthsOut < 14) r.push({ id: "venue", severity: "important", text: "Book your venue.", because: `Your wedding is about ${Math.round(monthsOut)} months away and no venue is marked booked.` });
  if (p.capacity && p.guestCount > p.capacity) r.push({ id: "cap", severity: "important", text: "Your guest list is larger than venue capacity.", because: `${p.guestCount} people on the list vs capacity ${p.capacity}.` });
  for (const v of CORE_VENDORS) if (!p.vendorCategoriesBooked.includes(v) && monthsOut !== undefined && monthsOut < 9)
    r.push({ id: "v-" + v, severity: "consider", text: `No ${v.toLowerCase()} vendor booked yet.`, because: "Under 9 months out — popular vendors book up. Ignore if you don't need one." });
  if (p.guestsMissingAddress > 0) r.push({ id: "addr", severity: monthsOut !== undefined && monthsOut < 6 ? "important" : "consider", text: `${p.guestsMissingAddress} guest(s) have no mailing address.`, because: "You'll need addresses for save-the-dates and invitations." });
  if (p.attendingCount > 0 && p.guestsMissingMeal > 0) r.push({ id: "meal", severity: "consider", text: `${p.guestsMissingMeal} attending guest(s) have no meal choice.`, because: "Caterers usually need final counts 2–3 weeks out." });
  if (!p.hasMarriageLicenseTask) r.push({ id: "license", severity: "important", text: "Add “Get marriage license” to your checklist.", because: "It's easy to forget and has a validity window that varies by state — check your county clerk." });
  if (p.outdoorElements && !p.hasRainPlan) r.push({ id: "rain", severity: "consider", text: "Make a weather backup plan.", because: "You have outdoor elements planned and no backup noted." });
  if (!p.hasDayOfTimeline && monthsOut !== undefined && monthsOut < 3) r.push({ id: "timeline", severity: "important", text: "Build your day-of timeline.", because: "Vendors usually ask for it 2–4 weeks before." });
  if (p.unpaidBalancesNoSchedule > 0) r.push({ id: "sched", severity: "consider", text: `${p.unpaidBalancesNoSchedule} vendor balance(s) have no payment due date.`, because: "Add due dates so your cash-flow forecast is accurate." });
  return r;
}
