// Runs the real migration in an embedded Postgres (PGlite) and checks that
// Row Level Security keeps customers apart. auth.uid() is simulated the same
// way Supabase does it: from a per-request JWT claim setting.
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const A = "00000000-0000-0000-0000-00000000000a"; // couple A owner
const B = "00000000-0000-0000-0000-00000000000b"; // couple B owner
const P = "00000000-0000-0000-0000-00000000000c"; // A's planner
const F = "00000000-0000-0000-0000-00000000000d"; // A's family viewer
const ADMIN = "00000000-0000-0000-0000-0000000000ad";
let db: PGlite;
let wA = "", wB = "";

async function as<T = Record<string, unknown>>(uid: string, sql: string, params: unknown[] = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid}', false); set role authenticated;`);
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec("reset role;");
  }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role authenticated; create role anon;
    create schema auth;
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated, anon;
  `);
  await db.exec(readFileSync(join(__dirname, "../supabase/migrations/0001_core.sql"), "utf8"));
  await db.exec(`
    grant usage on schema public to authenticated, anon;
    grant select, insert, update, delete on all tables in schema public to authenticated;
    grant usage, select on all sequences in schema public to authenticated;
    insert into auth.users(id) values ('${A}'),('${B}'),('${P}'),('${F}'),('${ADMIN}');
    insert into public.profiles(id, is_admin) values ('${A}',false),('${B}',false),('${P}',false),('${F}',false),('${ADMIN}',true);
  `);
  // Each couple creates their own wedding through RLS, like the real app.
  wA = (await as<{ id: string }>(A, `insert into weddings(display_name, created_by) values ('A wedding', $1) returning id`, [A]))[0].id;
  await as(A, `insert into wedding_members(wedding_id,user_id,role) values ($1,$2,'owner')`, [wA, A]);
  wB = (await as<{ id: string }>(B, `insert into weddings(display_name, created_by) values ('B wedding', $1) returning id`, [B]))[0].id;
  await as(B, `insert into wedding_members(wedding_id,user_id,role) values ($1,$2,'owner')`, [wB, B]);
  await as(A, `insert into wedding_members(wedding_id,user_id,role) values ($1,$2,'planner'),($1,$3,'family')`, [wA, P, F]);
  await as(A, `insert into budget_lines(wedding_id,category,item,base_cents) values ($1,'Venue','Gypsy',1000000)`, [wA]);
  const g = await as<{ id: string }>(A, `insert into guests(wedding_id,first_name) values ($1,'Delaney') returning id`, [wA]);
  await as(A, `insert into guest_contacts(guest_id,wedding_id,address) values ($1,$2,'1 Private Lane')`, [g[0].id, wA]);
  await as(B, `insert into budget_lines(wedding_id,category,item,base_cents) values ($1,'Venue','Other',500)`, [wB]);
}, 60_000);

describe("customer isolation (RLS)", () => {
  it("each couple sees only their own wedding and budget", async () => {
    expect((await as(A, "select id from weddings")).map((r) => r.id)).toEqual([wA]);
    expect((await as(B, "select item from budget_lines")).map((r) => r.item)).toEqual(["Other"]);
  });
  it("a couple cannot read another couple's rows even by id", async () => {
    expect(await as(B, "select * from budget_lines where wedding_id = $1", [wA])).toHaveLength(0);
    expect(await as(B, "select * from guest_contacts where wedding_id = $1", [wA])).toHaveLength(0);
  });
  it("a couple cannot write into another couple's wedding", async () => {
    await expect(as(B, `insert into budget_lines(wedding_id,category,item) values ($1,'x','hack')`, [wA])).rejects.toThrow(/row-level security/);
    const updated = await as(B, `update budget_lines set item='hacked' where wedding_id=$1 returning id`, [wA]);
    expect(updated).toHaveLength(0);
  });
  it("a user cannot add themselves to someone else's wedding", async () => {
    await expect(as(B, `insert into wedding_members(wedding_id,user_id,role) values ($1,$2,'owner')`, [wA, B])).rejects.toThrow();
  });
  it("cross-tenant references are rejected", async () => {
    const lineB = (await as<{ id: string }>(B, "select id from budget_lines"))[0].id;
    await expect(as(A, `insert into payments(wedding_id,budget_line_id,amount_cents) values ($1,$2,100)`, [wA, lineB])).rejects.toThrow(/mismatch/);
  });
  it("users cannot make themselves admin", async () => {
    await expect(as(A, `update profiles set is_admin=true where id=$1`, [A])).rejects.toThrow(/admin/);
  });
});

describe("roles inside a wedding", () => {
  it("planner can read but not edit the budget", async () => {
    expect(await as(P, "select * from budget_lines")).toHaveLength(1);
    expect(await as(P, "update budget_lines set base_cents=1 returning id")).toHaveLength(0);
  });
  it("family can see the guest list but not addresses or the budget", async () => {
    expect(await as(F, "select * from guests")).toHaveLength(1);
    expect(await as(F, "select * from guest_contacts")).toHaveLength(0);
    expect(await as(F, "select * from budget_lines")).toHaveLength(0);
  });
  it("only owners manage members", async () => {
    await expect(as(P, `insert into wedding_members(wedding_id,user_id,role) values ($1,$2,'owner')`, [wA, B])).rejects.toThrow();
  });
});

describe("admin least-privilege", () => {
  it("admin sees account metadata but not private planning data", async () => {
    expect((await as(ADMIN, "select id from weddings")).length).toBe(2);
    expect(await as(ADMIN, "select * from budget_lines")).toHaveLength(0);
    expect(await as(ADMIN, "select * from guest_contacts")).toHaveLength(0);
  });
  it("a couple-granted support window opens read access and is audit-logged", async () => {
    await as(A, `insert into support_grants(wedding_id,granted_by,reason,expires_at) values ($1,$2,'help import',now()+interval '1 hour')`, [wA, A]);
    expect(await as(ADMIN, "select * from budget_lines")).toHaveLength(1); // only A's
    expect(await as(ADMIN, "update budget_lines set item='x' returning id")).toHaveLength(0); // still read-only
    const log = await as<{ action: string }>(ADMIN, "select action from admin_audit_log");
    expect(log.map((l) => l.action)).toContain("support_grant_created");
    expect(await as(A, "select * from admin_audit_log")).toHaveLength(0);
  });
  it("the audit log cannot be edited or deleted", async () => {
    expect(await as(ADMIN, "delete from admin_audit_log returning id")).toHaveLength(0);
  });
  it("package prices are null until approved", async () => {
    const p = await as<{ price_cents: number | null; price_approved: boolean }>(A, "select price_cents, price_approved from packages");
    expect(p.every((x) => x.price_cents === null && !x.price_approved)).toBe(true);
    await expect(as(A, "update packages set price_cents=1 returning slug")).resolves.toHaveLength(0);
  });
});
