# SRMS — Smart Real Estate Management System

A production-ready, full-stack Smart Real Estate Management System built for a
university IDP-2 submission with **Next.js 16 (App Router)**, **TypeScript**,
**Tailwind CSS v4**, and a **mock REST-style API** backed by JSON seed data
and `localStorage` persistence — no external database or backend required.

---

## ✨ Highlights

- **Clean architecture** — `app/`, `components/`, `features/`, `services/`,
  `hooks/`, `lib/`, `store/`, `types/`, `utils/`, `data/`
- **OOP domain model** — `User → Customer | Agent | Admin`,
  `PropertyModel → Residential | Commercial`, `Booking`, `Payment`,
  `MaintenanceTool` classes with inheritance, polymorphism and encapsulation
  (see `src/lib/oop/`)
- **Mock REST API** — `DatabaseService` simulates network latency and
  persists CRUD operations to `localStorage`, seeded from JSON "database"
  files in `src/data/`
- **Role-based routing** — customer / agent / admin dashboards, guarded by
  `ProtectedRoute`
- **14 fully-built pages** — Home, Login, Signup, 3 Dashboards, Property
  Listing & Details, Booking flow, Profile, Booking History, Property
  Management (agent CRUD), User Management (admin), Reports (analytics)
- **Modern UI** — Deep Blue + White theme, glassmorphism, rounded cards,
  shadows, smooth animations, dark mode, fully responsive
- **Real features** — advanced search & filters, property carousel, booking
  calendar, simulated payment gateway, charts (Recharts), notifications,
  form validation, loading skeletons, error boundaries

---

## 🚀 Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

| Role     | Email                       | Password    |
| -------- | --------------------------- | ----------- |
| Customer | imran.customer@srems.com    | Cust@123    |
| Agent    | tariq.agent@srems.com       | Agent@123   |
| Admin    | admin@srems.com             | Admin@123   |

(The login page has one-tap buttons to auto-fill these.)

---

## 🏗️ Architecture

```
src/
  app/            Next.js App Router pages (routes only, thin wrappers)
  components/     Reusable, generic UI (ui/, layout/, common/)
  features/       Feature-specific composed components (property/, booking/, dashboard/)
  services/       Mock "REST API" clients (AuthService, PropertyService, BookingService, ...)
  hooks/          Reusable React hooks (useAuth, useProperties, useBookings, ...)
  lib/
    oop/          OOP class hierarchy (User/Customer/Agent/Admin, Property, Booking, Payment, MaintenanceTool)
    utils/        Low-level helpers (cn, id generation)
  store/          Zustand global state (auth, UI/theme, notifications)
  types/          Shared TypeScript interfaces & enums
  utils/          Formatters, validators, constants
  data/           JSON seed "database" (users, properties, bookings, payments, tools)
```

**Data flow:** `Page → hook/service → DatabaseService (mock REST API) → JSON seed + localStorage`

### OOP model

```
User (abstract)                  PropertyModel (abstract)
 ├─ Customer                      ├─ ResidentialPropertyModel
 ├─ Agent                         └─ CommercialPropertyModel
 └─ Admin

BookingModel        PaymentModel        MaintenanceToolModel
```

Every class implements the exact members requested in the brief
(`login()`, `logout()`, `searchProperty()`, `createBooking()`,
`viewHistory()`, `addProperty()`, `updateProperty()`, `approveBooking()`,
`manageUsers()`, `verifyAgent()`, `generateSystemReport()`,
`calculateTax()`, `confirmBooking()`, `cancelBooking()`, `verifyStatus()`,
`calculateCost(hours)`), and the service layer bridges these classes to the
mock API and UI.

---

## 🔌 Mock REST API

`src/services/DatabaseService.ts` is a singleton that behaves like a REST
backend: every method returns a `Promise`, includes a simulated network
delay, and persists writes to `localStorage` so data survives reloads. To
reset all data back to the original seed, clear your browser's
`localStorage` for this site (or call `DatabaseService.resetToSeed()` from
the console).

---

## 🚢 Deploying to Vercel

This is a standard Next.js app — no environment variables or external
services are required.

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Framework preset: **Next.js** (auto-detected). Build command: `next build`.
4. Deploy — that's it.

---

## 🧪 Quality checks

```bash
npm run lint        # ESLint (0 errors)
npx tsc --noEmit    # TypeScript strict type-check (0 errors)
npm run build       # Production build — all 14 routes compile
```

---

## 🎨 Design system

- **Theme:** Deep Blue (`--color-navy-*`, `--color-brand-*`) + White
- **Surfaces:** rounded-2xl cards, glassmorphism (`.glass`, `.glass-strong`),
  soft shadows
- **Motion:** fade-up/scale-in/float keyframes, respects
  `prefers-reduced-motion`
- **Dark mode:** class-based (`.dark`), toggle in the navbar, persisted to
  `localStorage`

---

Built as an IDP-2 university project to demonstrate clean architecture,
object-oriented design, and a realistic real-estate booking workflow.
