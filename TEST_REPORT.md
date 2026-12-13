# Test Report — VenueFlow

This report documents the actual, verified automated test, lint, and production build results for **VenueFlow — Event Management & Ticket Booking System**.

---

## 1. Summary

| Check | Command | Status | Result |
|---|---|---|---|
| **Backend Test Suite** | `cd backend && npm test` | **PASS** | **49 / 49 passed** (10 suites, 0 failed, `95.2s`) |
| **Frontend Test Suite** | `cd frontend && npm test` | **PASS** | **26 / 26 passed** (6 files, 0 failed, `13.5s`) |
| **Frontend Lint** | `cd frontend && npm run lint` | **PASS** | **0 errors**, 11 pre-existing warnings (`oxlint`) |
| **Frontend Build** | `cd frontend && npm run build` | **PASS** | Built cleanly (`vite build`, `2.54s`) |

---

## 2. Backend Tests (`backend/`)

- **Runner:** Node.js built-in test runner (`node --test --test-concurrency=1`)
- **Database:** Isolated real **MongoDB Atlas** replica set database (`venueflow_test` via `MONGODB_TEST_URI`; never uses `venueflow` dev DB)
- **Command:** `cd backend && npm test`

### Suites & Verified Counts (49/49 Passing)

| Suite / File | Tests | Key Scenarios Verified |
|---|---:|---|
| `tests/auth.test.js` | 13 | User schema & password hiding, registration validation, admin self-assignment blocked (`403`), duplicate email (`409`), bcrypt login, JWT signing/verification/tamper rejection, `/api/auth/me` (Bearer & Cookie), logout, `/api/health`, RBAC middleware |
| `tests/event.test.js` | 7 | Event schema & validation, organizer create / attendee blocked, duplicate `eventCode` (`409`), search/category/date/`mine`/pagination, organizer ownership & admin access, **`minPrice` / `maxPrice` / combined range / empty match / negative price (`400`) / `minPrice > maxPrice` (`400`)** |
| `tests/booking.test.js` | 11 | Confirmed booking with server-side price calc, auth/RBAC enforcement, past-event booking rejection (`400`), invalid quantities & missing event, insufficient seats (`409`), 10 concurrent booking race (zero overselling), transaction rollback, booking history & ownership, 6 concurrent cancellations + repeated cancel (`409`), **past-event cancellation rejection (`400`, seats unchanged)**, active-booking event deletion guard (`409` → `200` after cancel) |
| `tests/analytics.test.js` | 7 | Analytics RBAC, organizer isolation & spoofed `organizerId` ignored, cancelled bookings excluded from revenue/tickets, `7d`/`30d`/`90d`/`custom` date ranges, weekly/monthly granularity, per-event performance & clamped capacity utilization, empty organizer analytics, admin platform-wide overview, invalid range/granularity (`400`) |
| `tests/admin.test.js` | 6 | Admin RBAC enforcement (`401`/`403`), user listing/search/role/status/pagination (no password exposed), safe activate/deactivate + self-deactivation protection, platform-wide events with organizer info & deletion guard, platform-wide bookings with search/status/event filters & `cancelledAt`, enriched overview (`userGrowth`, `bookingTrends`) |
| `tests/customer.test.js` | 5 | Booking summary accuracy (upcoming, completed, cancelled, tickets, confirmed-only spending) scoped to JWT user, empty attendee summary, ownership & cancellation seat restoration, profile update without role escalation, password change validation & login verification |

### Recent Red-Green-Refactor TDD Evidence
Two audit-identified backend gaps were fixed strictly test-first:

1. **RED phase (`node --test --test-concurrency=1 tests/booking.test.js tests/event.test.js`):**
   - `tests/booking.test.js` — *rejects cancelling a booking after the event has already started without restoring seats* → **FAIL** (`200 !== 400`).
   - `tests/event.test.js` — *supports minPrice and maxPrice filtering and rejects invalid price ranges* → **FAIL** (`3 !== 2`).
2. **GREEN phase (`cd backend && npm test`):**
   - Added past-event guard + early `cancelled` check inside `cancelBooking` (`backend/src/controllers/bookingController.js`).
   - Added `minPrice` / `maxPrice` validation and `ticketPrice` filter in `buildEventFilter` (`backend/src/utils/eventValidators.js`).
   - Re-ran full suite: **49 / 49 passed, 0 failed**.

---

## 3. Frontend Tests (`frontend/`)

- **Runner:** Vitest `^5.1.2` + `jsdom` `^29.1.1` + React Testing Library `^16.3.3` + `@testing-library/user-event` `^14.6.15` + `@testing-library/jest-dom` `^8.0.0`
- **Command:** `cd frontend && npm test`
- **API Strategy:** All network/service calls mocked (`vi.mock`); zero external database or live backend calls.

### Suites & Verified Counts (26/26 Passing)

| Test File | Tests | Key Scenarios Verified |
|---|---:|---|
| `src/test/ui-components.test.jsx` | 5 | `Button` click & disabled state, `Badge` variants, `LoadingSkeleton` accessible rows, `EmptyState` action callback, `ConfirmModal` open/confirm/cancel |
| `src/test/auth-pages.test.jsx` | 5 | Login validation, admin → `/admin` redirect, attendee → `/customer` redirect, failed login API error, registration name validation |
| `src/test/events-discovery.test.jsx` | 4 | Loading state & mocked list, category & search filters, empty results state, API error & retry |
| `src/test/event-booking.test.jsx` | 5 | Event details & quantity clamp to available seats, sold-out restriction, past-event restriction, successful booking + confirmation reference + seat refresh, failed booking error |
| `src/test/my-bookings.test.jsx` | 3 | Booking list rendering, cancel button visibility only on confirmed bookings, confirmation modal before cancelling, cancellation error banner |
| `src/test/protected-routes.test.jsx` | 4 | Unauthenticated redirect to `/login`, attendee/organizer blocked from `/admin` (`Unauthorized`), authorized role dashboard access |

---

## 4. Lint & Production Build

- **`cd frontend && npm run lint` (`oxlint`):**
  - **0 errors**, **11 warnings** (pre-existing `react(set-state-in-effect)` warnings on data-loading `useEffect` hooks).
- **`cd frontend && npm run build` (`vite build`):**
  - Succeeded cleanly with route-level code splitting (`index` ~`378.80 kB`, lazy Recharts chunk ~`458.35 kB`, CSS ~`42.72 kB`, hero image bundled). Zero chunk-size warnings.

---

## 5. Untested Areas & Known Limitations

- **Frontend unit tests not yet written for:** Admin Console tabs (`AdminOverviewTab`, `AdminUsersTab`, `AdminEventsTab`, `AdminBookingsTab`), Organizer Analytics (`DashboardPage`), `CustomerProfileTab`, and `EventForm`.
- **No E2E browser suite:** Full browser automation (Playwright/Cypress) is not configured.
- **No coverage threshold configured:** `@vitest/coverage-v8` and backend coverage reports are not yet wired into CI.
- **No CI/CD workflow:** Tests currently run locally/manually rather than automatically via GitHub Actions.
- **Price-range UI controls:** Backend supports `minPrice`/`maxPrice` query parameters on `GET /api/events`, while the frontend discovery bar currently exposes search, category, and date filters.
