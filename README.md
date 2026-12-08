# Prince — KU Venue PMS Tasks & Milestone Completion Tracker

> **Owner:** Nziza Prince (`@prince23140-lab` · Fullstack)  
> **Repo:** `INN-SYNC-LTD/ku` (GitHub branch: `Prince` — never GitLab `prince.nziza@wiredin.rw`)  
> **Reference Base:** `D:\HUB\INN SYNC\inn-hms`  
> **Scope:** 32 Issues (26 Go-Live: `#71`–`#96` | 6 Phase 2: `#97`–`#102`) · **WIP Limit:** Max 2 issues In Progress

---

## Milestone Progress Overview

| Stage | Milestone | Due Date | Issues (Execution Order) | Est. Days | Done | Status |
|---|---|---|---|---:|---:|---|
| 0 | Pre-Flight & Bootstrap | Before W1 code | Machine, Access, Plan Comments, `#22`, `Prince` branch | — | 1 / 6 | `[ ]` In Progress |
| 1 | **W1:** Foundation & First Money | 18/12/2026 | `#71`, `#72`, `#74`, `#73`, `#75` | 11 | 0 / 5 | `[ ]` Not Started |
| 2 | **W2:** Bookings, Tickets & Arcade Sales | 24/12/2026 | `#81`, `#82`, `#77`, `#78`, `#80`, `#79`, `#76`, `#85`, `#83`, `#84` | 18 | 0 / 10 | `[ ]` Not Started |
| 3 | **W3:** Operations, Assets, Reconciliation & Reports | 31/12/2026 | `#89`, `#88`, `#86`, `#87`, `#90`, `#91`, `#94`, `#92`, `#93`, `#95`, `#96` | 20 | 0 / 11 | `[ ]` Not Started |
| 4 | **W4:** UAT & Go-Live at Kigali Universe | 08/01/2027* | UAT support, `type:bug` fixes, `#35` Settings config | — | 0 / 5 | `[ ]` Not Started |
| 5 | **Phase 2:** Post-Go-Live | After Go-Live | `#97`, `#98`, `#99`, `#100`, `#101`, `#102` | 9 | 0 / 6 | `[ ]` Not Started |

*\*Confirm with Iacre: kickoff says "Friday 7 Jan 2027" (Thu), `PLAN.md` says Friday `08/01/2027`.*

---

## Universal Task Close-Out Gate (Required Before Ticking Any Issue Done)

Every issue `#71`–`#102` is only marked **Done** when ALL apply:
- **Plan & Contract:** Plan comment posted on GitHub issue; screen endpoints agreed with Rodrigue in Swagger (Tuesday contract session).
- **Backend Correctness:** Additive Prisma migration (`hotel_id`, indexes, DB constraints); 1 transaction per business action; idempotent mutations; concurrency-safe (exclusion constraint / advisory lock / `SELECT ... FOR UPDATE`); money as integer/Decimal (never float); UTC stored, `dd/mm/yyyy` `Africa/Kigali` displayed.
- **Security & Rules:** Permission guard + Swagger (with examples) on every route; acting user recorded on writes (PIN switch); sensitive fields masked (`view_sensitive`, `#65`); nothing changeable hardcoded (Settings/seeds; unknowns to `#35`); critical records reversed (never overwritten); audit log on every mutation; approvals via `#25`.
- **Frontend UI (when applicable):** `@phosphor-icons/react` only; design tokens only (no hardcoded colors/gradients); modal forms; dense layout; 1 primary action/screen; loading/empty/error/success states + toast; `components/ui` reused; files `< 1,200` lines; no horizontal scroll at `1280px`; **"Property"** never "Hotel"; Iacre UI sign-off recorded.
- **Verification & Merge:** Unit tests (money/rules) + integration tests per route (normal, forbidden role, second Property) + `≥ 80%` coverage on changed backend module files + required Playwright e2e; zero TODOs/stubs/skipped tests; user manual page updated (`docs/user-manual/`); PR (`Closes #n`, evidence, checklist) CI green, Iacre approved, squash-merged to `main`, verified on staging, board card moved to Done.

---

## Stage 0 — Pre-Flight, Setup & Unblocking

- [x] **0.1 Local Machine Environment:** Node `20.20.2` (nvm), `inn-hms` Docker stack (PG `5434`, Redis `6380`, MinIO `9000/9001`, 223 migrations, 33 seeded users), `ku` Postgres 15 (`ku-dev-postgres` port `5438`, `ku_db`), `ku/backend/.env` & `ku/frontend/.env.local`.
- [ ] **0.2 Access & Identity Verified:** Write access on `INN-SYNC-LTD/ku`, GitHub Project board, staging URL + login, team channel. Git identity in `ku` confirmed as `prince23140-lab` (not GitLab).
- [ ] **0.3 Day-1 Clarifications Confirmed with Iacre:**
  - [ ] Go-live date (`07/01/2027` vs `08/01/2027`) & Demo day (Wed 16:00 vs Thu)
  - [ ] Branching rule for `Prince` branch vs `feat/<area>-<short>` PRs to `main`
  - [ ] `docs/ui-conventions.md` delivery date (needed before `#75`)
  - [ ] W1 capacity (11 est. days vs ~9 days) & sequencing gaps (`#71`→`#43`, `#73`→`#31`, `#72`→`#46`)
  - [ ] Confirm Arcade go-live scope (per-activity only; packages `#97` & reservations `#98` in Phase 2) & `#35` client contact
- [ ] **0.4 HMS Read-Through & W1 Plan Comments Posted:**
  - [ ] Read `inn-hms` `modules/pos` + `frontend/app/(dashboard)/pos` → post plan comment on `#71`
  - [ ] Read `inn-hms` `modules/health-club` (`bookings.service.ts`, `sessions.service.ts`) + SP §1–§4, §16 → post plan comment on `#72`
  - [ ] Read SP §7, §16 + `service-pricing.service.ts` → post plan comment on `#73`
  - [ ] Read AR §1, §2, §14, Arcade Menu → post plan comment on `#74`
  - [ ] Read FO §3.2, §3.3 → post plan comment on `#75`
- [ ] **0.5 Tuesday Contract Session Complete:** Agreed `#40` & `#42` Swagger/seeds with Rodrigue; `#28` payment component & `#25` approval contract with Iacre.
- [ ] **0.6 Bootstrap `#22` Merged & `ku` Running Locally:**
  - [ ] `#22` merged to `main` (hotel-only modules dropped per `PLAN.md §2`)
  - [ ] Created GitHub branch `Prince` from `origin/main` (`git switch -c Prince origin/main && git push -u origin Prince`)
  - [ ] Ran `npm ci` (`backend/` & `frontend/`), `npx prisma generate`, `npx prisma migrate deploy`, KU demo seeds, `npm run dev` (API `3300`, web `3301`), seeded admin logs in

---

## Milestone 1 — W1: Foundation and First Money (Due: 18/12/2026 | 11 est. days)

**Milestone Goal:** Walk-in entrance fee sold, paid, receipted & printed on staging; restaurant POS sells a bill; facility slot refuses overlap; approval routes; audit shows history; second Property sees none of first Property's data.

### Task 1.1 — `#71` Restaurant POS Port (`L` · 3d · Fullstack)
- **Start Gate:** `#22` merged, app runs locally | **Reqs:** HMS `pos`, FO §6.3, FO §13, AR §5 | **HMS Reuse:** `modules/pos`, `frontend/app/(dashboard)/pos`, `pos-outlets`, `pos-settings`
- [ ] Enable `pos` module for Property; verify `pos`, `pos-outlets`, `pos-settings` load cleanly with zero room references
- [ ] Seed 5 demo outlets: Front Office, Events, Sports, Arcade & Bowling, Restaurant + sample restaurant menu & tables
- [ ] Remove all "Charge to room" / room / folio paths from UI and API
- [ ] Implement "Charge to event booking" posting to booking account (`#43`, `#28`) — or written deferral of `#43` statement link agreed with Iacre
- [ ] Existing POS unit suites pass + unit test for charge-to-booking posting
- [ ] Integration tests for every changed route (normal + forbidden role + second Property), `≥ 80%` coverage
- [ ] Staging smoke test with printer (`#41`): order → settle → print → cashier shift open/close with blind count, X/Z, refund with approval
- [ ] User manual pages verified (`docs/user-manual/`), PR merged (`Closes #71`), staging verified

### Task 1.2 — `#72` Sports Bookings (`L` · 3d · Fullstack)
- **Start Gate:** `#22` merged, `#40` Swagger/seed, `#25` API | **Reqs:** SP §1, §2, §4, §16 | **HMS Reuse:** `modules/health-club` (`bookings.service.ts`, `sessions.service.ts`, `visits.service.ts`)
- [ ] Prisma migration for sports bookings (`hotel_id`, slot link to `#40`, exclusion constraint preventing overlap)
- [ ] One-transaction idempotent booking creation (multi-hour; statuses `Pending`, `Confirmed`, `Completed`, `Cancelled`)
- [ ] Day/week/month schedule endpoints per facility (`#40`); operating hours from Settings; before-hours triggers approval (`#25`)
- [ ] Maintenance & private-event blocks with reason/duration, preview of affected bookings before saving, 1-week-ahead setting/warning (SP §4), `#46` notification hook
- [ ] Walk-in play: record customer + payment, assign next free slot
- [ ] Tests: unit (availability, before-hours), integration (all routes + forbidden role + second Property), concurrency test (2 parallel bookings → exactly 1 wins), Playwright e2e (book, block, conflict)
- [ ] Screens (schedule + booking modal) compliant with UI rules + Iacre sign-off, user manual, PR merged (`Closes #72`)

### Task 1.3 — `#74` Arcade & Bowling Register & Pricing Modes (`M` · 2d · Fullstack)
- **Start Gate:** `#71` outlets seeded, `#40` facility types | **Reqs:** AR §1, §2, §MENU, §14 | **HMS Reuse:** `pos` menu items, variants, outlet settings
- [ ] Model activities as facility (`#40`) + POS menu item on Arcade outlet (`#71`) with charging modes (`per person`, `per game/session`, `per time`), configurable price & duration (zero hardcoded constants)
- [ ] Seed 23 menu games + 2 bowling lanes (PlayStation/timed items as `per time`; prices/durations blank until `#35` confirmed)
- [ ] CRUD + deactivate endpoints; price/duration edits require approval (`#25`) and write audit log
- [ ] Usage query ranking most & least used activities
- [ ] Tests: unit (mode pricing calculations), integration (all routes + forbidden role + second Property)
- [ ] Activity register list & modal screens + Iacre sign-off, user manual, PR merged (`Closes #74`)

### Task 1.4 — `#73` Sports Pricing Bands (`M` · 2d · Fullstack)
- **Start Gate:** `#72` in review, `#25` & `#28` available (`#31` or property-scoped table) | **Reqs:** SP §7, §16 | **HMS Reuse:** `health-club/service-pricing.service.ts`, `invoicing.service.ts`
- [ ] Property-scoped price bands per sport & time-of-day (KU seed: Football `08:00–17:00` = `50,000` RWF/h, `17:00–00:00` = `80,000` RWF/h; Basketball left open per `#35`)
- [ ] Interval band-splitting cost engine in integer RWF + discounts/agreements with approver + `#79` override hook + `#28` invoice/payment wiring into `#72`
- [ ] Price edit endpoint guarded by permission + approval (`#25`) + audit log
- [ ] Tests: unit (16:00–18:00 football = `50,000 + 80,000`, boundary, midnight end, multi-hour), integration (unpermitted edit refused + audited + second Property)
- [ ] Pricing UI + Iacre sign-off, user manual, PR merged (`Closes #73`)

### Task 1.5 — `#75` Walk-In Registration & Entrance Fee Screens (`S` · 1d · Frontend)
- **Start Gate:** `#42` & `#28` Swagger/merged, `#41` print route, `docs/ui-conventions.md` | **Reqs:** FO §3.2, §3.3
- [ ] Today's walk-ins list with statuses (`awaiting payment`, `confirmed`, `exempt`, `admitted`)
- [ ] Walk-in modal: mandatory fields per visit purpose from Settings, adults/children, booking lookup, live API fee (no browser fee math), shared payment component (`#28`), receipt print (`#41`)
- [ ] Playwright e2e (Flow 2): register, pay, receipt in `< 30s` on staging
- [ ] Iacre UI sign-off, user manual, PR merged (`Closes #75`)

### W1 Milestone Exit Check
- [ ] **W1 Complete:** Restaurant bill ordered/settled/printed on staging; walk-in sold/paid/receipted `< 30s`; concurrent sports booking allows exactly 1 winner; football 16:00–18:00 band split verified; arcade modes & usage working; all W1 PRs green & deployed to staging.

---

## Milestone 2 — W2: Bookings, Tickets and Arcade Sales (Due: 24/12/2026 | 18 est. days)

**Milestone Goal:** Bookings confirm only on verified deposit/LPO with zero double-booking; quotations GM-approved, versioned & PDF-exported; event & arcade tickets validate once; timed arcade sessions auto-end; sports sessions blocked while unpaid; housekeeping sees confirmed-event tasks.

### Task 2.1 — `#81` Arcade Cashier & QR Tickets (`M` · 2d · Fullstack)
- **Start Gate:** `#71`, `#28`, `#39`, `#41` | **Reqs:** AR §5, §12, §13 | **HMS Reuse:** `pos` order/bill/settle, `cashier-shift.service.ts`, `blind-count.ts`
- [ ] Arcade ticket + per-activity entitlement schema (unique number per Property from `#39`, bill/payment links, QR payload = ticket number only)
- [ ] One-transaction idempotent issuance refusing issuance before recorded payment; audited reprint with reason
- [ ] Cashier screen on Arcade outlet (activities, players, `#28` payment, `#41` print); shift totals by method equal recorded payments (feeds `#33`)
- [ ] Tests: unit (issue gate), integration (forbidden role + second Property), e2e (sell & print)
- [ ] Iacre UI sign-off, user manual, PR merged (`Closes #81`)

### Task 2.2 — `#82` Ticket Validation, Redemption & Session Timers (`L` · 3d · Fullstack)
- **Start Gate:** `#81`, `#40` | **Reqs:** AR §6, §7, §12
- [ ] Scan/type ticket → show entitlements → redeem against machine/lane (`#40`) with DB unique constraint making reuse impossible (refusal returns first-use time & location)
- [ ] Session tracking (players, games/minutes, start, DB-persisted planned end time); `@nestjs/schedule` job auto-ends timed sessions; extension via linked new sale
- [ ] Attendant screen with live countdown, once-only result, USB keyboard-wedge scanner support
- [ ] Tests: unit (redemption arithmetic & timer expiry), integration + concurrency (2 parallel scans of 1 ticket → 1 wins), e2e (Flow 7: scan, redeem, reuse refused)
- [ ] Iacre UI sign-off, user manual, PR merged (`Closes #82`)

### Task 2.3 — `#77` Sports Payment Status & Verification Before Play (`S` · 1d · Fullstack)
- **Start Gate:** `#72`, `#28` | **Reqs:** SP §5, §16
- [ ] Derive `Paid`, `Unpaid`, `Partially paid`, `Refunded` strictly from `#28` payable (never manual flag); official channels from Settings (MoMo Pay Code, bank accounts, authorized cash; bank transfers wait in Finance queue)
- [ ] Start-session gate refuses start unless fully paid or covered by agreement (`#79`); confirmation record prints with verifying staff; status visible on schedule
- [ ] Tests: unit (start gate), integration (forbidden role + second Property), e2e (Flow 6 part: pay then start)
- [ ] User manual, PR merged (`Closes #77`)

### Task 2.4 — `#78` Sports Playing-Time Extensions (`S` · 1d · Fullstack)
- **Start Gate:** `#77` | **Reqs:** SP §3, §5, §16
- [ ] Child extension record on running session; verifies next facility slot is free (refuses conflict & displays conflicting booking); prices using `#73` band; separates extension revenue for `#90`
- [ ] Tests: unit (conflict refusal + band choice), integration (forbidden role + second Property), e2e (Flow 6 part)
- [ ] Extend button on running-session UI + Iacre sign-off, user manual, PR merged (`Closes #78`)

### Task 2.5 — `#80` Sports Rescheduling & Cancellations (`S` · 1d · Fullstack)
- **Start Gate:** `#72`, `#25`, `#28` | **Reqs:** SP §6, §16
- [ ] Reschedule preserves original booking linked to revised booking (who & when); notice rule from Settings (`48h` at KU) routes out-of-window changes to approval (`#25`); `#40` availability checked
- [ ] Cancellation with reason; Finance refund request states (`Requested`, `Approved`, `Paid`, `Refused` via `#28`); `#46` notification hook
- [ ] Tests: unit (both sides of notice boundary), integration (forbidden role + second Property)
- [ ] History UI + Iacre sign-off, user manual, PR merged (`Closes #80`)

### Task 2.6 — `#79` Sports Customers & Teams (`M` · 2d · Fullstack)
- **Start Gate:** `#72`, `#73`, `#25` | **Reqs:** SP §8, §16 | **HMS Reuse:** `HcCompany`, `HcCompanyContract`, `companies.service.ts`, `contracts.service.ts`, `contract-reminders.service.ts`
- [ ] Team/customer profiles (walk-ins get no profile unless returning); agreements (amount + allocated hours/period) created/ended only with approval (`#25`); hours used vs allocated displayed
- [ ] Recurring reservations written as contracted slots in `#40` protected against ordinary/walk-in bookings; expiry reminders
- [ ] Tests: unit (contracted Tue 18:00–20:00 refuses walk-in, accepts team), integration (forbidden role + second Property + sensitive field masking `#65`)
- [ ] Profile & agreement screens + Iacre sign-off, user manual, PR merged (`Closes #79`)

### Task 2.7 — `#76` Kitchen Display (KDS) Port (`S` · 1d · Fullstack)
- **Start Gate:** `#71` | **Reqs:** HMS `kds` | **HMS Reuse:** `modules/kds`, `lib/kds-live.ts`, `frontend/app/(dashboard)/kds`
- [ ] Enable `kds` module for Property; Restaurant outlet-to-station routing in Settings (`KdsStation`)
- [ ] Existing KDS suites pass + e2e (Flow 3 part: POS order appears on KDS within `2s` and bumps)
- [ ] User manual, PR merged (`Closes #76`)

### Task 2.8 — `#85` Housekeeping Screens (`M` · 2d · Frontend)
- **Start Gate:** `#47`, `#48` Swagger/merged | **Reqs:** HK §2–§4, §6–§8 | **HMS Reuse:** `frontend/app/(dashboard)/housekeeping`
- [ ] Manager board (today's tasks by area/employee; past-deadline tasks highlighted in red)
- [ ] Task detail (checklist ticks + photo upload), inspection form, evening review, upcoming confirmed-event tasks panel, urgent cleaning shortcut
- [ ] Playwright e2e (Flow 10: assign, tick, inspect), Iacre UI sign-off, user manual, PR merged (`Closes #85`)

### Task 2.9 — `#83` Front Office Screens: Bookings, Calendar, Quotations (`L` · 3d · Frontend)
- **Start Gate:** `#43`, `#44`, `#40` Swagger/merged | **Reqs:** FO §4.1–§4.5, §5.2, §5.3
- [ ] Booking form (§4.2 sections + status timeline) showing 50% verified deposit or Finance-confirmed LPO confirmation rule (LPO never shown as paid)
- [ ] Shared day/week/month calendar across ALL facilities (Reception, Sports, Arcade) with overlap warning & approved-exception path
- [ ] Quotation builder (version diff, GM approval submit, PDF download), `#28` payments, attachments, `#26` history panel, `#27` refetch hook
- [ ] Playwright e2e (Flow 4: enquiry → quotation → GM approval → deposit → confirmed), Iacre UI sign-off, user manual, PR merged (`Closes #83`)

### Task 2.10 — `#84` Front Office Screens: Events, Ticket Sales & Door Validation (`M` · 2d · Frontend)
- **Start Gate:** `#45` Swagger/merged | **Reqs:** FO §7.1, §7.2
- [ ] Event setup (categories, capacity), Events outlet ticket sale + payment + print, comps/discounts via approval, guest list, per-event totals
- [ ] Door validation screen (USB/camera scan, once-only result refusing second scan visibly)
- [ ] Playwright e2e (Flow 5: sell & validate, second scan refused), Iacre UI sign-off, user manual, PR merged (`Closes #84`)

### W2 Milestone Exit Check
- [ ] **W2 Complete:** Shared calendar displays Reception + Sports + Arcade; event & arcade tickets refuse second use; timed arcade session ends automatically; unpaid sports session blocked; KDS receives POS order `< 2s`; overdue housekeeping tasks show red; all W2 PRs merged & on staging.

---

## Milestone 3 — W3: Operations, Assets, Reconciliation & Reports (Due: 31/12/2026 | 20 est. days)

**Milestone Goal:** Handovers keep blind-count differences; reconciliation separates every bucket per outlet; every department daily report exports PDF/Excel with zero double counting; assets registered, scanned & tracked with full custody chain.

### Task 3.1 — `#89` Arcade Unused Credits, Interruptions, Discounts, Comps & Refunds (`M` · 2d · Fullstack · `needs:client-input`)
- **Start Gate:** `#82`, `#25`, `#35` answers (or documented Settings defaults) | **Reqs:** AR §8, §9, §13
- [ ] Immutable adjustment records (original ticket/payment untouched; type, amount, reason, approver); expiry/transfer/comp policy read from Settings
- [ ] Role rules: discounts (Arcade Manager), refunds (Finance `#28`), comps (configured role); separate reconciliation buckets exposed to `#33`
- [ ] Tests: unit (adjustment bookkeeping), integration (forbidden role + second Property)
- [ ] UI + Iacre sign-off, user manual, PR merged (`Closes #89`)

### Task 3.2 — `#88` Arcade Equipment Issuance, Faults & Maintenance (`M` · 2d · Fullstack)
- **Start Gate:** `#82`, `#59` | **Reqs:** AR §10, §11, §14
- [ ] Shoe/ball/equipment issuance & returns linked to session/booking (qty, condition, damage/loss)
- [ ] Fault report marks facility unavailable in `#40` (vanishes from cashier & reservations until returned to service); maintenance log with downtime (`#59`); notification escalation to Arcade Manager
- [ ] Tests: unit (availability toggle), integration (forbidden role + second Property)
- [ ] Attendant fault & issuance screens + Iacre sign-off, user manual, PR merged (`Closes #88`)

### Task 3.3 — `#86` Sports Supervision (`M` · 2d · Fullstack)
- **Start Gate:** `#72`, `#50` | **Reqs:** SP §9, §11, §16
- [ ] Staff shift & daily facility responsibility (`#50`), condition before/after session, incidents/refereeing assistance, safety reports, player lists submitted & verified (`#65` masking)
- [ ] Enforce no two unrelated teams sharing a facility (`#40`)
- [ ] Tests: integration (forbidden role + second Property), e2e (record session)
- [ ] Supervision screens + Iacre sign-off, user manual, PR merged (`Closes #86`)

### Task 3.4 — `#87` Sports Equipment (`S` · 1d · Fullstack)
- **Start Gate:** `#49`, `#86` | **Reqs:** SP §10
- [ ] Stock items seeded (`footballs`, `whistles`, `chasubles`, `chronometers`, `basketballs` via `#49`); condition/damaged/missing/worn tracking (`usable = total - damaged - missing - worn`), maintenance/replacement requests (`#59`), minimum-stock alerts
- [ ] Tests: unit/integration (2 of 10 footballs damaged → 8 usable + replacement request raised; forbidden role + second Property)
- [ ] Equipment UI + Iacre sign-off, user manual, PR merged (`Closes #87`)

### Task 3.5 — `#90` Sports Daily Report & Dashboard (`M` · 2d · Fullstack)
- **Start Gate:** `#30`, `#33` | **Reqs:** SP §13, §15, §16 | **HMS Reuse:** `health-club/reports.service.ts`
- [ ] Built on `#30`: revenue per sport, bookings, walk-ins, sessions, cancellations, outstanding, refunds, extension revenue (zero double counting); `generated → verified → submitted` flow (Sport Manager verifies before Finance sees it)
- [ ] Dashboard (today's bookings, free/occupied, live sessions, payments received/pending, revenue, alerts) + PDF/Excel export
- [ ] Tests: unit (utilisation = `booked / operating hours`, no double counting, unverified hidden from Finance), integration (forbidden role + second Property)
- [ ] UI + Iacre sign-off, user manual, PR merged (`Closes #90`)

### Task 3.6 — `#91` Arcade & Bowling Daily Reports (`M` · 2d · Fullstack)
- **Start Gate:** `#30`, `#33`, `#89` | **Reqs:** AR §14, §1, §13
- [ ] Built on `#30`: combined & separate Arcade/Bowling revenue, sales & usage by game/lane (highest/lowest performers), tickets (issued/redeemed/unused), discounts/refunds/comps, faults/maintenance/downtime, reconciliation discrepancies
- [ ] Monthly Excel export with one sheet per section + PDF export
- [ ] Tests: unit (no double counting, multi-sheet Excel), integration (forbidden role + second Property)
- [ ] UI + Iacre sign-off, user manual, PR merged (`Closes #91`)

### Task 3.7 — `#94` Housekeeping Consumables & Requisitions Screens (`S` · 1d · Frontend)
- **Start Gate:** `#61` Swagger/merged | **Reqs:** HK §9, §10, §13
- [ ] Consumables stock view (liquid soap, toilet-cleaning products, hand soap, air fresheners, toilet paper), request modal, open requisitions list with stage, age & overdue flag
- [ ] Playwright e2e (raise request), Iacre UI sign-off, user manual, PR merged (`Closes #94`)

### Task 3.8 — `#92` Front Office Screens: Complaints, Lost & Found, Handovers (`M` · 2d · Frontend)
- **Start Gate:** `#52`–`#55` Swagger/merged | **Reqs:** FO §8, §9, §10.1, §10.2 | **HMS Reuse:** `frontend/app/(dashboard)/front-desk`
- [ ] Complaint register (department filters, overdue markers); Lost & Found (photo + movement history, `#65` masking)
- [ ] Shift handover (auto-filled figures + 2 PIN signatures); Cash handover (blind count first → expected + unadjusted difference → print)
- [ ] Playwright e2e (Flow 8 part: cash handover with 2 PINs & print), Iacre UI sign-off, user manual, PR merged (`Closes #92`)

### Task 3.9 — `#93` Front Office Screens: Daily Report, Dashboard & Client Page (`M` · 2d · Frontend)
- **Start Gate:** `#56`, `#67` Swagger/merged | **Reqs:** FO §12, §15.1 | **HMS Reuse:** `frontend/app/(dashboard)/front-office-reports`
- [ ] Dashboard stat cards & lists, daily report on `#30` with export, client history & follow-up page reachable from any record (`#65` masking)
- [ ] Test verifying today's dashboard totals === daily report totals + e2e (open dashboard, export), Iacre UI sign-off, user manual, PR merged (`Closes #93`)

### Task 3.10 — `#95` Asset Screens: Register, Import, Labels & Verification (`M` · 2d · Frontend)
- **Start Gate:** `#51`, `#57` Swagger/merged | **Reqs:** AS §1–§4, §10, §15
- [ ] Asset register & detail page with history panel (first view seeded for kitchen & restaurant utensils), registration modal with docs, Excel import with preview before commit
- [ ] Barcode label print; verification run screen with USB scanner & discrepancy flagging (scanning printed label opens asset on any desk)
- [ ] Playwright e2e (Flow 9: register & verify), Iacre UI sign-off, user manual, PR merged (`Closes #95`)

### Task 3.11 — `#96` Asset Screens: Transfers, Issuance, Condition, Damage & Loss (`M` · 2d · Frontend)
- **Start Gate:** `#58`, `#59` Swagger/merged | **Reqs:** AS §5–§9
- [ ] Transfer & temporary issuance modals displaying full approval trail (request → approval → Asset Manager verification → receiving acknowledgement)
- [ ] Custody chain on asset page; condition & maintenance tab with downtime; damage/loss report with investigation outcome
- [ ] Playwright e2e (transfer approved & acknowledged), Iacre UI sign-off, user manual, PR merged (`Closes #96`)

### W3 Milestone Exit Check
- [ ] **W3 Complete:** Faulty arcade lane vanishes from sale; 2/10 damaged footballs shows 8 usable; Sports & Arcade reports verified with zero double counting & multi-sheet Excel; handover prints with 2 PINs; FO dashboard === daily report; barcode scan opens asset with full custody chain; all W3 PRs merged & on staging.

---

## Milestone 4 — W4: UAT and Go-Live at Kigali Universe (Due: 08/01/2027*)

- [ ] **4.1 Parallel Run Support:** Attend daily 11:00 UAT triage at KU; verify Sports, Arcade, POS, KDS, FO, HK & Asset flows beside manual registers.
- [ ] **4.2 Same-Day Bug Resolution:** Reproduce and fix all assigned `type:bug` defects cleanly via PR (zero hardcoded KU patches).
- [ ] **4.3 Configuration Integrity (`#35`):** Confirm all KU Sports & Arcade prices, hours, activity lists, and policies live strictly in Settings/exported config JSON, never in code.
- [ ] **4.4 End-of-Day Cash Reconciliation Parity:** Confirm daily POS/Sports/Arcade/FO collections match physical cash & shift handovers.
- [ ] **4.5 Department Head Sign-Off & Phase 2 Prioritization:** Department sign-offs recorded on `#36`; W4 retro completed.

---

## Milestone 5 — Phase 2: Post-Go-Live (After Go-Live | 9 est. days)

- [ ] **`#97` Arcade Packages & Combined Offers (`M` · 2d · Fullstack · `needs:client-input`)** — Reqs: AR §3, §6. Package contents/validity → 1 ticket with per-activity entitlements (3 games + 1 bowling → 2 games left after 1 game & 1 lane redeemed). Unit + integration tests.
- [ ] **`#98` Arcade Reservations (`M` · 2d · Fullstack)** — Reqs: AR §4. Birthday/corporate/group bookings allocated in `#40`, on shared calendar, linked from `#43`; lane under maintenance refused. Integration tests.
- [ ] **`#99` Sports Cleaning & Maintenance (`S` · 1d · Fullstack)** — Reqs: SP §12. Cleaning schedules as `#47` tasks, bib cleaning, maintenance requests visible in HK queue (`#59`). Integration tests.
- [ ] **`#100` Phone & Tablet Layouts (`M` · 2d · Frontend · Depends: `#38`)** — Reqs: HK §4, §6, AS §10. Responsive HK tasks/inspections + camera barcode scan (`@zxing/browser`) over LAN HTTPS, PIN sign-in, large touch targets, offline draft state; mobile-viewport e2e (20-asset camera run).
- [ ] **`#101` Leave & Roster Visibility (`S` · 1d · Fullstack)** — Reqs: HK §5, SP §9. Department manager views over `#50`; warning when assigning task to staff on leave. Integration tests.
- [ ] **`#102` Asset Depreciation & Disposal Screens (`S` · 1d · Frontend · Depends: `#69`)** — Reqs: AS §11, §12. Financial tab, depreciation run screen, disposal workflow with approval trail; e2e disposal; Iacre sign-off.

---

## Critical E2E Flows Owned by Prince (`testing-plan.md`)

| Flow | Scenario (Playwright on Staging) | Issues | Passing |
|---|---|---|---|
| Flow 2 | Walk-in: register, pay cash, print; discount needs approval | `#75` | `[ ]` |
| Flow 3 | Restaurant POS: order, KDS (`< 2s`), settle, print; charge F&B to event | `#71`, `#76` | `[ ]` |
| Flow 4 | Event: enquiry → quotation → GM approval → PDF → deposit → confirmed; overlap refused | `#83` | `[ ]` |
| Flow 5 | Event Ticket: sell, print, door validate, second scan refused | `#84` | `[ ]` |
| Flow 6 | Sports: book pitch, pay, unpaid start blocked, extend when next slot free | `#72`, `#77`, `#78` | `[ ]` |
| Flow 7 | Arcade: sell ticket, redeem entitlement, timed session auto-ends, reuse refused | `#81`, `#82` | `[ ]` |
| Flow 8 | Close Day: blind-count cash handover (2 PINs), daily report PDF & Excel | `#92`, `#90`, `#91` | `[ ]` |
| Flow 9 | Assets: register, print label, USB scan opens asset, verification discrepancy | `#95` | `[ ]` |
| Flow 10 | Housekeeping: confirmed event creates tasks, tick checklist, inspection recorded | `#85` | `[ ]` |
