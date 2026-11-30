// Guest management + invitation strategy. Pure functions.
// IMPORTANT: attendance numbers here are ESTIMATES from the couple's own
// assumptions. Nothing in this module invites anyone. Invitation waves are
// suggestions the couple must approve guest-by-guest.

export type Tier = "A" | "B" | "C";
export type Rsvp = "not_invited" | "invited" | "attending" | "declined" | "no_response";

export interface Guest {
  id: string;
  householdId?: string;
  first: string;
  last: string;
  relationship?: string; // e.g. "Bride family", "Groom friends"
  tier: Tier;
  priority?: number; // 1 = highest
  plusOneAllowed?: boolean;
  plusOneName?: string;
  isChild?: boolean;
  meal?: string;
  dietary?: string;
  accessibility?: string;
  email?: string;
  phone?: string;
  address?: string;
  /** Event ids this guest is invited to. */
  events?: string[];
  rsvp: Rsvp;
  wave?: number; // invitation wave they were (or will be) sent in
  giftReceived?: string;
  thankYouSent?: boolean;
}

/** People a guest record represents (guest + plus-one if allowed). */
export const headcount = (g: Guest) => 1 + (g.plusOneAllowed ? 1 : 0);

export interface Assumptions {
  /** Expected % attending by tier, 0-100. Couple-provided. */
  attendPct: Record<Tier, number>;
  /** Extra adjustment for out-of-town guests etc. is left to the couple. */
}

export const DEFAULT_ASSUMPTIONS: Assumptions = { attendPct: { A: 90, B: 75, C: 65 } };

export interface CapacitySummary {
  capacity: number;
  invitedPeople: number;
  confirmed: number; // attending (incl plus-ones)
  declined: number;
  pending: number; // invited, no answer yet
  /** confirmed + expected share of pending, using the couple's assumptions. */
  estimatedAttendance: number;
  /** Worst case: every invited person who hasn't declined comes. */
  worstCase: number;
  remainingSeatsWorstCase: number;
  warnings: string[];
}

export function capacitySummary(guests: Guest[], capacity: number, a: Assumptions = DEFAULT_ASSUMPTIONS): CapacitySummary {
  let invitedPeople = 0,
    confirmed = 0,
    declined = 0,
    pending = 0,
    expectedPending = 0;
  for (const g of guests) {
    if (g.rsvp === "not_invited") continue;
    const n = headcount(g);
    invitedPeople += n;
    if (g.rsvp === "attending") confirmed += n;
    else if (g.rsvp === "declined") declined += n;
    else {
      pending += n;
      expectedPending += (n * a.attendPct[g.tier]) / 100;
    }
  }
  const estimatedAttendance = Math.round(confirmed + expectedPending);
  const worstCase = confirmed + pending;
  const warnings: string[] = [];
  if (confirmed > capacity) warnings.push(`Confirmed guests (${confirmed}) already exceed venue capacity (${capacity}).`);
  else if (worstCase > capacity)
    warnings.push(
      `If everyone who hasn't answered says yes, you would have ${worstCase} guests — ${worstCase - capacity} over capacity.`,
    );
  if (estimatedAttendance > capacity * 0.95 && estimatedAttendance <= capacity)
    warnings.push("Estimated attendance is within 5% of capacity. Hold off on new invitations until more RSVPs arrive.");
  return {
    capacity,
    invitedPeople,
    confirmed,
    declined,
    pending,
    estimatedAttendance,
    worstCase,
    remainingSeatsWorstCase: capacity - worstCase,
    warnings,
  };
}

/**
 * Suggests who COULD go in the next wave without exceeding capacity in the
 * worst case (everyone not-yet-declined attends). Deliberately conservative:
 * it never counts on predicted declines to make room. Returns suggestions only.
 */
export function suggestNextWave(guests: Guest[], capacity: number): { suggested: Guest[]; seatsAvailable: number; note: string } {
  const s = capacitySummary(guests, capacity);
  let seats = s.remainingSeatsWorstCase;
  const candidates = guests
    .filter((g) => g.rsvp === "not_invited")
    .sort((x, y) => x.tier.localeCompare(y.tier) || (x.priority ?? 99) - (y.priority ?? 99) || x.last.localeCompare(y.last));
  const suggested: Guest[] = [];
  for (const g of candidates) {
    const n = headcount(g);
    if (n <= seats) {
      suggested.push(g);
      seats -= n;
    }
  }
  const note =
    s.remainingSeatsWorstCase <= 0
      ? "No guaranteed seats are open. Wait for more RSVPs (especially declines) before inviting anyone else."
      : `${s.remainingSeatsWorstCase} seat(s) are open even if every pending guest says yes. These are suggestions — you choose who is invited.`;
  return { suggested, seatsAvailable: Math.max(0, s.remainingSeatsWorstCase), note };
}

export function tierCounts(guests: Guest[]) {
  const out: Record<Tier, { records: number; people: number }> = {
    A: { records: 0, people: 0 },
    B: { records: 0, people: 0 },
    C: { records: 0, people: 0 },
  };
  for (const g of guests) {
    out[g.tier].records++;
    out[g.tier].people += headcount(g);
  }
  return out;
}

export function mealCounts(guests: Guest[]) {
  const m = new Map<string, number>();
  for (const g of guests) if (g.rsvp === "attending" && g.meal) m.set(g.meal, (m.get(g.meal) || 0) + 1);
  return Object.fromEntries(m);
}

// ---------- duplicates ----------

const norm = (s = "") => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Groups of guest ids that look like the same person (same name, or same email/phone). */
export function findDuplicates(guests: Guest[]): string[][] {
  const keyMap = new Map<string, string[]>();
  const add = (k: string, id: string) => {
    if (!k) return;
    const arr = keyMap.get(k) || [];
    if (!arr.includes(id)) arr.push(id);
    keyMap.set(k, arr);
  };
  for (const g of guests) {
    add("n:" + norm(g.first) + "|" + norm(g.last), g.id);
    if (g.email) add("e:" + g.email.trim().toLowerCase(), g.id);
    if (g.phone) add("p:" + g.phone.replace(/\D/g, "").slice(-10), g.id);
  }
  // merge overlapping groups
  const groups: Set<string>[] = [];
  for (const ids of keyMap.values()) {
    if (ids.length < 2) continue;
    const hit = groups.find((gr) => ids.some((i) => gr.has(i)));
    if (hit) ids.forEach((i) => hit.add(i));
    else groups.push(new Set(ids));
  }
  return groups.map((g) => [...g]);
}

// ---------- CSV ----------

export const CSV_COLUMNS = [
  "first", "last", "relationship", "tier", "priority", "plusOneAllowed", "isChild",
  "meal", "dietary", "accessibility", "email", "phone", "address", "rsvp",
] as const;

function csvCell(v: unknown): string {
  const s = v === undefined || v === null ? "" : String(v);
  // Neutralize spreadsheet formula injection.
  const safe = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCSV(guests: Guest[]): string {
  const rows = [CSV_COLUMNS.join(",")];
  for (const g of guests) rows.push(CSV_COLUMNS.map((c) => csvCell(g[c as keyof Guest])).join(","));
  return rows.join("\n");
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

/** Imports guests from CSV with a header row. Unknown columns are ignored. Returns errors per row. */
export function importCSV(text: string, makeId: () => string): { guests: Guest[]; errors: string[] } {
  const rows = parseCSV(text);
  if (!rows.length) return { guests: [], errors: ["The file is empty."] };
  const header = rows[0].map((h) => h.trim().toLowerCase().replace(/[^a-z]/g, ""));
  const idx = (names: string[]) => header.findIndex((h) => names.includes(h));
  const col = {
    first: idx(["first", "firstname", "givenname"]),
    last: idx(["last", "lastname", "surname", "familyname"]),
    name: idx(["name", "fullname", "guest"]),
    relationship: idx(["relationship", "group", "side"]),
    tier: idx(["tier", "list"]),
    email: idx(["email", "emailaddress"]),
    phone: idx(["phone", "phonenumber", "mobile"]),
    address: idx(["address", "mailingaddress"]),
    meal: idx(["meal"]),
    dietary: idx(["dietary", "diet", "allergies"]),
    plusOne: idx(["plusoneallowed", "plusone", "guest"]),
  };
  const guests: Guest[] = [];
  const errors: string[] = [];
  rows.slice(1).forEach((r, i) => {
    const get = (k: number) => (k >= 0 ? (r[k] || "").trim() : "");
    let first = get(col.first),
      last = get(col.last);
    if (!first && col.name >= 0) {
      const parts = get(col.name).split(/\s+/);
      first = parts.shift() || "";
      last = parts.join(" ");
    }
    if (!first) {
      errors.push(`Row ${i + 2}: missing a first name — skipped.`);
      return;
    }
    const t = get(col.tier).toUpperCase();
    const email = get(col.email);
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.push(`Row ${i + 2}: "${email}" doesn't look like an email — kept, please check.`);
    guests.push({
      id: makeId(),
      first,
      last,
      relationship: get(col.relationship) || undefined,
      tier: (["A", "B", "C"].includes(t) ? t : "A") as Tier,
      email: email || undefined,
      phone: get(col.phone) || undefined,
      address: get(col.address) || undefined,
      meal: get(col.meal) || undefined,
      dietary: get(col.dietary) || undefined,
      plusOneAllowed: /^(y|yes|true|1)$/i.test(get(col.plusOne)),
      rsvp: "not_invited",
    });
  });
  return { guests, errors };
}

/** Avery 5160-style address label text, one per household (or guest without household). */
export function mailingLabels(guests: Guest[]): { name: string; address: string }[] {
  const byHouse = new Map<string, Guest[]>();
  for (const g of guests) {
    if (g.rsvp === "not_invited" || !g.address) continue;
    const k = g.householdId || g.id;
    byHouse.set(k, [...(byHouse.get(k) || []), g]);
  }
  return [...byHouse.values()].map((members) => {
    const lasts = [...new Set(members.map((m) => m.last))];
    const name =
      members.length === 1
        ? `${members[0].first} ${members[0].last}`
        : lasts.length === 1
          ? `The ${lasts[0]} Family`
          : members.map((m) => `${m.first} ${m.last}`).join(" & ");
    return { name, address: members[0].address! };
  });
}
