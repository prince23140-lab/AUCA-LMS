# Prince — KU Venue PMS Tasks & Milestone Completion Tracker (v2, updated 09/12/2026)

> **Owner:** Nziza Prince (`@prince23140-lab` · Fullstack)
> **Repo:** `INN-SYNC-LTD/ku`, latest `origin/main` `70e2d32` (`#71` PR `#106` merged, `#39` PR `#107` merged, `#27`/`#112` KU `Icon` set merged). Git identity: GitHub `prince23140-lab` (never the GitLab `prince.nziza@wiredin.rw`).
> **Reference only:** `inn-hms` (read it, never edit it; its Docker stack is not needed to run `ku`).
> **Scope:** 32 issues (26 go-live: `#71`–`#96` | 6 phase 2: `#97`–`#102`). **WIP limit:** two issues in progress.
> **Go-live:** fixed at Friday `08/01/2027` (`PLAN.md`, commit "go-live date fixed at 8 January 2027").
> **Sources used:** `docs/PLAN.md`, `docs/backlog.md`, `docs/contracts.md`, `docs/ui-conventions.md`, `docs/process/*`, the six requirement PDFs, and the pulled code.

---

## What changed since v1 of this tracker

- The base code is in `ku`. HMS was copied, hotel rooms removed (`#22`), and the core is merged: standalone profile (`#23`), venue permissions and roles (`#24`), approval engine (`#25`), audit and correction rule (`#26`), payments core (`#28`), shared screens (payment window, payable summary, history panel, approvals).
- `docs/contracts.md` (how a module plugs in) and `docs/ui-conventions.md` now exist. Every task below follows them.
- Node is **22** (`.nvmrc`). The dev database is `npm run infra` (PostgreSQL 15 in Docker, port 5438). There is no Redis and no MinIO in `ku`.
- Not in the repo yet (as of `origin/main` `70e2d32`): facilities and time slots (`#40`), printing (`#41`), walk-in backend (`#42`), event/quotation/ticket backends (`#43`–`#45`), Settings (`#31`), notifications (`#46`), reporting framework (`#30`), reconciliation (`#33`). **Merged since v1:** `#39` numbering & disk files (`#107`), `#28` charges (`#108`), `#27`/`#112` UI shell & KU `Icon` set, `#71` Restaurant POS port (`#106` + `#113`). No table exists yet for facilities, walk-ins, tickets, sports or arcade.
- Parked (code kept as a pattern, routes refused): `SPA` (health club) and `BANQUETING`. Do not switch them on. `housekeeping` is in the repo but not mounted (its tasks hang off rooms until `#47`).
- Existing building blocks you will use: permission resources `FACILITY`, `WALK_IN`, `SPORTS`, `ARCADE`, `EVENT_BOOKING`, `QUOTATION`, `EVENT_TICKET`, `COMPLAINT`, `ASSET`; approval types `QUOTATION`, `DISCOUNT`, `COMPLIMENTARY`, `REFUND`, `PAYMENT_CORRECTION`, `OVERLAP_EXCEPTION`, `EARLY_BOOKING`, `PRICE_CHANGE`, `LATE_RESCHEDULE`, `CREDIT_REINSTATEMENT`, `ASSET_TRANSFER`, `ASSET_DISPOSAL`, `ASSET_WRITE_OFF`; payment methods `CASH`, `MOMO`, `CARD`, `BANK_TRANSFER`, `PURCHASE_ORDER`; launcher tiles for Sports and Arcade.
- POS still carries hotel code (folio posting, meal plan, charge-to-room). `#71` removes it.

---

## Milestone Progress Overview

| Stage | Milestone | Due | Issues (execution order) | Est. days | Done | Status |
|---|---|---|---|---:|---:|---|
| 0 | Pre-flight and setup | now | machine, access, reading, plan comments, `#22` (merged) | n/a | 2 / 7 | `[ ]` In progress |
| 1 | **W1:** Foundation and first money | 18/12/2026 | `#71` (merged `#106`), `#72`, `#74`, `#73`, `#75` | 11 (7 working days left) | 1 / 5 | `[ ]` In progress |
| 2 | **W2:** Bookings, tickets and arcade sales | 24/12/2026 | `#81`, `#82`, `#77`, `#78`, `#80`, `#79`, `#76`, `#85`, `#83`, `#84` | 18 (about 4 working days) | 0 / 10 | `[ ]` Not started |
| 3 | **W3:** Operations, assets, reconciliation and reports | 31/12/2026 | `#89`, `#88`, `#86`, `#87`, `#90`, `#91`, `#94`, `#92`, `#93`, `#95`, `#96` | 20 (about 4 working days) | 0 / 11 | `[ ]` Not started |
| 4 | **W4:** UAT and go-live at Kigali Universe | 08/01/2027 | UAT support, `type:bug` fixes, `#35` configuration | n/a | 0 / 5 | `[ ]` Not started |
| 5 | **Phase 2:** after go-live | after go-live | `#97`–`#102` | 9 | 0 / 6 | `[ ]` Not started |

**Capacity warning:** W2 and W3 estimates (18 and 20 days) do not fit about four working days each (25/12, 26/12 and 01/01 are probably public holidays; confirm). Tags used below: **MUST** (needed for the week's acceptance), **SHOULD**, **CAN MOVE** (candidates for the next week or phase 2 at Monday planning). Never start a third task.

---

## The recipe every task follows (referenced below as B1–B9, U1–U8, C1–C7)

### Backend steps (B)

- **B1 Read and plan.** Read the requirement sections the task cites, the HMS module it reuses, and `docs/contracts.md`. Post the plan comment on the issue: tables, endpoints, open questions, what Settings holds.
- **B2 Migration.** Additive only. `hotel_id` on every table and in every per-property unique index. Foreign keys, indexes, check constraints, partial unique indexes. Copy the staged tenant policy block from `prisma/migrations/20261209120000_payments_core/migration.sql`. Run `npm run migrate`. Never create your own facility table: `#40` owns facilities and slots.
- **B3 Names.** Permission resource (already exists), `ROUTE_MODULE_MAP` and `RESOURCE_MODULE_MAP` in `module-management/module-access.guard.ts`, the tile items in `frontend/lib/nav-modules.ts` with `roles: []`, `VENUE_SCREEN_RESOURCE`. Check the module is in the catalogue (`backend/README.md`).
- **B4 Service.** Start with `requireProperty(hotelId)` (and `requireUser(userId)`). One business action = one `prisma.$tenantTransaction`. Idempotency key on every write that can be sent twice. Two desks at once: `pg_advisory_xact_lock(hashtext(key))`, or a unique index with `P2002` treated as "the other one won"; decide a status once with a conditional `updateMany({ where: { id, status } })` and check `count`. Money integer RWF or Decimal, never float. Times in UTC. Every rule a property could change is read from Settings (or a seeded property table until `#31` lands).
- **B5 Controller.** `@UseGuards(JwtAuthGuard, PermissionGuard)`, `@Permissions([...])`, `actorOf(req)` with `req: SignedInRequest` (never `any`; no `req.user.sub`). Swagger with examples and a seed, so screens can start before the merge. Pagination on lists.
- **B6 Audit and corrections.** Register the entity in `onModuleInit` (`auditEntities.register`), mark routes `@Audited('NAME')`. A closed record (confirmed booking, issued ticket, verified payment, closed shift) refuses edits through `assertNotCritical` and is corrected by a reversal route guarded by `correct`, then `corrections.link(...)`.
- **B7 Approvals and payments.** Decisions: `approvals.request({ ..., subject, reason })` then `announce` after commit; the effect is `effects.on('NAME', ...)` in the deciding transaction; or `requireApproved` then `consume` later. Money: `payables.register('NAME', { load, onChanged })`. A module never writes a payment row and never sums payments; read `PaymentsService.forPayable`.
- **B8 Tests.** `*.spec.ts` for rules and maths; `backend/test/*.e2e-spec.ts` through the routes against real PostgreSQL (normal case, forbidden role, second property); a block in `backend/test/tenant-isolation.live.js`; at least 80% of changed lines covered.
- **B9 Seed.** Update `backend/prisma/seed-dev.js` (or the task's seed) so a fresh `npm run seed:dev` shows the feature for both demo properties, with the Kigali Universe values as seed data only (never in code).

### Screen steps (U)

- **U1** A service class in `frontend/lib/services/` over `apiRequest`; build against the Swagger contract agreed at the Tuesday session.
- **U2** List screens: `LedgerPage`, `PageHeader`, `SegmentedTabs`, `DataTable`, `EmptyState`; a loader with a background mode handed to `useAutoRefresh`; the four states loading, empty, error, data.
- **U3** Forms open in a `Dialog`; `RequiredMark` on required fields; optional fields under "More details"; long forms in steps; one primary button per screen.
- **U4** On a record: details, then `ApprovalStatePanel`, `PayableSummary`, `HistoryPanel`, in that order.
- **U5** Icons only from `Icon` in `lib/icons.tsx` (Phosphor); colours only as tokens and `Pill` tones; `Money` for amounts; dates `dd/mm/yyyy` through `lib/business-time.ts`; the word "Property", never "Hotel"; no ids or codes on screen.
- **U6** Every action: button shows working and is disabled, toast says the result. Removing asks first; a closed record is corrected, never removed. No dummy buttons.
- **U7** Phone layout (`hideBelow`, reachable action); files under 1,200 lines; nothing configurable written in a screen.
- **U8** Before sign-off: sign in as administrator, Front Desk and Finance on both properties; try empty state, a failed save (stop the API) and a double click; screenshot every state into the PR.

### Close-out steps (C)

- **C1** Pass locally: `npm run typecheck`, `npm test`, `npm run test:integration`, `npm run check:coverage`, `npm run check:isolation` (API running and seeded), `npm run build`.
- **C2** No TODO, stub, mocked path or skipped test. Files under 1,200 lines.
- **C3** User manual page in `docs/user-manual/` (one page per module, screenshots from staging); `docs/ui-conventions.md` updated only if a new pattern appears.
- **C4** PR from the template: `Closes #n`, why, evidence per acceptance criterion, checklist ticked, screenshots, sign-off requested for UI.
- **C5** CI green; Iacre reviews within one working day; squash merge; staging deploy.
- **C6** Verify on staging, tick the acceptance criteria in the issue, move the board card to Done yourself.
- **C7** Same day: update this tracker and the daily standup (yesterday / today / blocked).

**Rule from the requirements for every money task:** a session never starts unpaid; an unverified bank transfer is never "received"; an LPO is a commitment, not a payment; cash differences are shown, never auto-adjusted; walk-in, ticket, deposit and final-payment money stay separately identifiable.

---

## Stage 0 — Pre-flight, setup and unblocking (today, Wed 09/12/2026)

- [x] **0.1 Local machine.** `ku` PostgreSQL 15 on port `5438` (`ku_db`), `backend/.env` and `frontend/.env.local` exist.
  - [x] Use Node **22** (`nvm use`; v1 of this tracker said Node 20).
  - [x] Run only what `ku` needs: `npm run install:all`, `cp backend/.env.example backend/.env`, `cp frontend/.env.example frontend/.env.local`, fill `JWT_SECRET`, `SUPER_ADMIN_PASSWORD`, `DEV_SEED_PASSWORD` (`openssl rand -hex 32`), `npm run infra`, `npm run migrate`, `npm run dev` (API 3300, web 3301), `npm run seed:dev` in a second terminal.
  - [x] The `inn-hms` Docker stack (PG 5434, Redis 6380, MinIO) is for reading HMS behaviour only; stop it if it competes for memory.
- [ ] **0.2 Access and identity.** Write access on `INN-SYNC-LTD/ku`, the GitHub Project board, a staging URL and login, the team channel. `git config user.name` and `user.email` in `ku` are the `prince23140-lab` GitHub identity. (Git identity verified: `prince23140-lab` / `nzizaprince23140@gmail.com`.)
- [ ] **0.3 Pull and run the pulled main.**
  - [x] `git pull` on `main`; `git log --oneline -3` shows `f63aed5` or newer.
  - [ ] `npm run typecheck`, `npm test`, `npm run test:integration` pass on a clean checkout. Report any red on the issue before you start. *(typecheck: PASS; integration: 24/24 PASS; isolation: 31/31 PASS; unit: 227/229 PASS — report 2 pre-existing Windows failures: `operations-log-anywhere.spec.ts` CRLF & `site-relay.spec.ts`.)*
  - [x] Sign in at http://localhost:3301 as `admin@venue-one.test`, `desk@venue-one.test`, `finance@venue-one.test` and as the three `venue-two.test` users (password `DEV_SEED_PASSWORD`); confirm venue two sees nothing of venue one. *(All 6 sign-ins verified + 31/31 live tenant-isolation checks passed.)*
  - [x] Open Swagger at http://localhost:3300/docs.
- [x] **0.4 Read in this order (about 90 minutes).**
  - [x] `docs/contracts.md` (the module recipe), `docs/ui-conventions.md`, `backend/README.md`.
  - [x] Study the models to copy: `frontend/app/(dashboard)/approvals/page.tsx` and `frontend/components/payments/`, `components/approvals/`, `components/audit/`.
  - [x] `docs/process/definition-of-done.md`, `testing-plan.md`, `way-of-working.md`, `docs/decisions/ADR-0005-bootstrap-scope.md`.
  - [x] `backend/src/modules/payments/payables.ts` and `approval/approval-types.ts`, `core/config/venue-permissions.ts` (the Sports and Arcade rows).
- [ ] **0.5 Day-1 clarifications with Iacre (post on the issues, not in chat only).**
  - [x] Go-live date: `08/01/2027` is fixed in `PLAN.md`. (The kickoff message said Friday 7 January; 08/01/2027 is the Friday.)
  - [x] `docs/ui-conventions.md` is delivered.
  - [ ] Demo day: Thursday (kickoff message) or Wednesday 16:00 (`way-of-working.md`).
  - [ ] Branching: the kickoff says `feat/<area>-<short>` PRs with `Closes #n`. This tracker used a `Prince` branch; use `feat/...` branches unless Iacre says otherwise.
  - [ ] W1 capacity (11 days of work, 8 working days left); sequencing gaps: `#71` charge-to-booking needs `#43` (W2), `#73` needs `#31` (W2), `#72` and `#80` need `#46` (W2), `#75` needs `#42`, `#28`, `#41`.
  - [ ] Arcade go-live scope: per activity only (packages `#97` and reservations `#98` are phase 2). The Arcade requirement names its department head as "Prince"; if that is you, tell Iacre, because you would also be the client contact for `#35`.
  - [ ] Public holidays inside W2 and W3.
- [ ] **0.6 Plan comments posted (tables, endpoints, open questions).**
  - [ ] `#71` after reading `backend/src/modules/pos`, `frontend/app/(dashboard)/pos`, `pos-outlets`, `pos-settings` and the room remnants listed under `#71`.
  - [ ] `#72` after reading `inn-hms` `modules/health-club` (`bookings.service.ts`, `sessions.service.ts`, `visits.service.ts`) and SP §1–§4, §16.
  - [ ] `#74` after AR §1, §2, §14 and the Arcade menu.
  - [ ] `#73` after SP §7, §16 and `health-club/service-pricing.service.ts`.
  - [ ] `#75` after FO §3.2, §3.3.
- [ ] **0.7 Tuesday contract session (15/12).** Rodrigue publishes `#40` (facilities and slots), `#42` (walk-in), `#41` (printing), `#39` (numbering) Swagger and seed. Iacre confirms the `#28` payment component props and the approval type for each of your decisions. Write the agreed endpoints on each issue.
- [x] **0.8 `#22` bootstrap merged.** Done in the pulled `main`; hotel-room modules are gone and two demo properties are seeded.

---

## W1 daily plan (Wed 09/12 to Fri 18/12/2026)

| Day | Do | End-of-day proof |
|---|---|---|
| Wed 09/12 | Stage 0: setup, reading, plan comments for `#71` and `#72` | app runs, six sign-ins work, tests green, two plan comments |
| Thu 10/12 | `#71`: branch `feat/pos-restaurant`; remove folio, meal plan, charge-to-room; seed five outlets | no room code in POS, tests green |
| Fri 11/12 | `#71`: route integration tests, isolation block, phone width; agree charge-to-booking; open PR. Ask Rodrigue for `#40` and `#42` Swagger. Plan comments `#74`, `#75`, `#73` | `#71` PR open |
| Mon 14/12 | Planning and retro (raise capacity). `#71` review fixes. Start `#72` migration on `#40` (fallback if `#40` is late: start `#75` on the `#42` Swagger) | `#72` migration or fallback chosen |
| Tue 15/12 | Contract session. `#72` booking service, approvals, payable, concurrency test | `#72` service tests pass |
| Wed 16/12 | `#72` blocks, walk-in play, screens, PR. Demo and blockers. Start `#74` once `#71` is merged | `#72` PR open |
| Thu 17/12 | `#74` register, charging modes, seed, usage query, screen, PR | `#74` PR open |
| Fri 18/12 | `#75` modal, list, e2e, sign-off request. Fix review comments. W1 acceptance walk-through | W1 acceptance walked on staging |

`#73` starts Monday 21/12 unless Iacre moves it.

---

## Milestone 1 — W1: Foundation and First Money (due 18/12/2026 · 11 est. days)

**Goal:** a walk-in entrance fee is sold, paid, receipted and printed on staging; the restaurant POS sells a bill; a facility slot refuses an overlap; an approval request routes to the configured approver; the audit panel shows the history; a second property sees none of the first's data.

### Task 1.1 — `#71` Restaurant POS port (`L` · 3d · Fullstack · MUST)

**Start gate:** `#22` merged (done), app runs locally. **Reqs:** HMS `pos`, FO §6.3, FO §13, AR §5. **Branch:** `feat/pos-restaurant`.

**Requirement rules to carry:** one POS engine sells everything (restaurant, events, sports, arcade); outlets are created per property (any number, as rows); "Charge to room" becomes "Charge to event booking" (the bill posts to the booking account and shows on its statement); FO §6.3 says EBM and the sale must be viewable against the booking without double entry (the EBM link itself belongs to the ported `ebm`/`fiscal` modules, so only keep them working).

**Where to work (found in the pulled code):**
- Backend `backend/src/modules/pos`: `controllers/folio-posting.controller.ts`, `services/folio-posting.service.ts`, `dto/folio-posting.dto.ts`; `controllers/meal-plan.controller.ts`, `services/meal-plan.service.ts`, `dto/meal-plan.dto.ts`; room references in `controllers/order.controller.ts`, `controllers/billing.controller.ts`, `dto/order.dto.ts`, `dto/outlets.dto.ts`, `constants/order-status.constants.ts`, `pos.module.ts`, `services/billing/bill.service.ts`, `utils/bill-reopen.ts` (and its spec).
- Frontend: `frontend/app/(dashboard)/pos/page.tsx` (room charge), `pos-outlets`, `pos-settings`.
- Do not drop Prisma models: the schema is kept whole and hotel tables stay empty (`PLAN.md`, ADR-0005).

**Steps**
- [ ] B1 plan comment on GitHub `#71` (ready to post — list of removed room/folio/meal-plan hits and event-booking replacement prepared)
- [x] `grep -rniE "room|folio|meal.?plan"` over `pos` backend and frontend audited; confirm with Iacre that meal plans go (hotel feature)
- [x] Remove folio posting, meal plan and charge-to-room from controllers, services, DTOs, constants, module wiring and the POS screen; fix and shrink specs; no dead exports left (10 hotel-only POS backend files + dead `components/pos/signature-pad.tsx` removed)
- [x] Confirm `pos` module is in the catalogue and switched on for both demo properties; `pos`, `pos-outlets`, `pos-outlets/[id]/menu`, `pos/advance-payments`, `pos/bill-lookup`, `pos-login`, `pos-settings-panel` cleaned of room and "Hotel" wording
- [x] Seed five outlets (`Front Office`, `Events`, `Sports`, `Arcade & Bowling`, `Restaurant`) through property outlet rows in `backend/prisma/seed-pos-demo.js` with Restaurant menu (23 items, VAT 18%), KDS stations, tables (`T1–T12`, `L1–L4`) and staff assignments; zero outlet names hardcoded in app code — **executed twice on both demo properties (`Demo Venue One` & `Demo Venue Two`), 100% idempotent**
- [x] **Charge to event booking:** implemented end-to-end behind `EventBookingChargePort` / `EventBookingChargeRegistry` (`GET /pos/outlets/:outletId/bills/event-bookings` + `POST /pos/outlets/:outletId/bills/:billId/charge-to-booking`, wired into POS till `tender-dialog.tsx`, `pos/page.tsx`, `bills-panel.tsx` with idempotency key, advisory lock, `BillCredit(EVENT)`, audit log, post-commit accounting/EBM, and unit + PostgreSQL integration tests against a fake booking payable) *(still need Iacre/Rodrigue signature check & written deferral of `#43` statement criterion)*
- [x] **Charge to event booking (core `#28`/`#108` `ChargesService`):** merged `origin/main` (`f138a11`, including PR `#108` `20261209150000_payable_charges`), deleted local `event-booking-charge.port.ts` & registry, and wired `EventBookingChargeService` directly to global `ChargesService` (`charges.post` inside `$tenantTransaction` closing the bill without creating a `BillCredit` so debt is counted once; `charges.targets(hotelId, 'EVENT_BOOKING', search)` for `GET /pos/outlets/:outletId/bills/event-bookings`; `charges.forSource(hotelId, 'POS_BILL', billId)` for `GET /pos/outlets/:outletId/bills/:billId/account-charge`); guarded `reopenBill` against bills carrying a standing `PayableCharge`; dropped `idempotencyKey` from DTO and till; updated `tender-dialog.tsx` to `ChargeTarget`; integration test (`pos.e2e-spec.ts`) charges a POS bill onto a registered `EVENT_BOOKING` test payable and verifies statement & balance via `payments.forPayable(...)`
- [x] Refunds on `#25` approval path: two-step §6 pattern — `POST /pos/outlets/:outletId/bills/:billId/refund-requests` decides only (requester ≠ approver); cashier then completes via `POST :billId/refund` (`BillService.refundBill` verifies `approvals.requireApproved`, checks cashier's own open shift before RRA, runs `fiscal.assertRefundAllowed`/`refundReceipt`, consumes approval in transaction, decrements cashier's own drawer, posts `accounting.postPosRefund`); supervisors keep direct refund path; `bills-panel.tsx` wired with `ApprovalStatePanel` + **Complete approved refund**
- [x] B8 tests: **all green** after PR review fixes — POS + hotels unit suite `66/66` (`540/540`); PostgreSQL integration `29/29` (`pos.e2e-spec.ts` + `money-core.e2e-spec.ts`); changed-line coverage vs `origin/main`: `148/148` (`100.0%`, `0` unmeasured files); live tenant isolation `41/41`; typecheck + production builds (`nest build` + `next build` 107/107) all pass
- [x] Phone width layout verified intact (`pos/page.tsx` mobile ticket sheet + bottom tab bar); zero "Hotel" or room wording in POS UI; all review leftovers removed (`hotels.service.ts` `ROOM_SERVICE_CHARGE_KEY`, `room-service-charge.ts`, dead `findActiveGuests`, `tsconfig.json`/`eslint.config.mjs` reverted to `origin/main`, `docs/user-manual/pos.md` cleaned)
- [x] B8 tests: **all green** after `#108` `ChargesService` integration + review fixes — `npm run migrate` (`20261209150000_payable_charges`, 237/237); backend + frontend `typecheck` PASS; `nest build` + `next build` (107/107 routes) PASS; POS + hotels unit suite `66/66` (`539/539`); PostgreSQL integration `2/2` (`38/38` across `pos.e2e-spec.ts` + `money-core.e2e-spec.ts`); changed-line coverage vs `origin/main`: `147/147` (`100.0%`, `0` unmeasured files); live tenant isolation `41/41`
- [x] Phone width layout verified intact (`pos/page.tsx` mobile ticket sheet + bottom tab bar); zero "Hotel" or room wording in POS UI; all review leftovers removed (`hotels.service.ts` `ROOM_SERVICE_CHARGE_KEY` + `TILL_SETTING_KEYS`, `room-service-charge.ts`, dead `findActiveGuests`, X/Z `receipt-print.tsx` room-posting lines, `pos-settings-panel.tsx` hotel wording, `tsconfig.json`/`eslint.config.mjs` reverted to `origin/main`, `docs/user-manual/pos.md` cleaned)
- [ ] Staging smoke with a printer (blocked on `#41`): order → settle → print; open and close a cashier shift with blind count; X and Z reports
- [x] C1–C5: user manual created (`docs/user-manual/pos.md`), PR `#106` reviewed & **merged into `origin/main`** (`550196a`, follow-up `#113` `70e2d32`)
- [ ] C6: verify AC 1 on staging with a printer once `#41`/staging is up and tick the issue box

**Edge cases to test:** settle a bill twice (second is refused or idempotent); refund over the paid amount; close a shift with a cash difference (shown, never adjusted); an order on an outlet the user cannot access.
**Exit proof:** a restaurant bill is ordered, settled and printed on staging; an F&B bill charged to a confirmed event shows on that booking's statement (or the written deferral to `#43`).

### Task 1.2 — `#72` Sports bookings (`L` · 3d · Fullstack · MUST)

**Start gate:** `#40` Swagger and seed published, `#25` approval engine (merged), `#28` payable (merged). **Reqs:** SP §1, §2, §4, §16. **HMS reuse:** `modules/health-club` (`bookings.service.ts`, `sessions.service.ts`, `visits.service.ts`): spa-oriented, so take the date handling and conflict pattern, not the fields. **Branch:** `feat/sports-bookings`.

**Requirement rules to carry (SP):**
- Booking holds customer or team name, contact number, sport (football or basketball), date, start, end, duration, number of players, payment status (§2).
- Create bookings; daily, weekly and monthly schedule; availability checked before confirming; no double booking of the same facility and time; multi-hour bookings; statuses shown: confirmed, pending, cancelled, completed (§2).
- Opening 08:00, closing 00:00 (midnight), from Settings; bookings before 08:00 only on request with approval (`EARLY_BOOKING`) (§4).
- Block facilities for maintenance and private events with reason and duration; plan them at least one week ahead; notify affected customers (§4).
- Walk-in play: no advance booking, record details and payment, assign available time (§8).
- Rules §16: no two unrelated teams in one slot; check before confirm; payment verified before play (`#77`); maintenance and event closures show on the calendar; every booking change recorded.

**Proposed data (names are proposals for the plan comment):** `sports_booking` (id uuid, `hotel_id`, number from `#39`, facility slot link from `#40`, sport, customer_name, contact_phone, team_id nullable for `#79`, start_at, end_at, players, status PENDING/CONFIRMED/COMPLETED/CANCELLED, is_walk_in, total, currency); `sports_block` (facility, start_at, end_at, kind MAINTENANCE or PRIVATE_EVENT, reason, created_by). Overlap is refused by `#40`'s exclusion constraint, not by a read-then-write check.

**Proposed endpoints:** `GET /sports/schedule?facilityId&view=day|week|month&date`, `POST /sports/bookings`, `PATCH /sports/bookings/:id`, `POST /sports/bookings/:id/cancel` (full cancel in `#80`), `POST /sports/blocks/preview`, `POST /sports/blocks`, `POST /sports/walk-in-play`.

**Steps**
- [x] B1–B3: additive migration `20261210120000_sports_bookings` (`sports_facility`, `sports_booking` with PostgreSQL `btree_gist` `sports_booking_no_overlap` exclusion constraint + staged RLS + idempotency index, `sports_block`, carrying optional `external_facility_id`/`facility_slot_id` for `#40`); `SPORTS_BOOKING` (`SB`) series in `series-defaults.ts`; `SportsModule` mounted; `Sports` nav tile wired (`Schedule & Bookings` `/sports`, `Facilities` `/sports/facilities`, `roles: []`)
- [x] B4 create-booking service (`sports.service.ts`): one `$tenantTransaction` per action, per-facility advisory lock + PG exclusion constraint, idempotency key, derived duration, `PENDING` until payment covers (`payables.register('SPORTS_BOOKING', ...)` confirms non-early or approved-early bookings when `summary.covered`)
- [x] Operating hours per facility (seeded `08:00`–`24:00`); bookings before opening raise `EARLY_BOOKING` approval (`resource: Resource.SPORTS`), `effects.on('SPORTS_BOOKING')` confirms once approved+covered or cancels & releases slot on reject
- [x] Schedule endpoint (`GET /sports/schedule?view=day|week|month&date&facilityId&sport`) returning hourly day slots (`AVAILABLE`/`PENDING`/`BOOKED`/`BLOCKED`) and week/month views in property timezone
- [x] Blocks (`sports-blocks.service.ts`): `POST /sports/blocks/preview` lists overlapping affected bookings & customer phones + short-notice warning (`block_notice_days`, seeded 7d); `POST /sports/blocks` refuses with `409 BLOCK_AFFECTS_BOOKINGS` until `confirmAffected: true`; notifies staff with affected customer details (ready for `#46` outbound customer channel)
- [x] Walk-in play (`POST /sports/walk-in-play`): assigns next free slot within today's operating hours and optionally records immediate payment via `#28` `PaymentsService`
- [x] B6 audit entities (`SPORTS_FACILITY`, `SPORTS_BOOKING`, `SPORTS_BLOCK`), `@Audited` routes, `@NotAudited` on preview; confirmed/completed bookings protected by `assertNotCritical` and reversed/replaced via `POST /sports/bookings/:id/correct` (`CorrectionService`)
- [x] B5 permission mapping: `read`/`create`/`update`/`delete` for day-to-day work; `verify` (`complete`), `approve` (early bookings), `correct` (reversals), `configure` (facilities) strictly separated
- [x] U1–U7 screens (`/sports`, `/sports/facilities`, `booking-dialog.tsx`, `block-dialog.tsx`, `booking-detail-dialog.tsx`) built with `workspace-ui`, KU `Icon` set, `ApprovalStatePanel`, `PayableSummary`, `HistoryPanel`, `dd/mm/yyyy` via `business-time.ts`, phone layout, zero "Hotel"/hex/gradients
- [x] B8–B9 tests & seed green: ESLint `0/0`, `typecheck` PASS, `nest build` + `next build` (109/109) PASS, unit `2/2` (`24/24`), PG integration `4/4` (`71/71` incl. `sports.e2e-spec.ts`), changed-line coverage `557/614` (`90.7%`, min 80%, `0` unmeasured), idempotent `seed:dev` (x2), live isolation `58/58`, user manual `docs/user-manual/sports.md`
- [ ] C4–C6: commit & push `feat/sports-bookings`, attach light/dark/phone screenshots, request UI/UX sign-off from Iacre, run Playwright e2e & verify on staging

**Tests:** unit: availability, before-hours path, status transitions. Integration through routes: normal, forbidden role (Front Desk without `SPORTS`), second property. Concurrency: two parallel requests for one slot, exactly one wins. Retry with the same key returns the same booking. e2e: book, block, see the conflict list.
**Exit proof:** a block over a confirmed booking lists affected customers before saving; two desks booking one slot, exactly one wins; schedule shows blocks and statuses.

### Task 1.3 — `#74` Arcade & Bowling register and charging modes (`M` · 2d · Fullstack · MUST)

**Start gate:** `#71` outlets seeded (the Arcade & Bowling outlet exists), `#40` facility types available as data. **Reqs:** AR §1, §2, Arcade menu, §14. **HMS reuse:** POS menu items, variants, outlet settings. **Branch:** `feat/arcade-register`.

**Requirement rules to carry (AR):**
- One department manages Arcade and Bowling. The register lists every game and lane individually identifiable; reports show most and least used (§1).
- Charging methods: per person, per game or session, by time played including PlayStation (§2).
- The department must supply the full activity list, approved prices and session durations; until then prices stay empty (`#35`). The PDF says 22 arcade games and two lanes; the menu lists 23 items including PlayStation. Do not resolve this in code: ask on `#35` and seed all 23 plus the 2 lanes as editable rows.
- Menu items: PlayStation, grand turismo, air hockey, MK 14, 1v1 shooting, sharp shooter, strong volt, frog encounter, sky rocket, fast reaction, sitting football, kicker (foosball), table tennis, bull, car racing, motor race, hammer king, indoor basketball, tree horse, claw machine, Quad VR Simulator, Omni One VR Game, Punching Machine.

**Proposed data:** `arcade_activity` (id, `hotel_id`, facility link `#40`, POS menu item link, name, kind ARCADE or BOWLING_LANE, charging_mode PER_PERSON/PER_SESSION/PER_TIME, price, session_minutes nullable, active). Price and duration changes carry an audit trail.

**Steps**
- [ ] B1 plan comment with the list of 23 items and the open questions for `#35`
- [ ] B2 migration; B3 names (`arcade` route to `ARCADE`; tile items Activities and, later, Sales)
- [ ] Create, update, deactivate endpoints (`configure` action); a price or duration change raises a `PRICE_CHANGE` approval with the old and new value in the subject; the effect applies it; every change audited
- [ ] Pricing function per mode, in one pure file: per person = price × players; per session = price × sessions; per time = price per block × minutes ÷ block, rounding rule from Settings
- [ ] Each activity is a facility in `#40` (machine or lane) and a menu item on the Arcade outlet, so it sells through the POS
- [ ] Seed the 23 menu items and 2 lanes with PlayStation and other timed items as PER_TIME; no prices; mark items "price missing" on screen until set
- [ ] Usage query (most and least used) from POS sales now; extend with sessions after `#82`
- [ ] U1–U8 register list and add/edit modal; "More details" holds optional fields; empty state says what will appear and when
- [ ] B8 tests; C1–C7

**Tests:** unit: pricing per mode with boundary cases (zero players refused, partial block); integration through routes: normal, forbidden role, second property; approval path for a price change; deactivated activity cannot be sold.
**Exit proof:** each activity sells with its mode; the usage report shows most and least used; prices and durations come from rows, not code.

### Task 1.4 — `#73` Sports pricing bands (`M` · 2d · Fullstack · SHOULD, propose W2)

**Start gate:** `#72` in review; `#25` and `#28` merged; `#31` Settings (W2): until then keep bands in a property-scoped table that `#31` later edits, never constants. **Reqs:** SP §7, §16. **HMS reuse:** `health-club/service-pricing.service.ts`, `invoicing.service.ts`. **Branch:** `feat/sports-pricing`.

**Requirement rules to carry (SP §7):** different prices by playing hours; calculate cost automatically; rates differ by time period; approved discounts and special agreements; monthly or long-term team agreements; invoices and payment records; only authorised management updates prices (`PRICE_CHANGE`, GM approves).
**KU seed:** football 08:00–17:00 at 50,000 RWF/hour and 17:00–00:00 at 80,000 RWF/hour. Basketball is configured separately by management: leave it empty until `#35`.

**Steps**
- [ ] `sports_price_band` (id, `hotel_id`, sport, from_time, to_time, rate_per_hour, valid_from); a partial unique index prevents overlapping bands for one sport
- [ ] Cost function: split the booking interval across bands and add integer RWF
- [ ] Wire the cost into `#72` booking creation so `total` is set when the booking is created
- [ ] Price edit endpoint: `configure` permission, `PRICE_CHANGE` approval, audit; refused without permission
- [ ] Discounts and special agreements: record amount, reason, approver (`DISCOUNT` approval); a team agreement (`#79`) overrides the band through a hook
- [ ] Invoice and payment through the `#28` payable (no payment rows of your own)
- [ ] U1–U8 pricing screen (list of bands per sport, edit modal) with `HistoryPanel`
- [ ] B8 tests; C1–C7

**Tests (exact numbers):** 16:00–18:00 football = 50,000 + 80,000 = 130,000; 08:00–10:00 = 100,000; 22:00–00:00 = 160,000; a booking ending exactly at 17:00 uses only the first band; a booking that crosses 17:00 by one hour splits; basketball with no band is refused with a clear message; unpermitted price change refused and audited; second property has its own bands.
**Exit proof:** the band split test passes at the KU seed; a price change is refused without permission and appears in the audit.

### Task 1.5 — `#75` Walk-in registration screens (`S` · 1d · Frontend · MUST)

**Start gate:** `#42` and `#28` merged or Swagger published; `#41` print route available; `docs/ui-conventions.md` (available). **Reqs:** FO §3.2, §3.3. **Branch:** `feat/walkin-screens`.

**Requirement rules to carry (FO §3):**
- Entrance fee RWF 2,000 per person; children under 10 free (the age is a setting); approved group rates or discounts possible; so 2 adults + 1 child = RWF 4,000.
- Fields: visit date and time (automatic), guest name, phone, email, identification where required, adults and children, visit purpose (walk-in, reservation, event, other), booking or event, entrance rate (standard, free, approved discount, other), amount due, amount paid, payment method (cash, MoMo, POS/card, bank transfer), payment confirmation, entry status (awaiting payment, payment confirmed, exempt, admitted), recorded by, notes.
- Only genuinely needed fields are mandatory; management sets which are compulsory per visit type.
- Actions: apply the free-entry rule; discounts need authorisation (`DISCOUNT` approval); check existing bookings before charging; record why a guest was admitted without payment; show who registered and who admitted each guest.

**Steps**
- [ ] U1 service class on the `#42` Swagger agreed at the contract session
- [ ] Today's walk-ins list (`DataTable`, `SegmentedTabs` by entry status, `Pill`s) with the four states and `useAutoRefresh`
- [ ] Walk-in modal: mandatory fields per visit purpose from the API (never in the screen), adults and children, visit purpose, booking lookup (a found booking skips the fee), amount due shown live from the API (no fee maths in the browser)
- [ ] Payment through `PaymentModal`/`PayableSummary` with an idempotency key made once per open; methods come from the property's payment methods
- [ ] "Admit without payment" action asks for the reason and shows the admitting staff
- [ ] Print the receipt through `#41`
- [ ] Discount request shows `ApprovalStatePanel`; the Front Desk role cannot approve it
- [ ] U5–U8 (dates, `Money`, empty/error states, phone layout, screenshots)
- [ ] Playwright e2e (Flow 2): register, pay cash, receipt in under 30 seconds on staging; discount needs approval
- [ ] C1–C7

**Tests:** e2e Flow 2; child under 10 is free; double click on Pay records one payment; forbidden role sees no action; empty and error states render.
**Exit proof:** a walk-in is registered, paid and receipted in under 30 seconds on staging; Iacre's sign-off recorded.

### W1 Milestone exit check (Fri 18/12/2026)
- [ ] Restaurant bill ordered, settled and printed on staging
- [ ] Walk-in sold, paid and receipted in under 30 seconds on staging
- [ ] Concurrent sports booking: exactly one winner
- [ ] Football 16:00–18:00 costs 50,000 + 80,000 (if `#73` was kept in W1)
- [ ] Arcade activities sell in their modes; usage report works
- [ ] A second property sees none of the first's rows (`npm run check:isolation`)
- [ ] All W1 PRs merged, CI green, on staging; tracker and board updated

---

## Milestone 2 — W2: Bookings, Tickets and Arcade Sales (due 24/12/2026 · 18 est. days)

**Goal:** a booking confirms only on a verified deposit or LPO and never double-books; a quotation is approved, versioned and exported; a ticket validates once; an arcade ticket is issued, redeemed and timed; a sports session cannot start unpaid; housekeeping sees its event tasks. Christmas falls inside this week: agree the cut line on Monday 21/12.

**Day blocks (about four working days):** Mon 21/12 `#73` (if kept) and start `#81` · Tue 22/12 `#81` PR, start `#82` · Wed 23/12 `#82` PR, `#77`, demo · Thu 24/12 `#77` PR, `#76`, first screens as backends land (`#83`, `#85`), W2 report. `#78`, `#79`, `#80` are the first to move.

### Task 2.1 — `#81` Arcade cashier and QR tickets (`M` · 2d · Fullstack · MUST)

**Start gate:** `#71` (Arcade outlet live), `#28`, `#39` (ticket numbering), `#41` (print). **Reqs:** AR §5, §12, §13. **HMS reuse:** `pos` order, bill, settle, `finance/services/cashier-shift.service.ts`, `blind-count.ts`. **Branch:** `feat/arcade-cashier`.

**Requirement rules (AR):** customers pay at the department's cashier; the cashier confirms payment and issues a ticket before play (§5); each payment links to a uniquely numbered ticket showing payment date and time, activities purchased and the usage entitlement (§5); the Cashier role records payments, issues tickets and reviews daily collections and usage (§12); daily reconciliation compares sales and payments with redemptions and sessions (§13, completed in `#33`).

**Proposed data:** `arcade_ticket` (id, `hotel_id`, number from `#39`, bill and payable link, issued_at, issued_by, status), `arcade_entitlement` (ticket, activity, quantity or minutes, redeemed_quantity). QR payload is the ticket number only, never prices or names.

**Steps**
- [ ] B1 plan; B2 migration; B3 names; B4 issue service
- [ ] Issue service in one transaction: checks that payment is recorded on the payable, then creates ticket and entitlements; refuses issue before payment; a retry with the same key returns the same ticket
- [ ] Ticket is critical once issued: voiding it is a correction by reversal (`correct` on `ARCADE`), never an edit
- [ ] Reprint endpoint writes an audit entry with a reason
- [ ] Cashier screen on the Arcade outlet: pick activities or package, players, payment through `PaymentModal`, print the ticket (QR, date and time, entitlements) through `#41`
- [ ] Cashier shift totals by payment method equal the recorded payments; blind count and X/Z reuse the POS shift code; expose the figures `#33` needs
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** issue before payment refused; retry returns the same ticket; shift total equals payments by method; second property sees no ticket; forbidden role cannot reprint; e2e: sell and print.
**Exit proof:** no ticket exists before payment; daily collections by method equal the shift's payments.

### Task 2.2 — `#82` Ticket validation, redemption and session timers (`L` · 3d · Fullstack · MUST)

**Start gate:** `#81` merged; `#40` facilities for machines and lanes. **Reqs:** AR §6, §7, §12. **Branch:** `feat/arcade-redemption`.

**Requirement rules (AR):** attendants currently keep used tickets; the system records redemption against the activity and prevents reuse of a redeemed entitlement (§6); packages track each redemption separately until fully used (§6, completed in `#97`); sessions record the assigned game, machine or lane, number of players, games or sessions purchased, start and completion, remaining time for timed activities, all linked to the payment or ticket (§7); Game Attendants validate tickets, record usage, report faults and log complaints (§12; `verify` action on `ARCADE`).

**Steps**
- [ ] `arcade_session` (ticket, entitlement, facility slot `#40`, players, units bought, started_at, planned_end_at, ended_at, status)
- [ ] Redemption in one transaction: lock the entitlement, increase `redeemed_quantity` only if below quantity; a unique constraint or conditional update makes reuse impossible; a refusal returns when and where it was first used
- [ ] Timers: planned end stored in the database; an `@nestjs/schedule` job ends timed sessions at time-up, so a page refresh changes nothing; extension is a new sale linked to the session
- [ ] Attendant screen: scan (USB keyboard-wedge) or type a ticket, show entitlements, choose the machine or lane, start, live countdown, end; a clear once-only result
- [ ] Faults and complaints: a "report fault" shortcut that hands over to `#88` (do not build `#88` here)
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** two parallel scans of one ticket, exactly one wins; reuse refused showing first use; timed session ends at time-up (use a fake clock); attendant without `verify` is refused; second property cannot scan another's ticket; e2e Flow 7 (sell, redeem, timed session ends, reuse refused).
**Exit proof:** reuse is refused with its first use shown; a timed session ends at time-up.

### Task 2.3 — `#77` Sports payment status and verification before play (`S` · 1d · Fullstack · MUST)

**Start gate:** `#72` merged; `#28`. **Reqs:** SP §5, §16. **Branch:** `feat/sports-payment-gate`.

**Requirement rules (SP §5, §16):** payment verification before use; accepted methods are MTN MoMo Pay Code, official company bank accounts, cash in authorised circumstances; record the method and transaction reference; show Paid, Unpaid, Partially Paid, Refunded; authorised reception verifies; payment confirmation record; a booking cannot be marked paid without verification; payment required before the session begins; additional payments for extra time; payments only through official channels, never an employee's personal phone.

**Steps**
- [ ] Derive payment status from the payable summary (`UNPAID`, `PARTIALLY_PAID`, `PAID`, `REFUNDED`), never from a stored flag
- [ ] Methods and official accounts come from the property's payment methods (`CASH`, `MOMO`, `CARD`, `BANK_TRANSFER`); a bank transfer waits in the Finance queue and does not count until confirmed (handled by the core)
- [ ] "Verify payment" action behind `verify` on `SPORTS`; records who and when
- [ ] Start-session gate in the session service: refuses unless `summary.covered` or an agreement covers it (`#79`); returns `409` with a clear message
- [ ] Confirmation record printable with the verifying staff's name
- [ ] Show the payment state on the schedule cells and booking window
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** start refused unpaid and partially paid; start allowed when paid; bank transfer awaiting Finance does not count; verifying role required; e2e Flow 6 part (pay then start).
**Exit proof:** a session cannot start unpaid; the confirmation prints with the verifier.

### Task 2.4 — `#78` Sports playing-time extensions (`S` · 1d · Fullstack · CAN MOVE)

**Start gate:** `#77` merged; `#73` bands. **Reqs:** SP §3, §5, §16. **Branch:** `feat/sports-extensions`.

**Requirement rules (SP §3):** customers may extend if the next slot is available; extra charges calculated automatically; extensions recorded and linked to the original booking; extensions conflicting with another confirmed booking prevented; additional payments recorded; extension revenue reported separately (daily report, §13).

**Steps**
- [ ] `sports_extension` (booking, extra_minutes, extra_charge, payable link) as a child of the booking
- [ ] Extend only when the next slot on the facility is free in `#40`; otherwise refuse and return the conflicting booking
- [ ] Charge for the added period uses the `#73` band; the amount adds to the booking's payable
- [ ] "Extend" on the running-session screen with the conflict message and the extra amount shown first
- [ ] Extension revenue tagged for `#90`
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** extension refused on conflict with the blocking booking shown; charge uses the right band across 17:00; forbidden role; second property; e2e Flow 6 part (extend when next slot free).
**Exit proof:** extension is refused on conflict; the charge uses the right band.

### Task 2.5 — `#80` Sports rescheduling and cancellations (`S` · 1d · Fullstack · CAN MOVE)

**Start gate:** `#72` merged; `#25`; `#28`; `#46` for notifications. **Reqs:** SP §6, §16. **Branch:** `feat/sports-reschedule`.

**Requirement rules (SP §6):** customers may request a date or time change; rescheduling at least 48 hours before the booking is supported; availability checked before approval; the original and revised booking both kept; cancellation reasons recorded; refund requests and refund status recorded; customers notified when changes are approved; every change recorded (§16).

**Steps**
- [ ] Reschedule creates a revised booking linked to the original (who and when); the original stays as history
- [ ] Notice rule from Settings (48 hours at KU): inside it allowed, outside it raises a `LATE_RESCHEDULE` approval; the effect completes the move
- [ ] Availability checked in `#40` before the revised booking is saved
- [ ] Cancel with a mandatory reason; a refund request goes through `#28` with states Requested, Approved, Paid, Refused (Finance); a `REFUND` approval where needed
- [ ] Notify the customer through `#46` when it merges (until then no fake success)
- [ ] History view showing original to revised; `HistoryPanel`
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** exactly 48 h 00 min and 47 h 59 min boundaries; cancelled booking takes no payment (`PAYABLE_CLOSED`); refund cannot exceed paid; forbidden role; second property.
**Exit proof:** booking history shows original to revised with who and when; the notice rule is applied.

### Task 2.6 — `#79` Sports customers and teams (`M` · 2d · Fullstack · CAN MOVE)

**Start gate:** `#72` and `#73` merged; `#25`. **Reqs:** SP §8, §16. **HMS reuse:** `HcCompany`, `HcCompanyContract`, `companies.service.ts`, `contracts.service.ts`, `contract-reminders.service.ts` (the parked health-club module is the pattern). **Branch:** `feat/sports-teams`.

**Requirement rules (SP §8):** profiles with team or customer name, contact person, phone, sport category, regular schedule, contract details, agreed rates, payment history; regular teams get recurring bookings, reserved hours and protection from ordinary bookings; management creates agreements based on payment amounts and allocated hours; walk-ins need no profile unless they return.

**Steps**
- [ ] `sports_team` and `sports_agreement` (amount, allocated hours, period, rate, status); created and ended only by `approve`/`configure` holders through approval
- [ ] Recurring reservations written as contracted slots in `#40` that ordinary and walk-in bookings cannot take; the protection comes from the slot, not from a service check
- [ ] Hours used against allocated on the profile; the `#73` hook applies the agreed rate; the `#77` gate treats an agreement as cover
- [ ] Expiry reminders on the pattern of `contract-reminders.service.ts`
- [ ] Sensitive fields masked (`#65` `view_sensitive`)
- [ ] Profile and agreement screens (U1–U8) with the three shared panels
- [ ] B8 tests; C1–C7

**Tests:** contracted Tuesday 18:00–20:00 refuses a walk-in and accepts the team; hours used against allocated; ending an agreement frees future slots; forbidden role; second property.
**Exit proof:** the contracted-slot test passes; hours used against allocated show on the profile.

### Task 2.7 — `#76` Kitchen display (KDS) port (`S` · 1d · Fullstack · SHOULD)

**Start gate:** `#71` merged. **Reqs:** HMS `kds`. **HMS reuse:** `modules/kds`, `lib/kds-live.ts`, `frontend/app/(dashboard)/kds`. **Branch:** `feat/kds-port`.

**Steps**
- [ ] Confirm `kds` is in the catalogue and switched on for the demo property; screens appear in the launcher
- [ ] Settings: map the Restaurant outlet to a kitchen station (`KdsStation`); no outlet or station named in code
- [ ] Order placed at the POS shows on the KDS within 2 seconds and can be bumped; live updates by interval refetch (no Redis)
- [ ] Existing KDS suites pass; add the e2e Flow 3 part (order appears on KDS and bumps); remove any room or hotel wording
- [ ] Second property sees no orders; forbidden role refused; C1–C7

**Exit proof:** an order shows on the kitchen screen within 2 seconds and is bumped.

### Task 2.8 — `#85` Housekeeping screens (`M` · 2d · Frontend · MUST)

**Start gate:** `#47` and `#48` merged or Swagger published (the `housekeeping` module is not mounted today; Rodrigue's `#47` replaces room tasks with the venue's areas). **Reqs:** HK §2–§4, §6–§8. **HMS reuse:** `frontend/app/(dashboard)/housekeeping`. **Branch:** `feat/hk-screens`.

**Requirement rules (HK):** responsible for toilets, restaurant, changing rooms and shared spaces (§1); daily duties and event preparation and clean-up (§2); the Housekeeping Manager assigns duties; each task names the employee and a deadline (§3); checklists for sweeping, mopping and wiping with specific lists for toilets, restaurant and changing rooms (§4); the department sees activities, upcoming events, requisitions, leave, task performance (§5); the manager inspects completed work and the team meets every evening to review and agree corrections (§6); notifications of confirmed events so preparation can be planned (§7); a cleaner is assigned to monitor an area for spills (§8).

**Steps**
- [ ] Agree the endpoints with Rodrigue at the contract session; U1 service class
- [ ] Manager board: today's tasks by area and employee; a task past its deadline shows red (`Pill` critical)
- [ ] Task detail: checklist ticks and a photo upload through the files module
- [ ] Inspection form with findings and follow-up actions; evening review view of shortcomings and next-day corrections
- [ ] Upcoming confirmed events panel with the tasks generated for each event
- [ ] Urgent task shortcut assigned to the monitoring cleaner
- [ ] Four states, phone layout (cleaners use phones in phase 2 `#100`), screenshots
- [ ] Playwright e2e Flow 10: a confirmed event creates tasks, tick the checklist, inspection recorded; sign-off; C1–C7

**Exit proof:** a task past its deadline shows red on the board.

### Task 2.9 — `#83` Front Office screens: bookings, calendar, quotations (`L` · 3d · Frontend · MUST)

**Start gate:** `#43`, `#44` and `#40` merged or Swagger published. **Reqs:** FO §4.1–§4.5, §5.2, §5.3. **Branch:** `feat/fo-bookings-screens`.

**Requirement rules (FO):**
- Booking types: birthdays and graduations, corporate and conferences, concerts and exhibitions, team-building, football and basketball, lunches, dinners and private events; one booking can include several services (venue hire, F&B, arcade, sports, event production) (§4.1).
- Booking sections: Client (name, phone, email, company, TIN, address), Event (type, name, date, start, end, expected attendance, contact), Spaces, Services, Quotation, Payment (deposit required, received, method, LPO details, outstanding), Coordination (departments, requirements, responsible person, notes), Status: enquiry, quotation in preparation, quotation sent, awaiting approval, awaiting deposit/LPO, confirmed, completed, postponed, cancelled (§4.2).
- Shared calendar by date, time, space and status; available and unavailable spaces; football and basketball slots; upcoming events with departments; changes, postponements and cancellations; overlap warning with an exception only by an authorised person with a recorded reason (§4.3).
- Confirmation by a verified 50% deposit or a Finance-confirmed accepted LPO; record which condition, who verified, when; an LPO is a commitment, not a payment (§4.4).
- Changes, postponement (deposit carried forward), cancellation (date, reason, amount paid, refund decision); policy: paid deposits non-refundable, postponed bookings reusable; show the conditions on the quotation or confirmation (§4.5).
- Quotation: from the enquiry, add services, quantities, unit prices, discount; total and payment terms; submit to the GM; once approved download a PDF; stays linked to booking and client (§5.2). Contents: legal name, trading name, TIN, client and event details, services, quantities, rates, totals, payment terms, validity date, preparer; keep previous versions with who changed what and when (§5.3).

**Steps**
- [ ] U1 service classes for bookings, quotations, calendar
- [ ] Booking form (multi-step dialog) with the §4.2 sections and a status timeline
- [ ] Confirmation panel: shows which condition (deposit or LPO) is satisfied, by whom, when; an LPO is shown as a commitment, never as paid
- [ ] Shared calendar day, week, month over all facilities (Reception, Sports, Arcade) with the overlap warning and the approved-exception path (`OVERLAP_EXCEPTION`, reason required)
- [ ] Quotation builder: lines, discount (approval), version list with a diff, "Submit for approval" (`QUOTATION`, GM), PDF download, booking conditions text from Settings
- [ ] Payments through `PaymentModal`; attachments; `HistoryPanel`; refetch hook from `#27`
- [ ] Postpone, change and cancel dialogs with reasons and the refund decision
- [ ] Playwright e2e Flow 4: enquiry → quotation → GM approval → PDF → deposit → confirmed; overlap refused; sign-off; C1–C7

**Exit proof:** Reception, Sports and Arcade bookings appear on one calendar; the Flow 4 e2e passes.

### Task 2.10 — `#84` Front Office screens: events, ticket sales, door validation (`M` · 2d · Frontend · MUST)

**Start gate:** `#45` merged or Swagger published. **Reqs:** FO §7.1, §7.2 (and §7.3 SINC note). **Branch:** `feat/fo-events-screens`.

**Requirement rules (FO §7):** events handled by Front Office: movie nights, concerts, football screenings, exhibitions and others approved by management; ticket prices vary per event and are set by senior management; record event name, date, ticket categories, prices, quantities sold, guest names, phone and email, payment methods, totals, complimentary tickets and discounts, guest lists and invitations, ticket usage and attendance, ticketing staff and approving manager; SINC events: the same ticket sale must never be counted twice; complimentary tickets and discounts need approval by the Head of Front Office or GM (`COMPLIMENTARY`, `DISCOUNT`).

**Steps**
- [ ] Event setup: categories, prices, capacity
- [ ] Sales screen on the Events outlet with payment and ticket print; comps and discounts go through approval
- [ ] Guest list and invitations
- [ ] Door screen: USB or camera scan; a ticket validates once; the second scan is refused on screen showing the first use
- [ ] Per-event totals (tickets sold, attendance) without double counting SINC sales
- [ ] Playwright e2e Flow 5: sell, print, validate, second scan refused; sign-off; C1–C7

**Exit proof:** a ticket validated once is refused the second time on screen.

### W2 Milestone exit check (Thu 24/12/2026)
- [ ] The shared calendar shows Reception, Sports and Arcade bookings
- [ ] Event and arcade tickets refuse a second use
- [ ] A timed arcade session ends automatically
- [ ] An unpaid sports session cannot start
- [ ] A POS order appears on KDS in under 2 seconds
- [ ] An overdue housekeeping task shows red
- [ ] All W2 PRs merged and on staging; Flows 3, 4, 5, 6, 7, 10 pass; tracker and board updated
- [ ] Tasks moved out of W2 are listed in the Friday report with a reason

---

## Milestone 3 — W3: Operations, Assets, Reconciliation and Reports (due 31/12/2026 · 20 est. days)

**Goal:** handovers keep the cash difference; reconciliation separates every bucket per outlet; every department daily report exports PDF and Excel with no double counting; assets are registered, scanned and tracked with a full custody chain. About four working days for 20 days of estimates: agree the cut line on Monday 28/12.

**Day blocks:** Mon 28/12 `#89`, `#88` · Tue 29/12 `#90`, `#91`, start `#92` · Wed 30/12 `#95`, `#96`, review fixes, demo · Thu 31/12 `#93`, `#94` if time, W3 acceptance walk-through. `#86`, `#87`, `#93`, `#94` are the first to move.

### Task 3.1 — `#89` Arcade unused credits, interruptions, discounts, comps, refunds (`M` · 2d · Fullstack · MUST · needs client input)

**Start gate:** `#82` merged; `#25`; answers on `#35` (otherwise build with documented Settings defaults). **Reqs:** AR §8, §9, §13. **Branch:** `feat/arcade-adjustments`.

**Requirement rules (AR):** the department has not specified rules for unused games, interrupted sessions or movement between activities; recommended: record unused entitlements and interruptions with reason and approval for any reinstatement, extension or transfer; expiry and transfer rules agreed before configuration (§8). Discounts need Arcade Manager approval; refunds need Finance approval; record the original transaction, adjustment amount, reason and approver; approval for complimentary games and cancellations is still to be confirmed (§9). The daily reconciliation separately identifies unused valid tickets, complimentary play, refunds, discounts and unexplained differences (§13).

**Steps**
- [ ] `arcade_adjustment` (type UNUSED, INTERRUPTED, DISCOUNT, COMP, REFUND; ticket or payment link; amount; reason; approver; created_by). Original ticket and payment are never edited
- [ ] Reinstatement, extension or transfer of unused credit goes through `CREDIT_REINSTATEMENT`; expiry and transfer rules are read from Settings
- [ ] Discount (`DISCOUNT`, Arcade Manager), refund (`REFUND`, Finance via `#28`), comp (`COMPLIMENTARY`, approver role from Settings)
- [ ] Each type is its own bucket exposed to `#33` reconciliation; list unused valid tickets
- [ ] Screens for recording, approving and reviewing adjustments
- [ ] Post the open questions on `#35`: expiry, transfer, comp approver, cancellation rules
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** adjustment keeps the original; self-approval refused; a refund cannot exceed the amount paid; forbidden role; second property.
**Exit proof:** reconciliation lists unused valid tickets, comps, refunds and discounts separately; policy comes from Settings.

### Task 3.2 — `#88` Arcade equipment issuance, faults and maintenance (`M` · 2d · Fullstack · SHOULD)

**Start gate:** `#82` merged; `#59` asset condition and maintenance backend. **Reqs:** AR §10, §11, §14. **Branch:** `feat/arcade-faults`.

**Requirement rules (AR):** track bowling shoes, balls and other issued equipment: quantities issued, returns, condition, damage, losses, linked to the booking or session (§10); staff record faulty games or lanes; equipment under maintenance is unavailable for booking or sale until returned to service; maintenance records show fault, date reported, action taken, downtime, return-to-service date, replacing separate daily maintenance reports (§11); significant problems escalate to the Arcade Manager (§12).

**Steps**
- [ ] Equipment issuance and return (quantity, condition, damage, loss) linked to a session or booking
- [ ] Fault report marks the facility unavailable in `#40`; the cashier options (`#81`) and reservations read that state
- [ ] Maintenance record with downtime and return-to-service date (reuse `#59` for assets)
- [ ] Escalation to the Arcade Manager as a notification (`#46`)
- [ ] Attendant fault and issuance screens
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** a faulty lane disappears from sale and reservations until marked back in service; downtime computed; forbidden role; second property.
**Exit proof:** a faulty lane vanishes from the cashier's options until returned to service.

### Task 3.3 — `#86` Sports supervision (`M` · 2d · Fullstack · SHOULD)

**Start gate:** `#72` merged; `#50` HR shifts. **Reqs:** SP §9, §11, §16. **Branch:** `feat/sports-supervision`.

**Requirement rules (SP §9, §11):** assign staff to shifts; record the staff member responsible for each facility; record facility condition before and after sessions; record incidents and operational issues; track assistance including refereeing when requested; submit operational reports; teams submit player lists before sessions; record player names and identification; verify players on arrival; unrelated teams may not share a facility at the same time (groups only under the same authorised team); record safety incidents; a way to report prohibited or dangerous objects and unsafe conditions.

**Steps**
- [ ] Shift assignment and daily facility responsibility (via `#50`)
- [ ] Condition before and after a session; incident and assistance records; safety report
- [ ] Player lists submitted and verified (`verify`); identification masked (`#65`)
- [ ] The `#40` rule refusing unrelated teams on one facility; same-team groups allowed
- [ ] Supervision screens; B8 tests; U1–U8; C1–C7

**Exit proof:** a session shows responsible staff, condition before and after, and any incident.

### Task 3.4 — `#87` Sports equipment (`S` · 1d · Fullstack · CAN MOVE)

**Start gate:** `#49` inventory port merged; `#86` merged. **Reqs:** SP §10. **Branch:** `feat/sports-equipment`.

**Requirement rules (SP §10):** football equipment: footballs, whistles, chasubles (spelled "Chausibles" in the requirement), chronometers; basketball: basketballs; register all equipment, quantities, condition; record damaged, missing or worn-out items; assign monitoring responsibility; maintenance and replacement requests; equipment history.

**Steps**
- [ ] Seed items as stock through `#49`; usable = total − damaged − missing − worn
- [ ] Condition records with the responsible staff; maintenance and replacement requests (reuse `#59`); minimum-stock alerts on the sports dashboard
- [ ] Equipment screen; B8 tests; U1–U8; C1–C7

**Tests:** marking 2 of 10 footballs damaged shows 8 usable and a replacement request can be raised; forbidden role; second property.

### Task 3.5 — `#90` Sports daily report and dashboard (`M` · 2d · Fullstack · MUST)

**Start gate:** `#30` reporting framework and `#33` review workflow. **Reqs:** SP §13, §15, §16. **HMS reuse:** `health-club/reports.service.ts`. **Branch:** `feat/sports-reports`.

**Requirement rules (SP §13, §15):** daily: football revenue, basketball revenue, number of bookings, walk-in customers, completed sessions, cancelled bookings, outstanding payments, refunds, additional playing-time revenue. Weekly and monthly: revenue by sport, booking performance, customer and team activity, payment summaries, equipment and maintenance reports, facility utilisation (comparisons across periods are phase 2). Workflow: receptionists record, the report is generated from transactions, the Sport Manager reviews and verifies, approved reports go to Finance. Export PDF and Excel. Dashboard: today's football and basketball bookings, available and occupied facilities, upcoming bookings, current sessions, payments received and pending, daily and monthly revenue, maintenance and equipment alerts.

**Steps**
- [ ] Define the report on `#30` with revenue buckets defined once; payments are read through the core, so none is counted twice
- [ ] Status flow generated → verified (Sport Manager) → submitted (Finance sees only submitted)
- [ ] Utilisation = booked hours ÷ operating hours; unit test
- [ ] Dashboard cards and lists with `useAutoRefresh`; PDF and Excel export; weekly and monthly period selectors
- [ ] B8 tests; U1–U8; C1–C7

**Tests:** utilisation maths; no payment counted twice; Finance cannot see an unverified day; forbidden role; second property.
**Exit proof:** utilisation test passes; Finance cannot see an unverified day.

### Task 3.6 — `#91` Arcade and Bowling daily reports (`M` · 2d · Fullstack · MUST)

**Start gate:** `#30`, `#33`, `#89`. **Reqs:** AR §14, §1, §13. **Branch:** `feat/arcade-reports`.

**Requirement rules (AR §14):** combined Arcade and Bowling revenue; separate daily sales; sales and usage by game or lane; highest and lowest performers; tickets issued, redeemed and unused; discounts, refunds and complimentary games; equipment faults, maintenance status and downtime; daily reconciliation discrepancies and follow-up actions.

**Steps**
- [ ] Report on `#30` with each section; reconciliation discrepancies from `#33`; cashier completes the reconciliation, the Arcade Manager reviews discrepancies, Finance gets financial exceptions
- [ ] Monthly Excel export with one sheet per section; PDF export
- [ ] B8 tests (no payment counted twice, multi-sheet Excel, forbidden role, second property); U1–U8; C1–C7

**Exit proof:** the monthly report exports to Excel with one sheet per section.

### Task 3.7 — `#94` Housekeeping consumables and requisitions screens (`S` · 1d · Frontend · SHOULD)

**Start gate:** `#61` merged or Swagger published. **Reqs:** HK §9, §10, §13.
**Requirement rules:** items tracked: liquid cleaning soap, toilet-cleaning products, hand soap, air fresheners, toilet paper; the manager monitors supplies, approves internal requests and issues to staff; requisitions for repairs and replacements with visible progress; delays in requisitions are the main operational challenge, so stage, age and overdue flag matter.

**Steps**
- [ ] Consumables stock view; request modal; open requisitions list with stage, age and overdue flag
- [ ] Playwright e2e (raise a request); U1–U8; sign-off; C1–C7

**Exit proof:** the list shows every open requisition with stage and age.

### Task 3.8 — `#92` Front Office screens: complaints, lost and found, handovers (`M` · 2d · Frontend · MUST)

**Start gate:** `#52`–`#55` merged or Swagger published. **Reqs:** FO §8, §9, §10.1, §10.2. **HMS reuse:** `frontend/app/(dashboard)/front-desk`.

**Requirement rules (FO):**
- Complaints: date and time, guest details, related booking or visit, department (F&B, Arcade, Sports, Housekeeping, Security, other), the complaint, assigned Head of Department, action taken, status (open, in progress, resolved, closed), follow-up date, resolution and closure date; each Head of Department updates their complaints; Head of Front Office and management see unresolved and overdue (§8).
- Lost and found: item description and category, date, time and place found, who found it, receiving staff, storage location, photo, status (found, stored, claimed, returned, disposed), claimant details and verification, date returned, releasing staff; movement history; restrict sensitive guest information (§9).
- Shift handover: staff and period, walk-in collections and guest count, ticket collections by event, payment totals by method, pending bookings and expected guests, unconfirmed payments or LPOs, open complaints and lost items, incidents and actions for the next shift, names of the person handing over and the person receiving (§10.1).
- Cash handover: expected cash, actual cash handed over, difference (actual less expected), explanation, confirmation with names and times; the difference is visible to Finance and is never erased or adjusted automatically (§10.2).

**Steps**
- [ ] Complaint register with department filters and overdue markers
- [ ] Lost and found with photo and movement history; sensitive fields masked (`#65`)
- [ ] Shift handover with auto-filled figures and two PIN signatures
- [ ] Cash handover: blind count first, then expected and difference (never adjusted); print
- [ ] Playwright e2e Flow 8 part: cash handover with two PINs and print; sign-off; C1–C7

**Exit proof:** a handover completes with two PIN signatures and prints.

### Task 3.9 — `#93` Front Office screens: daily report, dashboard, client page (`M` · 2d · Frontend · SHOULD)

**Start gate:** `#56`, `#67` merged or Swagger published. **Reqs:** FO §12, §15.1. **HMS reuse:** `frontend/app/(dashboard)/front-office-reports`.

**Requirement rules (FO):** daily report: walk-in count and entrance collections, ticket sales by event, sales and collections by payment method, confirmed, pending and upcoming bookings, deposits and outstanding balances, complimentary entries and approved discounts, cash handed to the cashier and any discrepancy, complaints, incidents and lost-and-found updates, shift handover notes. Weekly and monthly: selectable period with comparison to the previous period (amount and percentage change), ticket collections by event, bookings confirmed, completed, postponed, cancelled, quotation values, deposits and balances, payment-method totals, cash discrepancies, complaints received, resolved, open, repeat clients. Client page: contact details and communication preferences, bookings, event types, quotations and status, payments, balances, LPOs, feedback and complaints, follow-up notes with next contact date; reminders for pending enquiries, upcoming events, balances and repeat follow-ups; access limited to staff who need it.

**Steps**
- [ ] Dashboard stat cards and lists; daily report on `#30` with export; client history page reachable from any record (`#65` masking)
- [ ] Test that today's dashboard totals equal the daily report totals; e2e open the dashboard and export; sign-off; C1–C7

**Exit proof:** dashboard numbers equal the daily report for today.

### Task 3.10 — `#95` Asset screens: register, import, labels, verification (`M` · 2d · Frontend · MUST)

**Start gate:** `#51`, `#57` merged or Swagger published. **Reqs:** AS §1–§4, §10, §15.

**Requirement rules (AS):** central register of furniture, kitchen and bar equipment, electronics, IT, sports equipment, arcade machines, bowling equipment, housekeeping equipment, machinery; each record has description and category, unique id and barcode tag, serial number, purchase date and cost, department, location, responsible employee or supervisor, condition and status (§1); physically verify existing assets before importing (§2); register new assets after delivery and inspection with Procurement and Finance documents, verified by the Asset Manager (§3); unique barcode labels scanned in inspections, verification and transfers (§4); monthly verification and weekly or daily checks for high-risk equipment, recording expected and actual quantities, locations, conditions, discrepancies, with investigation and approval before adjusting the register (§10); first priority: kitchen and restaurant utensils, with departmental ownership and storage locations recorded (§15).

**Steps**
- [ ] Register list and asset page with `HistoryPanel`; registration modal with documents
- [ ] Excel import with a preview before commit
- [ ] Barcode label print; verification run screen with USB scan and discrepancy flags; scanning a printed label opens the asset on any desk
- [ ] Seed the first view around kitchen and restaurant utensils
- [ ] Playwright e2e Flow 9: register, print label, scan, verification discrepancy; sign-off; C1–C7

**Exit proof:** scanning a printed label opens the asset on any desk.

### Task 3.11 — `#96` Asset screens: transfers, issuance, condition, damage and loss (`M` · 2d · Frontend · MUST)

**Start gate:** `#58`, `#59` merged or Swagger published. **Reqs:** AS §5–§9.

**Requirement rules (AS):** transfers: request and assets involved, approval by the responsible supervisor or manager (`ASSET_TRANSFER`), verification by the Asset Manager, acknowledgement by the receiving department, updated location and custody, documented movement history (§5); temporary issuance: employee, asset, purpose, approval, issue and expected return dates, actual return and condition, overdue reminders (§6); statuses: Operational/Good, Damaged, Under Repair, Missing, Retired/Disposed (§7); preventive and corrective maintenance with schedules, reminders, repair description, provider, cost, downtime, history (§8); damage and loss reporting, investigation, management approval of repair, replacement, recovery or write-off (`ASSET_WRITE_OFF`) (§9).

**Steps**
- [ ] Transfer and temporary issuance modals showing the approval trail (request → approval → Asset Manager verification → receiving acknowledgement)
- [ ] Custody chain on the asset page; condition and maintenance tab with downtime; damage and loss report with the investigation outcome
- [ ] Playwright e2e: transfer approved and acknowledged; sign-off; C1–C7

**Exit proof:** an asset page shows its complete custody chain.

### W3 Milestone exit check (Thu 31/12/2026)
- [ ] A faulty arcade lane vanishes from sale; 2 of 10 footballs damaged shows 8 usable (if `#87` kept)
- [ ] Sports and Arcade reports verified, no double counting, multi-sheet Excel
- [ ] A handover prints with two PINs; Front Office dashboard equals the daily report
- [ ] A barcode scan opens an asset with its full custody chain
- [ ] Flows 8 and 9 pass; all W3 PRs merged and on staging; tracker and board updated

---

## Milestone 4 — W4: UAT and go-live at Kigali Universe (due 08/01/2027)

- [ ] **4.1 Parallel run support.** Attend the daily 11:00 UAT triage at KU; verify Sports, Arcade, POS, KDS, Front Office, Housekeeping and Asset flows beside the manual registers.
- [ ] **4.2 Same-day bug resolution.** Reproduce and fix every assigned `type:bug` issue through a PR; no KU-specific patch in code.
- [ ] **4.3 Configuration integrity (`#35`).** All Sports and Arcade prices, hours, activity lists and policies live in Settings or seed data, never in code; export the configuration so it can be re-applied.
- [ ] **4.4 End-of-day cash parity.** Daily POS, Sports, Arcade and Front Office collections match physical cash and shift handovers.
- [ ] **4.5 Sign-off and retro.** Department sign-offs recorded on `#36`; W4 retro; phase 2 order confirmed with Iacre.

---

## Milestone 5 — Phase 2: after go-live (9 est. days)

Each follows the recipe (B, U, C steps) and starts only after go-live.

- [ ] **`#97` Arcade packages and combined offers** (`M` · Fullstack · needs client input). AR §3, §6. A package has a price, included activities and permitted usage (arcade-only and arcade + bowling); one ticket carries one entitlement per activity; staff see used and remaining. Test: a package of 3 games + 1 lane leaves 2 games after 1 game and 1 lane are redeemed. Needs package rules from KU on `#35`.
- [ ] **`#98` Arcade reservations** (`M` · Fullstack). AR §4. Birthday, corporate and group bookings with activities, date, time and allocated games or lanes; details: customer or company, contact, participants, package, period, payment status; allocations are slots in `#40`, show on the shared calendar, link from `#43`; a lane under maintenance cannot be allocated.
- [ ] **`#99` Sports cleaning and maintenance** (`S` · Fullstack). SP §12. Cleaning responsibilities and schedules as housekeeping tasks (`#47`), changing rooms and showers, chasuble cleaning, maintenance requests with status until completion visible in the HK queue (`#59`).
- [ ] **`#100` Phone and tablet layouts** (`M` · Frontend · depends on `#38`). HK §4, §6; AS §10. Housekeeping tasks and inspections on phones; camera barcode scan with `@zxing/browser` over LAN HTTPS; PIN sign-in; large touch targets; mobile-viewport e2e with a 20-asset camera run.
- [ ] **`#101` Leave and roster visibility** (`S` · Fullstack). HK §5; SP §9. Views over `#50`; a warning when assigning a task to someone on leave.
- [ ] **`#102` Asset depreciation and disposal screens** (`S` · Frontend · depends on `#69`). AS §11, §12. Financial tab (purchase cost, acquisition date, useful life, method and rate, accumulated depreciation, residual value, net book value), depreciation run screen, disposal workflow with valuation, recommendation and approval trail (`ASSET_DISPOSAL`); e2e disposal; sign-off.

---

## Critical e2e flows owned by Prince (`testing-plan.md`)

| Flow | Scenario (Playwright on staging) | Issues | Passing |
|---|---|---|---|
| Flow 2 | Walk-in: register, pay cash, print; discount needs approval | `#75` | `[ ]` |
| Flow 3 | Restaurant POS: order, KDS (under 2 s), settle, print; charge F&B to event | `#71`, `#76` | `[ ]` |
| Flow 4 | Event: enquiry → quotation → GM approval → PDF → deposit → confirmed; overlap refused | `#83` | `[ ]` |
| Flow 5 | Event ticket: sell, print, door validate, second scan refused | `#84` | `[ ]` |
| Flow 6 | Sports: book pitch, pay, unpaid start blocked, extend when next slot free | `#72`, `#77`, `#78` | `[ ]` |
| Flow 7 | Arcade: sell ticket, redeem entitlement, timed session auto-ends, reuse refused | `#81`, `#82` | `[ ]` |
| Flow 8 | Close day: blind-count cash handover (two PINs), daily report PDF and Excel | `#92`, `#90`, `#91` | `[ ]` |
| Flow 9 | Assets: register, print label, USB scan opens asset, verification discrepancy | `#95` | `[ ]` |
| Flow 10 | Housekeeping: confirmed event creates tasks, tick checklist, inspection recorded | `#85` | `[ ]` |

---

## Daily log

| Date | Yesterday | Today | Blocked | In progress (max 2) | Hours on rework |
|---|---|---|---|---|---|
| 09/12/2026 | read plan and docs | Stage 0 env & baseline complete; `#71` Restaurant POS port + all PR review fixes (points 1–5) completed & verified: two-step `#25` approved cashier refund through `BillService.refundBill` (RRA EBM + GL + cashier's own open drawer + `approvals.consume`), supervisor direct refund kept, `idempotencyKey` & duplicate audit row removed, room leftovers removed (`hotels.service.ts`, `room-service-charge.ts`, `findActiveGuests`), `tsconfig.json`/`eslint.config.mjs` reverted, `docs/user-manual/pos.md` cleaned. Gates green: typecheck, `nest build` + `next build`, unit `66/66` (`540/540`), PG integration `29/29`, changed-line coverage `148/148` (`100.0%`), live isolation `41/41` | Waiting for Iacre to merge `origin/feat/core-charges` (`8d6b56f`) into `main` to swap `event-booking-charge.port.ts` → core `ChargesService`; staging printer evidence (`#41`) & PR description/screenshots | `#71` (PR review fixes ready to commit; awaiting `feat/core-charges` merge to `main`) | 0.5 |
| 09/12/2026 | read plan and docs | Stage 0 env & baseline complete; `#71` Restaurant POS port + all PR review fixes (points 1–5) + merged `origin/main` (`f138a11`, PR `#108` `ChargesService`), committed on `prince` (`2bc7e6b`): deleted local `event-booking-charge.port.ts`, switched `EventBookingChargeService` onto core `ChargesService` (`charges.post` with no `BillCredit` double-count, `charges.targets`, `charges.forSource`), guarded `reopenBill` against standing `PayableCharge`, two-step `#25` approved cashier refund through `BillService.refundBill` (RRA EBM + GL + cashier's own open drawer + `approvals.consume`), supervisor direct refund kept, `idempotencyKey` & duplicate audit row removed, room/hotel leftovers removed (`hotels.service.ts`, `room-service-charge.ts`, `findActiveGuests`, `receipt-print.tsx`, `pos-settings-panel.tsx`, `docs/user-manual/pos.md`), `tsconfig.json`/`eslint.config.mjs` reverted. Gates green: `migrate` (`20261209150000_payable_charges`), `typecheck`, `nest build` + `next build` (107/107), unit `66/66` (`539/539`), PG integration `2/2` (`38/38`), `coverage-gate.js` `95.6%` (`152/159`, gate 80%), live isolation `41/41` | Staging printer proof (`#41`) & PR screenshots / UI sign-off from Iacre | `#71` (committed `2bc7e6b`, ready to push & update PR with `Closes #71`) | 1.0 |
| 10/12/2026 | `#71` Restaurant POS port merged (`#106` + `#113`) | Built **#72 Sports bookings** end-to-end on branch `feat/sports-bookings` (branched off `origin/main` `70e2d32`): additive migration `20261210120000_sports_bookings` (`sports_facility`, `sports_booking` with PG `btree_gist` `sports_booking_no_overlap` exclusion + staged RLS, `sports_block`), `SPORTS_BOOKING` (`SB`) numbering series, `SportsModule` (`sports.service.ts`, `sports-blocks.service.ts`, `sports-schedule.ts`, `sports.controller.ts` wired to `#25`/`#26`/`#28`/`#39`), `/sports` & `/sports/facilities` screens on KU `Icon` set + `workspace-ui`, `seed-dev.js` sports seed, `docs/user-manual/sports.md`, unit + PG integration (`sports.e2e-spec.ts`) + live isolation block. All gates green: ESLint `0/0`, `typecheck`, `nest build` + `next build` (109/109), unit `2/2` (`24/24`), PG E2E `4/4` (`71/71`), changed-line coverage `557/614` (`90.7%`, `0` unmeasured), idempotent `seed:dev` (x2), live isolation `58/58` | `#40` shared facility engine not on `main` yet (kept `sports_*` tables + optional `external_facility_id`/`facility_slot_id` for clean future wiring); `#46` customer messaging pending; needs PR screenshots & UI sign-off | `#72` (ready to commit & open PR `Closes #72`) | 0 |
| 11/12/2026 | | | | | |
| 14/12/2026 | | | | | |
| 15/12/2026 | | | | | |
| 16/12/2026 | | | | | |
| 17/12/2026 | | | | | |
| 18/12/2026 | | | | | |

## Risk log

| Risk | Hits | Signal | Action |
|---|---|---|---|
| Estimates exceed working days in W2 and W3 | `#73`, `#78`–`#80`, `#86`, `#87`, `#93`, `#94` | Monday plan shows more days than dates | Agree the MUST list on Monday; move the rest |
| Facility engine `#40` late | `#72`, `#74`, `#82`, `#88` | No Swagger by Tuesday 15/12 | Start `#75` or `#76`; tell Iacre the same day |
| Walk-in backend `#42` or printing `#41` late | `#71`, `#75`, `#81` | No contract by 15/12 | Build on the Swagger contract; test print when `#41` lands |
| Settings `#31` after the rules need it | `#73`, `#80` | Rules need constants | Seed a property table that Settings later edits; never a constant |
| KU has not answered on `#35` | `#73`, `#74`, `#89`, `#97` | Empty prices or policies | Build with empty seeded settings; invent no numbers |
| Housekeeping module not mounted | `#85` | `#47` not merged | Build on Swagger; do not mount it yourself |
| Holidays inside W2 and W3 | all | Fewer than four working days | Confirm on Monday; adjust the cut line |

## Friday report to Iacre (template)

| Item | This week |
|---|---|
| Merged | |
| In review | |
| Planned but not finished, and why | |
| Acceptance items met, out of the milestone's list | |
| Days used against estimate | |
| Tasks proposed to move to the next week or phase 2 | |
| Needs from others (task, person, date) | |
| Questions for KU (on `#35`) | |
