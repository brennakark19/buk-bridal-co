import { describe, it, expect } from "vitest";
import { capacitySummary, suggestNextWave, findDuplicates, toCSV, importCSV, parseCSV, mailingLabels, type Guest } from "../src/lib/guests";
import { bucketTasks, blocked, findCycle, proposeShift, whatAmIForgetting, type Task } from "../src/lib/tasks";
import { can, toPublicGuest, canManageMembers } from "../src/lib/permissions";

const g = (id: string, over: Partial<Guest> = {}): Guest => ({ id, first: id, last: "Test", tier: "A", rsvp: "invited", ...over });

describe("guest capacity", () => {
  const list = [
    g("a", { rsvp: "attending", plusOneAllowed: true }), // 2 confirmed
    g("b", { rsvp: "declined" }),
    g("c", { tier: "B" }), // pending 1 @75%
    g("d", { tier: "C", plusOneAllowed: true }), // pending 2 @65%
    g("e", { rsvp: "not_invited" }),
  ];
  it("computes confirmed, pending, worst case and estimate", () => {
    const s = capacitySummary(list, 10);
    expect(s.invitedPeople).toBe(6);
    expect(s.confirmed).toBe(2);
    expect(s.declined).toBe(1);
    expect(s.pending).toBe(3);
    expect(s.worstCase).toBe(5);
    expect(s.estimatedAttendance).toBe(Math.round(2 + 0.75 + 1.3));
    expect(s.warnings).toHaveLength(0);
  });
  it("warns when the worst case exceeds capacity", () => {
    expect(capacitySummary(list, 4).warnings[0]).toMatch(/1 over capacity/);
  });
  it("never suggests more people than worst-case open seats (no counting on predicted declines)", () => {
    const extra = Array.from({ length: 6 }, (_, i) => g("x" + i, { rsvp: "not_invited", tier: i < 3 ? "B" : "A" }));
    const w = suggestNextWave([...list, ...extra], 8);
    expect(w.seatsAvailable).toBe(3);
    expect(w.suggested.reduce((s, x) => s + (x.plusOneAllowed ? 2 : 1), 0)).toBeLessThanOrEqual(3);
    expect(w.suggested[0].tier).toBe("A"); // A-list first
    // capacity full → nothing suggested
    expect(suggestNextWave(list, 5).suggested).toHaveLength(0);
  });
});

describe("guest data tools", () => {
  it("detects duplicates by name, email or phone", () => {
    const d = findDuplicates([
      g("1", { first: "Sam", last: "Lee" }),
      g("2", { first: "sam", last: "lee " }),
      g("3", { first: "Samuel", last: "Lee", phone: "(231) 555-0100" }),
      g("4", { first: "Other", last: "X", phone: "2315550100" }),
    ]);
    expect(d.map((x) => x.sort())).toEqual(expect.arrayContaining([["1", "2"], ["3", "4"]]));
  });
  it("round-trips CSV with quotes/commas and blocks formula injection", () => {
    const csv = toCSV([g("1", { first: 'Ann "AJ"', last: "Smith, Jr", relationship: "=HYPERLINK(1)" })]);
    expect(csv).toContain("\"'=HYPERLINK(1)\"".replace(/"/g, "")); // prefixed with '
    const rows = parseCSV(csv);
    expect(rows[1][0]).toBe('Ann "AJ"');
    expect(rows[1][1]).toBe("Smith, Jr");
  });
  it("imports flexible headers and reports bad rows", () => {
    let n = 0;
    const r = importCSV("Name,Email,Tier\nJane Doe,jane@x.com,b\n,nobody@x.com,A\nBob Ray,not-an-email,C", () => "id" + n++);
    expect(r.guests).toHaveLength(2);
    expect(r.guests[0]).toMatchObject({ first: "Jane", last: "Doe", tier: "B", rsvp: "not_invited" });
    expect(r.errors.join(" ")).toMatch(/Row 3/);
    expect(r.errors.join(" ")).toMatch(/not-an-email/);
  });
  it("makes one label per household", () => {
    const l = mailingLabels([
      g("1", { householdId: "h", first: "Ann", last: "Ray", address: "1 Main" }),
      g("2", { householdId: "h", first: "Tom", last: "Ray", address: "1 Main" }),
      g("3", { address: "2 Oak", first: "Solo", last: "Pine" }),
    ]);
    expect(l).toEqual([{ name: "The Ray Family", address: "1 Main" }, { name: "Solo Pine", address: "2 Oak" }]);
  });
});

describe("tasks", () => {
  const today = new Date(2027, 5, 10);
  const tasks: Task[] = [
    { id: "venue", title: "Book venue", due: "2027-06-01", done: false },
    { id: "photo", title: "Book photographer", due: "2027-06-12", done: false, dependsOn: ["venue"] },
    { id: "std", title: "Save the dates", due: "2027-06-20", done: false, dependsOn: ["photo"] },
    { id: "x", title: "Done thing", done: true },
  ];
  it("buckets overdue / this week / later", () => {
    const b = bucketTasks(tasks, today);
    expect(b.overdue.map((t) => t.id)).toEqual(["venue"]);
    expect(b.thisWeek.map((t) => t.id)).toEqual(["photo"]);
    expect(b.later.map((t) => t.id)).toEqual(["std"]);
  });
  it("reports blocked tasks and cycles", () => {
    expect(blocked(tasks).map((b) => b.task.id)).toEqual(["photo", "std"]);
    expect(findCycle(tasks)).toBeNull();
    expect(findCycle([{ id: "a", title: "", done: false, dependsOn: ["b"] }, { id: "b", title: "", done: false, dependsOn: ["a"] }])).not.toBeNull();
  });
  it("proposes cascading shifts without mutating", () => {
    const p = proposeShift(tasks, "venue", "2027-06-25");
    expect(p.map((x) => x.id)).toEqual(["photo", "std"]);
    expect(p[1].to).toBe("2027-06-27");
    expect(tasks[0].due).toBe("2027-06-01");
  });
  it("what-am-I-forgetting explains each flag", () => {
    const r = whatAmIForgetting({
      weddingDate: "2028-12-09", venueBooked: true, guestCount: 210, capacity: 200, vendorCategoriesBooked: ["Venue"],
      hasBudget: true, hasEmergencyFund: false, guestsMissingAddress: 3, guestsMissingMeal: 0, attendingCount: 0,
      hasRainPlan: false, hasDayOfTimeline: false, hasMarriageLicenseTask: false, unpaidBalancesNoSchedule: 0, outdoorElements: true,
    }, new Date(2026, 10, 30));
    const ids = r.map((x) => x.id);
    expect(ids).toEqual(expect.arrayContaining(["cap", "emerg", "addr", "license", "rain"]));
    expect(ids).not.toContain("venue");
    expect(r.every((x) => x.because.length > 0)).toBe(true);
  });
});

describe("permissions", () => {
  it("restricts finance and addresses by role", () => {
    expect(can("owner", "budget", "edit")).toBe(true);
    expect(can("planner", "budget", "edit")).toBe(false);
    expect(can("planner", "budget", "read")).toBe(true);
    expect(can("family", "budget", "read")).toBe(false);
    expect(can("bridal_party", "guest_addresses", "read")).toBe(false);
    expect(can("viewer", "contracts", "read")).toBe(false);
    expect(can(null, "dashboard", "read")).toBe(false);
    expect(canManageMembers("partner")).toBe(false);
  });
  it("strips private fields for the public site", () => {
    const pub = toPublicGuest({ first: "A", last: "B", email: "a@b.c", address: "1 Main", phone: "1", dietary: "nuts", tier: "A" });
    expect(pub).toEqual({ first: "A", last: "B" });
  });
});
