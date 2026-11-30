// The shape of one wedding's planning data in the browser. The demo stores it
// in localStorage; the signed-in app maps the same shape to Supabase tables.

import type { BudgetLine } from "./finance";
import type { Guest, Assumptions } from "./guests";
import type { Task, Decision } from "./tasks";

export type VendorStage = "researching" | "contacted" | "meeting" | "proposal" | "booked" | "declined";
export interface Vendor {
  id: string;
  category: string;
  name: string;
  stage: VendorStage;
  contact?: string;
  email?: string;
  phone?: string;
  website?: string;
  quote?: number; // cents
  rating?: number; // 1-5, the couple's own
  notes?: string;
}

export interface Appointment {
  id: string;
  title: string;
  date: string; // ISO date
  time?: string;
  where?: string;
}

export interface Activity {
  at: string; // ISO datetime
  text: string;
}

export const WIDGETS = [
  "greeting", "progress", "appointments", "tasks", "payments", "budget",
  "rsvp", "decisions", "vendors", "forgetting", "activity", "quick",
] as const;
export type WidgetId = (typeof WIDGETS)[number];
export interface WidgetPref { id: WidgetId; hidden?: boolean }

export interface WeddingData {
  version: 2;
  demo: boolean;
  couple: { partner1: string; partner2: string; monogram?: string };
  date?: string;
  venue?: string;
  city?: string;
  capacity?: number;
  collection: string;
  finance: {
    budgetTarget: number; // cents
    emergencyPct: number; // cushion for surprise costs
    lines: BudgetLine[];
  };
  guests: Guest[];
  assumptions: Assumptions;
  tasks: Task[];
  decisions: Decision[];
  vendors: Vendor[];
  appointments: Appointment[];
  activity: Activity[];
  dashboard: WidgetPref[];
  flags: { hasRainPlan: boolean; hasDayOfTimeline: boolean; outdoorElements: boolean };
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
