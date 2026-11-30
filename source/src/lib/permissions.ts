// Role-based permissions. This mirrors the database RLS policies so the UI can
// hide what a user can't do — but the DATABASE is the real gatekeeper.
// Never rely on this file alone for security.

export type Role = "owner" | "partner" | "planner" | "family" | "bridal_party" | "viewer";

export type Area =
  | "dashboard" | "checklist" | "budget" | "guests" | "guest_addresses" | "vendors"
  | "contracts" | "vision" | "seating" | "timeline" | "decisions" | "settings" | "members" | "billing";

export type Action = "read" | "edit";

// Read/edit matrix. Financial details and private documents are restricted by default.
const MATRIX: Record<Role, Partial<Record<Area, Action>>> = {
  owner: Object.fromEntries(
    ["dashboard","checklist","budget","guests","guest_addresses","vendors","contracts","vision","seating","timeline","decisions","settings","members","billing"].map((a) => [a, "edit"]),
  ) as Record<Area, Action>,
  partner: {
    dashboard: "edit", checklist: "edit", budget: "edit", guests: "edit", guest_addresses: "edit", vendors: "edit",
    contracts: "edit", vision: "edit", seating: "edit", timeline: "edit", decisions: "edit", settings: "edit", members: "read", billing: "read",
  },
  planner: {
    dashboard: "read", checklist: "edit", budget: "read", guests: "edit", guest_addresses: "read", vendors: "edit",
    contracts: "read", vision: "edit", seating: "edit", timeline: "edit", decisions: "edit",
  },
  family: { dashboard: "read", checklist: "read", guests: "read", vision: "read", timeline: "read" },
  bridal_party: { timeline: "read", vision: "read" },
  viewer: { dashboard: "read", vision: "read", timeline: "read" },
};

export function can(role: Role | undefined | null, area: Area, action: Action): boolean {
  if (!role) return false;
  const granted = MATRIX[role]?.[area];
  if (!granted) return false;
  return action === "read" ? true : granted === "edit";
}

/** Areas a role may see — used to build navigation. */
export function visibleAreas(role: Role): Area[] {
  return (Object.keys(MATRIX[role]) as Area[]).filter((a) => can(role, a, "read"));
}

/** Who may invite or remove collaborators. Only owners. */
export const canManageMembers = (role: Role | null | undefined) => role === "owner";

/**
 * Fields stripped from any guest record before it is shown on the PUBLIC
 * wedding website. Public pages must never expose these.
 */
export const PRIVATE_GUEST_FIELDS = ["email", "phone", "address", "dietary", "accessibility", "giftReceived", "notes", "tier", "priority"] as const;

export function toPublicGuest<T extends Record<string, unknown>>(g: T): Partial<T> {
  const out: Record<string, unknown> = { ...g };
  for (const f of PRIVATE_GUEST_FIELDS) delete out[f];
  return out as Partial<T>;
}

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  partner: "Partner",
  planner: "Planner",
  family: "Family (limited)",
  bridal_party: "Bridal party",
  viewer: "Viewer",
};
