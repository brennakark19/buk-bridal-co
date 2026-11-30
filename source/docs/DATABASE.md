# Database (Supabase / Postgres)

The migrations are in `supabase/migrations/`.

- `0001_core.sql`: tables, roles and row-level security (RLS). It is tested in `tests/rls-isolation.test.ts`.
- `0002_storage_and_auth.sql`: Supabase-only pieces, namely the private file bucket and the new-user trigger.

## Principles

- **Every customer row has a `wedding_id`.** Postgres RLS decides who can read or write it. The app's permission checks only hide buttons; the database is the real gate.
- **Wedding numbers only.** We store the budget lines and vendor payments, and nothing about personal finances: no incomes, savings, contributions or bank details.
- **Guest contact details** (email, phone, address, dietary needs, accessibility) live in `guest_contacts`, separate from `guests`. Roles that may see the list don't automatically see addresses.
- **Admins** can see accounts, orders and packages, but not planning data. Access to planning data needs a time-limited `support_grants` row created by the couple. Creating a grant is written to the append-only `admin_audit_log`.
- **Package prices** are null and `price_approved = false` until the owner approves them. Checkout refuses until then.

## Roles

| Role | Sees | Edits |
|---|---|---|
| owner | everything | everything, members, billing |
| partner | everything | everything except members and billing |
| planner | budget (read only), guests and addresses (addresses read only), vendors, contracts (read only), checklist, timeline, decisions | checklist, guests, vendors, vision, seating, timeline, decisions |
| family | dashboard, checklist, guest list (no addresses), vision, timeline | nothing |
| bridal_party | timeline, vision | nothing |
| viewer | dashboard, vision, timeline | nothing |

## Tables

| Group | Tables |
|---|---|
| People and access | `profiles`, `weddings`, `wedding_members`, `support_grants` |
| Catalogue and orders | `packages`, `orders` |
| Budget | `budget_lines`, `payments`, `finance_settings` (budget target + cushion %) |
| Guests | `households`, `guests`, `guest_contacts` |
| Planning | `tasks`, `decisions`, `vendors`, `documents`, `planner_items`, `dashboard_layouts`, `activity` |
| Admin | `admin_audit_log` |

Triggers stop a payment or a guest contact from pointing at another wedding's rows. Files go in the private `wedding-files` bucket under `<wedding_id>/<area>/…`, served through short-lived signed URLs only.
