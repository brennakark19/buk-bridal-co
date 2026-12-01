// FICTIONAL demo wedding. Every name, vendor and number here is made up and
// is labeled as such in the UI.
import type { WeddingData } from "./model";
import { WIDGETS } from "./model";
import { DEFAULT_ASSUMPTIONS, type Guest } from "./guests";

const $ = (d: number) => Math.round(d * 100);

/** Builds dates relative to today so the demo always has "this week" items. */
export function demoWedding(today = new Date()): WeddingData {
  const iso = (days: number) => new Date(today.getTime() + days * 864e5).toISOString().slice(0, 10);
  const wedding = new Date(today.getFullYear() + 1, 5, 14);
  wedding.setDate(wedding.getDate() + ((6 - wedding.getDay() + 7) % 7)); // a Saturday
  const guests: Guest[] = [
    { id: "g1", householdId: "h1", first: "Margaret", last: "Whitmore", relationship: "Groom family", tier: "A", rsvp: "attending", meal: "Beef", address: "14 Elm Court, Evanston, IL", events: ["ceremony", "reception", "rehearsal"] },
    { id: "g2", householdId: "h1", first: "Charles", last: "Whitmore", relationship: "Groom family", tier: "A", rsvp: "attending", meal: "Beef", address: "14 Elm Court, Evanston, IL", events: ["ceremony", "reception", "rehearsal"] },
    { id: "g3", first: "Catherine", last: "Ellis", relationship: "Bride friends", tier: "A", rsvp: "attending", meal: "Chicken", dietary: "No shellfish", events: ["ceremony", "reception"] },
    { id: "g4", first: "Theodore", last: "Hale", relationship: "Bride family", tier: "A", plusOneAllowed: true, rsvp: "invited", events: ["ceremony", "reception"], address: "2 Birch Rd, Madison, WI" },
    { id: "g5", first: "Imogen", last: "Price", relationship: "Bride friends", tier: "B", rsvp: "invited", events: ["ceremony", "reception"] },
    { id: "g6", first: "Arthur", last: "Bell", relationship: "Groom work", tier: "B", plusOneAllowed: true, rsvp: "declined" },
    { id: "g7", first: "Rosalind", last: "Shaw", relationship: "Groom friends", tier: "C", rsvp: "not_invited" },
    { id: "g8", first: "Felix", last: "Ward", relationship: "Bride work", tier: "C", rsvp: "not_invited", plusOneAllowed: true },
    { id: "g9", first: "Clara", last: "Ellis", relationship: "Bride friends", tier: "A", isChild: true, rsvp: "attending", meal: "Child's plate" },
  ];
  return {
    version: 2,
    demo: true,
    couple: { partner1: "Eleanor", partner2: "James", monogram: "E&J" },
    date: wedding.toISOString().slice(0, 10),
    venue: "Hartwell House (fictional)",
    city: "Lake Geneva, WI",
    capacity: 140,
    collection: "old-money",
    finance: {
      budgetTarget: $(75000),
      emergencyPct: 5,
      lines: [
        { id: "b1", category: "Venue", item: "Hartwell House, full day", base: $(14000), taxPct: 6, serviceFeePct: 0, status: "contracted",
          payments: [{ id: "p1", amount: $(7000), due: iso(-120), paidOn: iso(-120), method: "Check" }, { id: "p2", amount: $(7840), due: iso(150) }] },
        { id: "b2", category: "Catering", item: "Dinner, 140 guests", base: $(16800), taxPct: 6, serviceFeePct: 20, gratuityPct: 18, taxOnServiceFee: true, status: "quoted",
          payments: [{ id: "p3", amount: $(2000), due: iso(4) }] },
        { id: "b3", category: "Bar", item: "Open bar package", base: $(7000), taxPct: 6, gratuityPct: 18, status: "estimate" },
        { id: "b4", category: "Photography", item: "Photographer, 8 hours", base: $(5200), status: "contracted", deliveryFee: 0,
          payments: [{ id: "p4", amount: $(1500), due: iso(-60), paidOn: iso(-58), method: "Card" }, { id: "p5", amount: $(3700), due: iso(-2) }] },
        { id: "b5", category: "Music", item: "Band + ceremony quartet", base: $(6000), status: "estimate" },
        { id: "b6", category: "Florals", item: "Florals, candles, linens", base: $(5000), deliveryFee: $(250), taxPct: 6, status: "estimate" },
        { id: "b7", category: "Attire", item: "Dress, alterations", base: $(3100), status: "paid",
          payments: [{ id: "p6", amount: $(3100), paidOn: iso(-30), due: iso(-30), method: "Card" }] },
      ],
    },
    guests,
    assumptions: DEFAULT_ASSUMPTIONS,
    tasks: [
      { id: "t1", title: "Book the venue", due: iso(-200), done: true, category: "Venue" },
      { id: "t2", title: "Hire the photographer", due: iso(-90), done: true, category: "Vendors" },
      { id: "t3", title: "Schedule catering tasting", due: iso(-3), done: false, category: "Vendors", dependsOn: ["t1"] },
      { id: "t4", title: "Choose the band", due: iso(2), done: false, category: "Vendors" },
      { id: "t5", title: "Collect remaining guest addresses", due: iso(5), done: false, category: "Guests" },
      { id: "t6", title: "Send save-the-dates", due: iso(30), done: false, category: "Guests", dependsOn: ["t5"] },
      { id: "t7", title: "Reserve hotel room block", due: iso(45), done: false, category: "Guests" },
      { id: "t8", title: "Book hair & makeup trial", due: iso(90), done: false, category: "Attire" },
    ],
    decisions: [
      { id: "d1", question: "Buffet or plated dinner?", options: ["Buffet", "Plated", "Family style"], decideBy: iso(10) },
      { id: "d2", question: "Invite C-list after first RSVPs?", options: ["Yes, wave 2", "No"], decideBy: iso(60) },
      { id: "d3", question: "Ceremony music", options: ["String quartet", "Band acoustic set"], decided: "String quartet" },
    ],
    vendors: [
      { id: "v1", category: "Venue", name: "Hartwell House", stage: "booked", rating: 5 },
      { id: "v2", category: "Photography", name: "Linden & Light Studio", stage: "booked", rating: 5, quote: $(5200) },
      { id: "v3", category: "Catering", name: "Copper Spoon Catering", stage: "proposal", quote: $(16800) },
      { id: "v4", category: "Music", name: "The Velvet Hour", stage: "meeting", quote: $(6000) },
      { id: "v5", category: "Music", name: "Northside Strings", stage: "contacted" },
      { id: "v6", category: "Florals", name: "Fern & Field", stage: "researching" },
    ],
    appointments: [
      { id: "a1", title: "Catering tasting", date: iso(6), time: "17:30", where: "Copper Spoon kitchen" },
      { id: "a2", title: "Dress fitting", date: iso(21), time: "11:00" },
      { id: "a3", title: "Band call", date: iso(1), time: "19:00" },
    ],
    activity: [
      { at: new Date(today.getTime() - 3600e3).toISOString(), text: "Catherine Ellis RSVP'd yes (chicken)" },
      { at: new Date(today.getTime() - 86400e3).toISOString(), text: "Photographer deposit marked paid" },
    ],
    dashboard: WIDGETS.map((id) => ({ id })),
    flags: { hasRainPlan: false, hasDayOfTimeline: false, outdoorElements: true },
  };
}
