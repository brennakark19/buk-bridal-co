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

export interface WeekendEvent { id: string; day: string; date?: string; time?: string; title: string; where?: string }
export interface PartyMember { id: string; name: string; role: string; side: "partner1" | "partner2" | "both"; phone?: string; notes?: string }
export interface Registry { id: string; name: string; url?: string; note?: string }
export interface HoneymoonGift { id: string; from: string; amount: number; note?: string; thanked?: boolean } // amount in cents
export interface Note { id: string; title: string; body: string }
export interface Swatch { id: string; name: string; color: string }
export interface VisionPhoto { id: string; src: string; caption?: string }

/** What the couple tells BUK for their official guest website. */
export interface WebsiteRequest {
  status: "draft" | "submitted";
  submittedAt?: string;
  displayNames: string;
  story: string;
  dressCode: string;
  kids: string;
  rsvpBy: string;
  meals: string;
  travel: string;
  hotels: string;
  faq: string;
  collection: string;
  domain: string;
  extras: string;
  contactEmail: string;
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
  couple: { partner1: string; partner2: string; monogram?: string; lastName?: string };
  /** Hero photo for the overview (data URL, resized in the browser). */
  heroPhoto?: string;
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
  vision: { text: string; palette: Swatch[]; photos: VisionPhoto[] };
  weekend: WeekendEvent[];
  party: PartyMember[];
  registries: Registry[];
  honeymoon: { destination: string; goal: number; link: string; message: string; gifts: HoneymoonGift[] };
  notes: Note[];
  website: WebsiteRequest;
}

export const emptyWebsite = (): WebsiteRequest => ({
  status: "draft", displayNames: "", story: "", dressCode: "", kids: "", rsvpBy: "", meals: "",
  travel: "", hotels: "", faq: "", collection: "", domain: "", extras: "", contactEmail: "",
});

/** Fills in sections added after a couple's data was first saved. */
export function normalize(d: WeddingData): WeddingData {
  return {
    ...d,
    vision: d.vision || { text: "", palette: [], photos: [] },
    weekend: d.weekend || [],
    party: d.party || [],
    registries: d.registries || [],
    honeymoon: d.honeymoon || { destination: "", goal: 0, link: "", message: "", gifts: [] },
    notes: d.notes || [],
    website: { ...emptyWebsite(), ...(d.website || {}) },
  };
}

/** "The Whitmores" from a last name; falls back to first names. */
export function familyName(d: WeddingData): string {
  const ln = d.couple.lastName?.trim();
  if (!ln) return `${d.couple.partner1} & ${d.couple.partner2}`;
  const plural = /(s|x|z|ch|sh)$/i.test(ln) ? `${ln}es` : `${ln}s`;
  return `The ${plural}`;
}
export const weddingTitle = (d: WeddingData) => (d.couple.lastName?.trim() ? `The ${d.couple.lastName.trim()} Wedding` : `${d.couple.partner1} & ${d.couple.partner2}`);

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
