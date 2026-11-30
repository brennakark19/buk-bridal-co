# BUK Bridal Co.

*Your something blue.* A private wedding planning website for couples, and a sister studio of [BUK Design Co.](https://bukdesignco.com)

Built with Next.js 16, TypeScript and Tailwind 4. It uses Supabase (Postgres, auth and row-level security) and Stripe Checkout. Fonts are self-hosted, so the site sends no requests to Google.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npx vitest run       # 40 tests: budget math, guest capacity, tasks, permissions, database isolation
npm run build
```

The storefront, demo, onboarding and planner all work without any keys. Sign-in, admin and checkout switch on when you fill in `.env.local`; copy `.env.example` to create it. Secret keys are only read on the server. Never commit `.env.local`.

## Connect the database (when ready)
1. Create a Supabase project.
2. In the SQL editor, run `supabase/migrations/0001_core.sql`, then `0002_storage_and_auth.sql`.
3. Put the URL, anon key and service-role key in `.env.local`.
4. To make yourself admin, run `update profiles set is_admin = true where id = '<your user id>';` in the SQL editor.

## Where things live
| | |
|---|---|
| `src/config/brand.ts` | Name, taglines, colours, packages. Prices stay `null` until approved. |
| `src/lib/finance.ts` | Budget math: true costs, payments due, what-if simulator |
| `src/lib/guests.ts` | Capacity, invitation waves, duplicates, CSV, labels |
| `src/lib/tasks.ts` | Checklist buckets, dependencies, "What am I forgetting?" |
| `src/lib/permissions.ts` | Role matrix (mirrors the database policies) |
| `src/app/demo/*` | The planner |
| `supabase/migrations` | Schema and security |
| `docs/` | Competitive analysis, feature status, roadmap, database guide |
