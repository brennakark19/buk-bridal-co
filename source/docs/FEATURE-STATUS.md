# Feature status

**Working** = built, tested, usable now. **Partial** = some of it works (details listed). **Planned** = not built; nothing in the UI pretends it exists.

## Phase 1 — Sellable foundation

| Feature | Status | Notes |
|---|---|---|
| Storefront (BUK Bridal Co. brand, sister to BUK Design Co.) | Working | New headline and taglines. The Essential / Signature / Bespoke BUK. "Why BUK" comparison. Prices show "announced soon". |
| Interactive demo (fictional couple, clearly labeled) | Working | Saves only in the visitor's browser. |
| Onboarding questionnaire → personal BUK | Working | Builds a checklist timed back from the date and a starting budget. Saved in the browser. |
| Headquarters dashboard | Working | 12 widgets: drag, arrow buttons, hide/show. Includes countdown, progress, appointments, this-week and overdue tasks, payments due, budget, RSVPs and capacity, decisions, vendor bookings, "What am I forgetting?", activity and quick links. |
| Wedding budget | Working | Covers: <ul><li>true costs (tax, service fee, gratuity, delivery fee)</li><li>status</li><li>payment schedule with "mark paid"</li><li>cushion %</li><li>category breakdown</li><li>"What if…?" simulator, which changes nothing until you apply it and can be undone</li><li>CSV export and print</li></ul>Personal finances were removed at the owner's request. |
| Guests | Working | Covers: <ul><li>households</li><li>A/B/C tiers</li><li>plus-ones and children</li><li>meals and dietary needs</li><li>RSVPs</li><li>capacity: confirmed, worst case and an estimate</li><li>invitation-wave suggestions the couple must approve; nothing is ever sent</li><li>duplicate detection</li><li>CSV import/export with formula-injection protection</li><li>bulk edit</li><li>mailing labels</li></ul> |
| Checklist | Working | Overdue / this week / later / done views. Dependencies with loop detection. Moving a date proposes shifting the tasks that depend on it. Appointments. |
| Vendors | Working | Pipeline stages, details, own rating, side-by-side comparison, meeting-questions template. |
| Decision Center + "What am I forgetting?" | Working | Each reminder shows its reason. |
| Undo + recent activity | Working | Every change. |
| Data export / restore / delete | Working | JSON download and restore. |
| Database schema + row-level security | Working (tested) | 13 automated isolation tests on a real Postgres engine. |
| Sign-in (email link) | Partial | Code is complete. Needs a Supabase project + keys. |
| Admin dashboard | Partial | Code is complete. Shows accounts, orders, packages and audit log, with no private planning data. Needs Supabase. |
| Payments (Stripe Checkout + webhook) | Partial | Code is complete. Refuses until prices are approved and keys are added. |
| Planner cloud sync (planner ↔ Supabase) | Planned | The planner currently saves in the browser. **Required before selling.** |
| Accessibility | Partial | Keyboard focus, labels, skip link and reduced motion are done. A full audit with a screen reader is still needed. |
| PWA | Partial | Manifest and icon are done. Offline support is not. |

## Planner tabs (Allman-style, themed by design collection) — Working
- Overview: cover photo upload, "The ___s", date, location, live countdown, key numbers, arrangeable sections
- Vision board: palette swatches + inspiration photo upload (photos resized in the browser)
- Weekend: day-by-day schedule
- Budget: big total, breakdown bars, true-cost lines, payments
- Timeline: To do → Waiting → Done, hide finished, appointments
- Guest list, Wedding party, Vendors (table with status + contacts), Registry (links + gift / thank-you tracking), Honeymoon fund (goal, gifts, thank-yous), Notes, Decisions
- Your website: intake form for the official guest website. **Partial:** sending opens a pre-filled email to BUK; it will post to the admin dashboard once the database is connected.
- Example guest website with RSVP, registry and honeymoon fund — **example only** (RSVPs stay in the visitor's browser).

## Next (Phase 2, reprioritised after the Zola comparison)
- Guest website with online RSVP, kept separate from private data
- Address-collection link
- Seating chart (drag and drop)
- Registry links
- Collaborator invites with roles (the permission rules are already in the database)
- Vision board
- Weekly email summary
- Coordinator binder PDF

## Later (Phases 3–4)
- Concierge AI: consent first, never invents details, asks before changing anything
- Contract upload and extraction, verified by the couple before it touches the budget; not legal advice
- Reception designer, smart timeline templates, bridal party portal
- Custom domains, Forever BUK keepsake, planner pro accounts

## Removed by owner decision
- Family/individual contributions, savings goals, monthly savings and cash-flow forecasting. BUK only tracks the wedding's own numbers.
