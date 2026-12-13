# VenueFlow — Event Management & Ticket Booking System

VenueFlow is a full-stack event management and transactional ticket booking platform built for the **Incubyte TDD Kata** assessment. It connects event organizers, attendees, and platform administrators through role-based workspaces, real-time analytics, and concurrency-safe MongoDB transactions.

---

## 1. Project Overview

VenueFlow provides end-to-end event lifecycle management:
- **Public visitors** can explore live events, browse by category, search by name/venue, filter by date, and inspect event details.
- **Attendees (customers)** can register, reserve tickets inside atomic MongoDB transactions, review unique booking references, cancel upcoming bookings with guaranteed single seat restoration, view booking history, and manage their profile and password.
- **Organizers** can create, edit, and delete events (guarded against deleting events with active confirmed bookings) and monitor live revenue, ticket sales, booking trends, and capacity utilization.
- **Administrators** can inspect platform-wide analytics, manage user accounts (search, filter, paginate, activate/deactivate safely), oversee events across organizers, and monitor all bookings.

The frontend uses a **Deep Cocoa (`#25130A`) × Warm Canyon Brown (`#442A19`) × Bright Turquoise (`#1DCBBD`)** editorial theme paired with **Fraunces**, **Inter**, and **JetBrains Mono** typography.

---

## 2. Implemented Features

### Authentication & RBAC
- User registration (`attendee` role enforced server-side; self-assigned `admin` blocked).
- JWT authentication via `HttpOnly` cookie and `Authorization: Bearer` header.
- Password hashing using `bcrypt` (cost factor `12`).
- Protected profile update (`name`, `organization`) and password change flows.
- Role-based access control (`admin`, `organizer`, `attendee`) enforced on both backend middleware and frontend routes.
- Interactive terminal script (`npm run seed:admin`) for securely bootstrapping the initial admin account without hardcoding credentials.

### Event Management
- Full CRUD API for events (`eventCode`, `name`, `description`, `venue`, `category`, `date`, `ticketPrice`, `totalSeats`, `availableSeats`, `imageUrl`).
- Search, category filtering, date filtering, organizer scoping (`mine`), and pagination.
- Ownership enforcement for organizers; full platform oversight for admins.
- Event deletion protection returning `409 Conflict` when active `confirmed` bookings exist.

### Transactional Ticket Booking Engine
- Attendee-only ticket booking running inside MongoDB multi-document transactions (`session.withTransaction`).
- Server-side price calculation (client-supplied totals are ignored).
- Unique booking reference generation (`VF-YYYYMMDD-XXXXXXXX`).
- Conditional atomic seat decrement preventing overselling under concurrent requests.
- Past-event and invalid-quantity validation.
- Transactional booking cancellation restoring seats **exactly once** (guards against repeated and concurrent cancellations).

### Dashboards & Analytics
- **Organizer Analytics Dashboard (`/dashboard`):** Live MongoDB aggregation pipelines for total/upcoming events, confirmed bookings, tickets sold, confirmed-only revenue, average booking value, daily/weekly/monthly booking & revenue trends, per-event performance, capacity utilization (clamped `0–100%`), recent bookings, and date-range filters (`7d`, `30d`, `90d`, `custom`).
- **Admin Dashboard (`/admin`):** Platform-wide overview with user growth, booking trends, revenue trends, status distribution, and top-performing events; paginated User Management (safe self-deactivation and last-active-admin guards), Event Management, and Booking Management.
- **Customer Dashboard (`/customer`):** Overview KPIs, upcoming booked events, My Tickets (with booking references — no fabricated QR codes), filterable Booking History (`All`, `Upcoming`, `Completed`, `Cancelled`), dedicated Booking Details view (`/bookings/:id`), and Profile/Password settings (`/profile`).

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide React |
| **Backend** | Node.js (ESM), Express 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cookie-parser`, `cors`, `dotenv` |
| **Database** | MongoDB Atlas (replica set supporting multi-document transactions) |
| **Testing & Lint** | Node.js built-in test runner (`node --test`), Vitest 5, React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`, `oxlint` |

---

## 4. System Architecture

```text
React + Vite Frontend (port 5173)
        │
        │  Axios HTTP/JSON (Bearer JWT / HttpOnly Cookie)
        ▼
Express REST API (port 5000)
  ├── /api/health
  ├── /api/auth
  ├── /api/events
  ├── /api/bookings      ──► MongoDB Multi-Document Transactions
  ├── /api/analytics     ──► MongoDB Aggregation Pipelines
  └── /api/admin         ──► Admin-Only RBAC Middleware
        │
        ▼
MongoDB Atlas Replica Set
  ├── venueflow          (development database)
  └── venueflow_test     (isolated integration test database)
```

---

## 5. Project Folder Structure

```text
Event_ticket_booking_system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── env.js
│   │   ├── controllers/
│   │   │   ├── adminController.js
│   │   │   ├── analyticsController.js
│   │   │   ├── authController.js
│   │   │   ├── bookingController.js
│   │   │   ├── eventController.js
│   │   │   └── healthController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── Booking.js
│   │   │   ├── Event.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── analyticsRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── eventRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   └── index.js
│   │   ├── scripts/
│   │   │   └── seedAdmin.js
│   │   ├── utils/
│   │   │   ├── ApiError.js
│   │   │   ├── analyticsHelpers.js
│   │   │   ├── asyncHandler.js
│   │   │   ├── bookingValidators.js
│   │   │   ├── eventValidators.js
│   │   │   ├── token.js
│   │   │   └── validators.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── admin.test.js
│   │   ├── analytics.test.js
│   │   ├── auth.test.js
│   │   ├── booking.test.js
│   │   ├── customer.test.js
│   │   └── event.test.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   └── luxury-concert-hero.jpg
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── analytics/
│   │   │   ├── customer/
│   │   │   ├── ApiStatusPill.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── BrandLogo.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── EventForm.jsx
│   │   │   ├── KpiCard.jsx
│   │   │   ├── LoadingSkeleton.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── authContextInstance.js
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useHealthCheck.js
│   │   ├── layouts/
│   │   │   ├── DashboardLayout.jsx
│   │   │   └── PublicLayout.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── BookingDetailsPage.jsx
│   │   │   ├── CreateEventPage.jsx
│   │   │   ├── CustomerDashboardPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── EditEventPage.jsx
│   │   │   ├── EventDetailsPage.jsx
│   │   │   ├── EventsPage.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyBookingsPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RegistrationPage.jsx
│   │   │   └── UnauthorizedPage.jsx
│   │   ├── services/
│   │   │   ├── adminService.js
│   │   │   ├── analyticsService.js
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── bookingService.js
│   │   │   ├── eventService.js
│   │   │   └── healthService.js
│   │   ├── test/
│   │   │   ├── auth-pages.test.jsx
│   │   │   ├── event-booking.test.jsx
│   │   │   ├── events-discovery.test.jsx
│   │   │   ├── my-bookings.test.jsx
│   │   │   ├── protected-routes.test.jsx
│   │   │   ├── setup.js
│   │   │   └── ui-components.test.jsx
│   │   ├── utils/
│   │   │   ├── authRedirects.js
│   │   │   ├── categoryImages.js
│   │   │   ├── eventConstants.js
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 6. Prerequisites

- **Node.js** 18+ (22+ recommended)
- **npm** 9+
- **MongoDB Atlas** cluster (replica set required for multi-document transactions)

---

## 7. Backend Installation & Setup

```bash
cd backend
npm install
```

Create `backend/.env` with your own credentials (never commit `.env` files — they are excluded by `.gitignore`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/venueflow?retryWrites=true&w=majority
MONGODB_TEST_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/venueflow_test?retryWrites=true&w=majority
JWT_SECRET=<replace_with_a_strong_random_secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Optional — bootstrap the initial administrator account securely via interactive terminal prompt (masked password input):

```bash
npm run seed:admin
```

---

## 8. Frontend Installation & Setup

```bash
cd frontend
npm install
```

By default, the Axios client in `frontend/src/services/api.js` connects to the backend API at `http://localhost:5000/api` (or `VITE_API_URL` if configured in `frontend/.env`).

---

## 9. Running the Application

Start the backend and frontend in separate terminals:

**Terminal 1 — Backend API**
```bash
cd backend
npm run dev
```
Runs on `http://localhost:5000` (health check at `GET /api/health`).

**Terminal 2 — Frontend App**
```bash
cd frontend
npm run dev
```
Runs on `http://localhost:5173`.

**Production Frontend Build**
```bash
cd frontend
npm run build
npm run preview
```

---

## 10. Implemented REST API Endpoints

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | API and database connection status |

### Authentication & Profile (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new attendee account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user |
| `PATCH` | `/api/auth/me` | Authenticated | Update permitted fields (`name`, `organization`) |
| `PATCH` | `/api/auth/password` | Authenticated | Change password after verifying current password |

### Events (`/api/events`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/events` | Public (optional auth) | List events with search, category/date/mine filters, pagination |
| `GET` | `/api/events/:id` | Public | Retrieve event details by ID |
| `POST` | `/api/events` | Organizer, Admin | Create a new event |
| `PUT` | `/api/events/:id` | Owner Organizer, Admin | Update event details |
| `DELETE` | `/api/events/:id` | Owner Organizer, Admin | Delete event (blocked with `409` if confirmed bookings exist) |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Attendee | Create transactional booking & atomically decrement seats |
| `GET` | `/api/bookings/summary` | Authenticated | Attendee KPI summary & upcoming confirmed bookings |
| `GET` | `/api/bookings/my` | Authenticated | Authenticated user's booking history |
| `GET` | `/api/bookings/:id` | Owner, Admin | Retrieve individual booking details |
| `POST` | `/api/bookings/:id/cancel` | Owner, Admin | Transactionally cancel booking & restore seats once |

### Analytics (`/api/analytics`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/analytics/organizer/overview` | Organizer, Admin | Organizer KPIs, status distribution, recent bookings |
| `GET` | `/api/analytics/organizer/revenue` | Organizer, Admin | Confirmed-only revenue over time (`daily`/`weekly`/`monthly`) |
| `GET` | `/api/analytics/organizer/bookings` | Organizer, Admin | Booking trends, status distribution, recent bookings |
| `GET` | `/api/analytics/organizer/events` | Organizer, Admin | Per-event performance & clamped capacity utilization |
| `GET` | `/api/analytics/admin/overview` | Admin | Platform-wide KPIs, user growth, trends, top events |

### Admin Management (`/api/admin`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/users` | Admin | List users with search, role/status filter, pagination |
| `GET` | `/api/admin/users/:id` | Admin | User details with aggregated event/booking stats |
| `PATCH` | `/api/admin/users/:id/status` | Admin | Activate/deactivate user (protects self & last active admin) |
| `GET` | `/api/admin/events` | Admin | Platform-wide events with organizer info & booking stats |
| `GET` | `/api/admin/bookings` | Admin | Platform-wide bookings with search, status/event filter, pagination |

---

## 11. Testing & Results

### Backend Tests (MongoDB Atlas `venueflow_test`)
```bash
cd backend
npm test
```
Runs sequentially (`node --test --test-concurrency=1`) so live Atlas transaction suites do not interfere with each other.
- **Latest Result:** **49 / 49 passed** (10 suites, 0 failed)
- Covers: auth & JWT helpers, RBAC middleware, event CRUD & validation (including `minPrice`/`maxPrice` range filtering), real MongoDB transaction commit/rollback, concurrent booking oversell protection, past-event booking & cancellation guards, repeated/concurrent cancellation seat restoration, active-booking event deletion guard, organizer analytics isolation & date filters, admin user/event/booking management, and customer summary/profile/password flows.

### Frontend Tests (Vitest + React Testing Library)
```bash
cd frontend
npm test
```
Runs mocked unit and workflow tests in `jsdom` with zero external database calls.
- **Latest Result:** **26 / 26 passed** (6 test files, 0 failed)
- Covers: shared UI components (`Button`, `Badge`, `LoadingSkeleton`, `EmptyState`, `ConfirmModal`), login/registration validation & role-based redirects, event discovery search/filter/empty/error states, event details quantity clamping & booking restrictions, `My Bookings` cancellation confirmation & error handling, and `ProtectedRoute` role access.

### Lint & Build
```bash
cd frontend
npm run lint    # oxlint: 0 errors, 11 pre-existing set-state-in-effect warnings
npm run build   # vite build: succeeded with route-level code splitting
```

For full suite breakdowns and Red-Green-Refactor evidence, see [TEST_REPORT.md](TEST_REPORT.md).

---

## 12. Application Screenshots

### Landing Page
Cinematic concert hero showcasing the Deep Cocoa, Warm Canyon Brown, and Bright Turquoise theme with primary event discovery actions.

![VenueFlow Landing Page](screenshots/01-landing-page.png)

### Authentication
Split login interface combining the branded sign-in card with live concert photography.

![VenueFlow Authentication](screenshots/02-authentication.png)

### Event Discovery
Event listing view featuring search, category pills, date filtering, event photography, seat availability, and pricing.

![Event Discovery](screenshots/03-event-discovery.png)

### Event Details
Detailed event page displaying cover imagery, category, code, price, full description, schedule, venue, and organizer metadata.

![Event Details](screenshots/04-event-details.png)

### Customer Dashboard
Attendee overview displaying live KPIs (total bookings, tickets purchased, upcoming/completed/cancelled counts, and total spending) plus upcoming booked events.

![Customer Dashboard](screenshots/05-customer-dashboard.png)

### Analytics Charts
Live booking trends, revenue over time, user growth, and booking status distribution charts powered by Recharts and MongoDB aggregations.

![Organizer Dashboard](screenshots/06-organizer-dashboard.png)

### Admin Dashboard
Platform-wide Admin Console overview with live user, event, booking, revenue, and occupancy KPIs, plus date-range filters and management tabs.

![Admin Dashboard](screenshots/07-admin-dashboard.png)

### My Bookings (Booking History)
Customer booking history showing booking references, event details, quantities, amounts, statuses, filters, and view/cancel actions.

![My Bookings](screenshots/08-my-bookings.png)

---

## 13. My AI Usage

This project was developed with assistance from two AI tools: **ChatGPT** and **Antigravity**. For the full breakdown of tool responsibilities, developer involvement, and reflection, see [AI_ASSISTANCE.md](AI_ASSISTANCE.md).

> AI documentation under `prompts/` includes the redacted Antigravity session transcript (`prompts/Antigravity/session-5d0cb7fd.jsonl`) and a structured ChatGPT interaction record (`prompts/ChatGPT/ChatGPT_Interaction_Record.md`, prepared from available notes — not a raw ChatGPT export).

### ChatGPT
- Used for architecture planning, milestone breakdown, requirement reviews, drafting prompts/checklists, and reasoning through edge cases (such as transaction safety, RBAC isolation, and assessment readiness).

### Antigravity
- Used directly in the workspace for inspecting existing code, implementing backend controllers/routes/models/scripts, building and iteratively redesigning frontend pages and components, generating the custom concert hero visual (`frontend/src/assets/luxury-concert-hero.jpg`), writing backend and frontend automated tests, running test/lint/build verification, and preparing Git commits (with `Co-authored-by: Antigravity <AI@users.noreply.github.com>` attribution on approved commits).

### Reflection on AI Assistance & Human Verification
- AI accelerated boilerplate generation, full-stack integration, UI refactoring, and test authoring, allowing rapid iteration across milestones.
- Human review and direction remained essential throughout: verifying MongoDB Atlas isolation between `venueflow` and `venueflow_test`, catching accidental query-string corruption in `.env`, auditing visual design direction across iterations, ensuring no credentials or `.env` files were committed, approving every commit and push explicitly, and confirming real backend transaction and concurrency tests passed rather than relying on mocked persistence.
- Limitations acknowledged honestly: frontend tests use mocked API responses (no Playwright/Cypress E2E suite yet), and `oxlint` still reports 11 non-blocking `react(set-state-in-effect)` warnings.

---

## 14. Future Improvements

- **End-to-End (E2E) Testing:** Add Playwright or Cypress coverage for full browser workflows across all three roles.
- **Test Coverage Reporting:** Configure `@vitest/coverage-v8` and backend coverage thresholds in CI.
- **CI/CD Pipeline:** Add GitHub Actions to run `npm test`, `npm run lint`, and `npm run build` on every pull request.
- **Payment & Ticket Validation:** Integrate a real payment gateway (e.g., Stripe) and cryptographically signed QR check-in tokens with a dedicated scanner endpoint.
- **Notifications & Email:** Send booking confirmation, reminder, and cancellation emails plus an email verification workflow.
- **Lint Cleanup:** Refactor `useEffect` data loaders in pages/tabs to resolve the remaining 11 `react(set-state-in-effect)` warnings.
