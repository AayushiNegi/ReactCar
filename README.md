# 🚗 CarHub — Car Marketplace

A modern, intermediate-level **Next.js 16 + React 19** demo app: browse a car
catalogue, filter / search / sort / paginate against a REST API, view details,
and save favorites. Built to show the patterns a 4–5 year React developer is
expected to know.

## Tech stack

| Concern              | Library                                  |
| -------------------- | ---------------------------------------- |
| Framework            | Next.js 16 (App Router) + React 19       |
| Language             | TypeScript                               |
| Server state / cache | TanStack Query v5 (+ Devtools)           |
| HTTP                 | Axios (instance + interceptors)          |
| Client state         | Zustand (persisted to localStorage)      |
| Forms + validation   | React Hook Form + Zod                    |
| Styling              | Tailwind CSS v4                          |
| Icons                | lucide-react                             |

## What it demonstrates

- **Full request cycle** — the app both *serves* a mock REST API (Next.js Route
  Handlers under `src/app/api`) and *consumes* it from the client.
- **Server vs client state** — TanStack Query owns server data (caching,
  retries, `keepPreviousData` for flicker-free pagination, `useQueries` for the
  favorites page); Zustand owns UI state (favorites), persisted across reloads.
- **Type-safe data layer** — shared types, centralised query keys, a single
  axios instance with error normalisation.
- **Forms done right** — Zod schema with coercion + cross-field validation
  (`min ≤ max price`), wired through React Hook Form with `forwardRef`.
- **Real-world UX** — loading skeletons, error + retry, empty states,
  hydration-safe persisted state, responsive grid, sticky nav with live badge.

## Project structure

```
src/
├─ app/
│  ├─ api/cars/route.ts        # GET list: search/filter/sort/paginate
│  ├─ api/cars/[id]/route.ts   # GET single car (404 aware)
│  ├─ api/makes/route.ts       # GET distinct makes
│  ├─ cars/[id]/page.tsx       # detail page (useCar)
│  ├─ favorites/page.tsx       # favorites (useQueries + Zustand)
│  ├─ layout.tsx               # providers + navbar + footer
│  └─ page.tsx                 # home (hero + CarBrowser)
├─ components/                 # navbar, car-card, filters, pagination, …
├─ hooks/use-hydrated.ts       # SSR-safe gate for persisted state
├─ lib/                        # api-client, queries, filter-cars, mock-data
├─ store/favorites.ts          # Zustand persisted store
└─ types/car.ts                # shared domain types
```

## Getting started

> Requires **Node 18.18+** (Node 22 recommended).

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
```

> Card images come from `picsum.photos` (seeded per car) so they load reliably
> without an API key — swap for a real CDN in production.
