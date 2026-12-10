Closes #72

## Why and what

Adds Sports bookings (`SportsModule`, `/sports`, and `/sports/facilities`) for managing Football and Basketball pitches/courts, daily/weekly/monthly schedules, multi-hour and walk-in bookings, early-booking approvals, and maintenance/private-event closures. Look first at `backend/prisma/migrations/20261210120000_sports_bookings/migration.sql` (PostgreSQL `btree_gist` exclusion constraint `sports_booking_no_overlap` on half-open `tstzrange(start_at, end_at, '[)')` + staged RLS; tables are `sports_*`-namespaced with nullable `external_facility_id`/`facility_slot_id` so they stay collision-free when `#40` merges), `backend/src/modules/sports/sports.service.ts` (`#25` `EARLY_BOOKING` approval + effect, `#28` `Payables` + `PaymentsService` confirmation on coverage, `#26` `assertNotCritical` + `CorrectionService`, `#39` `SPORTS_BOOKING` numbering), and `backend/src/modules/sports/sports-blocks.service.ts` (pre-save affected-customers preview and explicit confirmation).

## Evidence

- [x] AC 1: Block over a confirmed booking shows affected customers before saving (`backend/test/sports.e2e-spec.ts` + 2-step preview in `frontend/components/sports/block-dialog.tsx`)
- [x] AC 2: Two desks booking the same slot at once — exactly one wins (`backend/test/sports.e2e-spec.ts` parallel controller test + direct SQL exclusion-constraint check)
- [x] Local gates green: ESLint `0/0`, `npm run migrate` (`241/241`), `npm run typecheck`, `npm run build` (109/109 routes), unit `2/2` (`24/24`), PG integration `4/4` (`71/71`), changed-line coverage `557/614` (`90.7%`, `0` unmeasured), idempotent `seed:dev` (x2), live `check:isolation` (`58/58`)
- [ ] Screenshots attached (light, dark, phone: schedule day/week/month, booking modal, block-conflict preview, booking detail with approvals/payments/history, facilities) and UI/UX sign-off requested from @Iacre

## Author checklist (see docs/process/definition-of-done.md)

**Correctness**
- [x] one transaction per business action; mutating endpoints idempotent
- [x] rules in database constraints; concurrency case handled (lock or constraint)
- [x] money as integer/Decimal; dates UTC in, property time zone out

**Tenancy and permissions**
- [x] `hotel_id` on new tables; every query scoped; second-tenant test present
- [x] permission guard on every route; forbidden-role test present; acting user recorded
- [x] sensitive fields masked; exports respect `view_sensitive`

**Rules of the product**
- [x] nothing changeable hardcoded (Settings, env, seed)
- [x] records editable and deletable, or declared critical and reversed; audit log written
- [x] approvals through the engine with a reason; no double counting

**Tests and migration**
- [x] tests named in the issue exist; coverage of changed backend files ≥ 80% (`90.7%`)
- [x] migration additive or with a tested data migration; seeds updated (`npm run seed:dev`)
- [x] Swagger updated for every new or changed endpoint

**Frontend** (if any; see docs/ui-conventions.md)
- [x] matches "The look": one job, clear hierarchy, calm spacing, contrast, aligned cards, semantic markup
- [x] KU `Icon` set (`lib/icons.tsx`), tokens, violet accent only for place and primary action, no gradients, short forms in windows, one primary action
- [x] loading, empty, error, success states; toast on every action
- [x] `dd/mm/yyyy`, money format, "Property" never "Hotel"; file under 1,200 lines
- [ ] UI/UX sign-off requested from the lead

**Docs**
- [x] user manual page, runbook, ADR or ui-conventions touched where the change requires (`docs/user-manual/sports.md`)
