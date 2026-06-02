# 🚗 CarHub — Full Project Documentation

> A modern car-marketplace web application built with **Next.js 16 + React 19 + TypeScript**.
> This document explains the project in depth: what it does, why each technology
> was chosen, how the code is organised, how data flows, and how to extend it.
> It is written for an **intermediate developer (4–5 years experience)** as both a
> reference and a study guide.

---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Goals & what it demonstrates](#2-goals--what-it-demonstrates)
3. [Technology stack & why](#3-technology-stack--why-each-choice)
4. [High-level architecture](#4-high-level-architecture)
5. [Folder & file structure](#5-folder--file-structure)
6. [Data model & types](#6-data-model--types)
7. [The backend: Route Handlers (mock REST API)](#7-the-backend-route-handlers-mock-rest-api)
8. [The data layer: Axios + TanStack Query](#8-the-data-layer-axios--tanstack-query)
9. [Client state: Zustand (favorites)](#9-client-state-zustand-favorites)
10. [Forms & validation: React Hook Form + Zod](#10-forms--validation-react-hook-form--zod)
11. [UI components](#11-ui-components)
12. [Pages & routing](#12-pages--routing)
13. [Styling system](#13-styling-system)
14. [End-to-end data flow (a worked example)](#14-end-to-end-data-flow-a-worked-example)
15. [Key engineering decisions explained](#15-key-engineering-decisions-explained)
16. [Running the project](#16-running-the-project)
17. [Possible extensions](#17-possible-extensions--roadmap)
18. [Interview talking points](#18-interview-talking-points)

---

## 1. Project overview

**CarHub** is a single-page-style car listing / marketplace application. A user can:

- Browse a catalogue of cars in a responsive card grid.
- **Search** by make/model, **filter** by make, fuel type, body type and price range, and **sort** the results.
- **Paginate** through results without page flicker.
- Open a **detail page** for any car with full specifications.
- **Favorite** cars (heart icon); favorites persist across page reloads and have a live count badge in the navbar.
- View all saved cars on a dedicated **Favorites** page.

Crucially, the project is **full-stack within a single codebase**: it not only *consumes* a REST API, it also *serves* one. The API is implemented with **Next.js Route Handlers** backed by an in-memory dataset, so the same app demonstrates both sides of the request/response cycle without needing a separate backend.

---

## 2. Goals & what it demonstrates

This is a portfolio / reference project intended to show the patterns an intermediate React developer is expected to be fluent in:

| Capability | Where it shows up |
| --- | --- |
| Modern framework (App Router, Server vs Client Components) | `src/app/**` |
| Building REST endpoints with filtering/sorting/pagination | `src/app/api/**` |
| **Server-state** management (caching, retries, dedupe) | TanStack Query in `src/lib/queries.ts` |
| **Client-state** management with persistence | Zustand in `src/store/favorites.ts` |
| Typed, centralised HTTP layer | Axios instance in `src/lib/api-client.ts` |
| Form handling + schema validation | React Hook Form + Zod in `src/components/filters.tsx` |
| Loading / error / empty UX states | `car-browser.tsx`, `skeletons.tsx` |
| SSR-safe hydration of persisted state | `src/hooks/use-hydrated.ts` |
| Type safety end-to-end | `src/types/car.ts` consumed everywhere |
| Accessibility basics | `aria-*` attributes, semantic elements |
| Offline-resilience | self-generated SVG car images |

---

## 3. Technology stack & why each choice

| Concern | Library / Tool | Version | Why it was chosen |
| --- | --- | --- | --- |
| Framework | **Next.js (App Router)** | 16.2.7 | Industry standard for production React. Gives routing, server components, API routes and build optimisation out of the box. |
| UI library | **React** | 19.2.4 | Latest React; uses new hooks like `use()` and `useSyncExternalStore`. |
| Language | **TypeScript** | 5.x | Static types catch bugs early and document intent — expected at this experience level. |
| Server state | **TanStack Query** | 5.x | The de-facto standard for fetching/caching server data. Handles caching, background refetch, retries, pagination, dedupe. |
| Devtools | **@tanstack/react-query-devtools** | 5.x | Visualises the query cache during development. |
| HTTP client | **Axios** | 1.x | Clean instance config + interceptors for centralised error handling. |
| Client state | **Zustand** | 5.x | Minimal global-state library; `persist` middleware syncs to localStorage. |
| Forms | **React Hook Form** | 7.x | Performant, uncontrolled-input form library with minimal re-renders. |
| Validation | **Zod** | 4.x | TypeScript-first schema validation; pairs with RHF via a resolver. |
| RHF↔Zod glue | **@hookform/resolvers** | 5.x | Connects a Zod schema to React Hook Form. |
| Styling | **Tailwind CSS** | 4.x | Utility-first CSS; fast to build consistent, responsive UI. |
| Icons | **lucide-react** | 1.x | Tree-shakeable SVG icon set. |
| Linting | **ESLint** + `eslint-config-next` | 9.x | Enforces React/Next best practices (incl. the React 19 rules). |

**Two distinct kinds of state.** A core idea in this project is the separation of:
- **Server state** — data that lives on the server and is *fetched* (the car catalogue). Owned by TanStack Query.
- **Client state** — UI-only data that lives in the browser (which cars are favorited, current filter values). Owned by Zustand / React local state.

Conflating these two is a common mistake; keeping them separate is a deliberate, senior-level decision.

---

## 4. High-level architecture

```
┌──────────────────────────────────────────────────────────────┐
│                          Browser (Client)                       │
│                                                                  │
│  React 19 Components (Client Components, "use client")          │
│   ├─ CarBrowser ─ holds filter/page state (useState)            │
│   ├─ Filters ─ React Hook Form + Zod                            │
│   ├─ CarCard / FavoriteButton ─ read Zustand store              │
│   └─ pages: /, /cars/[id], /favorites                           │
│                                                                  │
│  TanStack Query cache  ◄──── useCars / useCar / useMakes        │
│        │  (server state: cars, makes)                           │
│        ▼                                                        │
│   Axios instance (baseURL "/api", error interceptor)            │
│        │                                                        │
│  Zustand store (client state: favorite ids → localStorage)      │
└────────┼─────────────────────────────────────────────────────┘
         │  HTTP (fetch/XHR)
         ▼
┌──────────────────────────────────────────────────────────────┐
│                    Next.js Server (Route Handlers)              │
│   GET /api/cars            → queryCars() filter/sort/paginate   │
│   GET /api/cars/[id]       → single car or 404                  │
│   GET /api/makes           → distinct manufacturer list         │
│   GET /api/car-image/[id]  → generated SVG "photo"              │
│                                                                  │
│   In-memory dataset: src/lib/mock-data.ts (CARS[])              │
└──────────────────────────────────────────────────────────────┘
```

**Request lifecycle in one sentence:** a Client Component calls a query hook → the hook asks the Axios instance → Axios hits a Route Handler → the handler runs pure filter logic over the in-memory dataset → JSON returns → TanStack Query caches it → the component re-renders.

---

## 5. Folder & file structure

```
react car/
├─ DOCUMENTATION.md          # this file
├─ README.md                 # quick-start summary
├─ next.config.ts            # image config (allow SVG, unoptimized)
├─ package.json              # scripts & dependencies
├─ tsconfig.json             # TypeScript config (@/* path alias → src/*)
├─ eslint.config.mjs         # ESLint flat config
├─ postcss.config.mjs        # Tailwind v4 PostCSS plugin
├─ public/                   # static assets
└─ src/
   ├─ app/                          # App Router: routes live here
   │  ├─ layout.tsx                 # root layout: <Providers> + Navbar + footer
   │  ├─ page.tsx                   # home page (hero + CarBrowser)
   │  ├─ globals.css                # Tailwind import + theme + skeleton CSS
   │  ├─ favicon.ico
   │  ├─ cars/[id]/page.tsx         # car detail page (dynamic route)
   │  ├─ favorites/page.tsx         # favorites page
   │  └─ api/                       # the backend (Route Handlers)
   │     ├─ cars/route.ts           # GET /api/cars   (list)
   │     ├─ cars/[id]/route.ts      # GET /api/cars/:id (detail)
   │     ├─ makes/route.ts          # GET /api/makes  (filter options)
   │     └─ car-image/[id]/route.ts # GET /api/car-image/:id (SVG image)
   │
   ├─ components/                   # reusable UI (mostly Client Components)
   │  ├─ providers.tsx              # QueryClientProvider + Devtools
   │  ├─ navbar.tsx                 # sticky nav + favorites badge
   │  ├─ car-browser.tsx            # orchestrates listing experience
   │  ├─ filters.tsx                # RHF + Zod filter form
   │  ├─ car-card.tsx               # single car card
   │  ├─ favorite-button.tsx        # heart toggle (Zustand)
   │  ├─ pagination.tsx             # numbered pager
   │  └─ skeletons.tsx              # loading placeholders
   │
   ├─ hooks/
   │  └─ use-hydrated.ts            # SSR-safe "are we on the client yet?"
   │
   ├─ lib/                          # framework-agnostic logic
   │  ├─ api-client.ts              # configured Axios instance
   │  ├─ queries.ts                 # query keys + useCars/useCar/useMakes
   │  ├─ filter-cars.ts             # pure filter/sort/paginate function
   │  ├─ mock-data.ts               # the car dataset (CARS[]) + MAKES
   │  └─ format.ts                  # price / mileage formatters (Intl)
   │
   ├─ store/
   │  └─ favorites.ts               # Zustand persisted store
   │
   └─ types/
      └─ car.ts                     # shared domain types
```

**Why this layout?**
- `app/` is *only* routing + page composition.
- `components/` is presentational + interactive UI.
- `lib/` is logic with no React/Next coupling (easy to unit-test).
- `store/`, `hooks/`, `types/` isolate cross-cutting concerns.
This separation keeps each file small, single-purpose, and easy to reason about.

---

## 6. Data model & types

All shared types live in **`src/types/car.ts`** so the API, the data layer and the UI agree on one shape.

```ts
export type FuelType = "Petrol" | "Diesel" | "Electric" | "Hybrid";
export type Transmission = "Automatic" | "Manual";
export type BodyType = "SUV" | "Sedan" | "Hatchback" | "Coupe" | "Truck";

export interface Car {
  id: string;            // e.g. "bmw-x5"
  make: string;          // "BMW"
  model: string;         // "X5"
  year: number;
  price: number;         // USD
  mileage: number;       // miles
  fuelType: FuelType;
  transmission: Transmission;
  bodyType: BodyType;
  color: string;
  seats: number;
  horsepower: number;
  image: string;         // "/api/car-image/bmw-x5"
  description: string;
  featured: boolean;
}

export interface CarListResponse {   // shape returned by the list endpoint
  data: Car[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CarQuery {          // params accepted by the list endpoint
  search?: string;
  make?: string;
  fuelType?: FuelType | "";
  bodyType?: BodyType | "";
  minPrice?: number;
  maxPrice?: number;
  sort?: "price-asc" | "price-desc" | "year-desc" | "mileage-asc";
  page?: number;
  pageSize?: number;
}
```

Using **string-literal union types** (`FuelType`, `BodyType`, …) rather than plain `string` means the compiler rejects typos like `"Electic"` and the editor offers autocomplete.

### The dataset — `src/lib/mock-data.ts`

Rather than hand-writing 24 full objects, the file defines a compact list of **seeds** (make, model, body, fuel, base price, hp, seats) and *derives* the rest with a small **deterministic hash** of the id:

- `year`, `mileage`, `price jitter`, `color`, and `featured` are all computed from `hash(id)`.
- "Deterministic" means the same id always yields the same values — important so the data is stable across reloads and server restarts (no flicker, predictable tests).

It also exports `MAKES` = the sorted, de-duplicated list of manufacturers, used to populate the filter dropdown.

---

## 7. The backend: Route Handlers (mock REST API)

Next.js App Router lets any `route.ts` file export HTTP-method functions (`GET`, `POST`, …). These run **only on the server**.

### `GET /api/cars` — `src/app/api/cars/route.ts`

Reads query-string params, coerces numeric ones safely, builds a `CarQuery`, and delegates to the pure `queryCars()` function. It adds a small artificial delay (`setTimeout`) so loading skeletons are actually visible during development.

```
/api/cars?search=tesla&fuelType=Electric&minPrice=40000&sort=price-asc&page=1&pageSize=9
```

### The filtering engine — `src/lib/filter-cars.ts`

A single **pure function** `queryCars(q: CarQuery): CarListResponse` that:

1. **Filters** — text search across `make + model`, plus exact matches on make/fuel/body, plus price range.
2. **Sorts** — by price (asc/desc), year (newest), or mileage (lowest). Default sort puts `featured` cars first, then newest.
3. **Paginates** — clamps the page into range, slices the array, and returns `{ data, page, pageSize, total, totalPages }`.

Keeping this logic pure (no request object, no I/O) means it can be unit-tested in isolation and reused by any caller.

### `GET /api/cars/[id]` — single car

Awaits the dynamic `params` (in Next 16 `params` is a Promise), looks the car up by id, and returns it — or a **404 with a JSON message** if not found. This 404 path is what the detail page's error UI consumes.

### `GET /api/makes` — filter options

Returns the `MAKES` array. Separated into its own endpoint so the filter UI doesn't need to download the whole catalogue just to list manufacturers.

### `GET /api/car-image/[id]` — generated images

Returns an **SVG image** (`Content-Type: image/svg+xml`) drawn on the fly: a gradient background (color derived deterministically from the id), a stylised car silhouette, and the car's name/year as text. This makes the app **fully offline-capable** — no dependency on an external image host. The handler also sets long-lived `Cache-Control` headers since the image never changes.

---

## 8. The data layer: Axios + TanStack Query

### Axios instance — `src/lib/api-client.ts`

```ts
export const apiClient = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ?? error?.message ?? "Something went wrong…";
    return Promise.reject(new Error(message));   // normalise to a clean Error
  },
);
```

- **One configured instance** is reused everywhere — base URL, timeout and headers in a single place.
- The **response interceptor** turns any failure (network error, 404 JSON body, timeout) into a plain `Error` with a human-readable `.message`, so components never have to dig into Axios's error shape.

### Query hooks — `src/lib/queries.ts`

**Centralised query keys** prevent cache-key typos:

```ts
export const carKeys = {
  all: ["cars"] as const,
  list: (q) => [...carKeys.all, "list", q] as const,
  detail: (id) => [...carKeys.all, "detail", id] as const,
  makes: () => ["makes"] as const,
};
```

Three hooks wrap `useQuery`:

| Hook | Endpoint | Notable option | Why |
| --- | --- | --- | --- |
| `useCars(query)` | `/cars` | `placeholderData: keepPreviousData` | Keeps the previous page on screen while the next page loads → **no flicker**. |
| `useCar(id)` | `/cars/:id` | `enabled: Boolean(id)` | Don't fire until an id exists. |
| `useMakes()` | `/makes` | `staleTime: Infinity` | The makes list never changes → fetch once, cache forever. |

Because the query key for `useCars` includes the full `query` object, **changing any filter automatically triggers a refetch** and a separate cache entry — TanStack Query handles all the bookkeeping.

### Provider — `src/components/providers.tsx`

Creates the `QueryClient` **inside `useState`** so it's stable across re-renders but unique per request on the server (prevents cross-request cache leakage in SSR). It sets sensible defaults (`staleTime: 60s`, `retry: 1`, no refetch-on-focus) and mounts the Devtools. It is a Client Component (`"use client"`) and wraps the whole app from `layout.tsx`.

---

## 9. Client state: Zustand (favorites)

**`src/store/favorites.ts`** holds the ids of favorited cars:

```ts
export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => set((s) => ({
        ids: s.ids.includes(id) ? s.ids.filter(x => x !== id) : [...s.ids, id],
      })),
      isFavorite: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: "carhub-favorites" },   // localStorage key
  ),
);
```

- The **`persist` middleware** automatically serialises `ids` to `localStorage` under the key `carhub-favorites`, so favorites survive reloads and new tabs.
- Components subscribe with **selectors** (`useFavorites(s => s.ids.length)`) so they only re-render when *their* slice changes.

### The hydration problem & the fix — `src/hooks/use-hydrated.ts`

Persisted state lives in `localStorage`, which **does not exist during server-side rendering**. If the server renders "0 favorites" but the client immediately renders "3 favorites", React throws a **hydration mismatch** warning.

The fix is `useHydrated()`, implemented with **`useSyncExternalStore`**:

```ts
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},  // subscribe (no-op)
    () => true,      // client snapshot
    () => false,     // server snapshot
  );
}
```

It returns `false` on the server and during the first client render, then `true`. Components gate localStorage-derived UI (the favorites badge, the filled heart) behind it, so the first client render matches the server's and only *then* reveals the real value. (Using `useSyncExternalStore` instead of the older `useEffect(() => setState(true))` also satisfies React 19's "no setState in effect" lint rule.)

---

## 10. Forms & validation: React Hook Form + Zod

**`src/components/filters.tsx`** is the most logic-heavy component.

### The Zod schema

```ts
const filterSchema = z.object({
  search: z.string().trim().max(50, "Keep it under 50 characters"),
  make: z.string(),
  fuelType: z.string(),
  bodyType: z.string(),
  minPrice: z.coerce.number().min(0).optional().or(z.literal("").transform(() => undefined)),
  maxPrice: z.coerce.number().min(0).optional().or(z.literal("").transform(() => undefined)),
  sort: z.string(),
}).refine(
  (v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice,
  { message: "Min price can't exceed max", path: ["minPrice"] },
);
```

Highlights:
- **`z.coerce.number()`** converts the text inputs (HTML inputs are always strings) into numbers.
- The **`.or(z.literal("").transform(...))`** lets an empty price field mean "no limit" (`undefined`) instead of failing validation.
- **`.refine(...)`** is a **cross-field rule**: min price may not exceed max price — exactly the kind of validation Zod handles elegantly and plain HTML cannot.

### Wiring to React Hook Form

```ts
const { register, handleSubmit, reset, formState: { errors } } =
  useForm({ resolver: zodResolver(filterSchema), defaultValues: EMPTY });
```

- `register("field")` connects each input to RHF using **uncontrolled inputs** (good performance — typing doesn't re-render the whole form).
- `zodResolver` runs the schema on submit and populates `errors`, which the UI shows inline.
- On submit, the validated values are mapped into a `Partial<CarQuery>` and handed to the parent via the `onApply` callback (resetting to page 1).

### A subtle but important detail — `forwardRef`

The reusable `<Select>` wrapper must pass RHF's `ref` down to the native `<select>`. A plain function component would **drop the ref**, silently breaking registration. The component therefore uses **`React.forwardRef`** so RHF can control it. This is the kind of bug that separates intermediate from junior code.

---

## 11. UI components

| Component | Type | Responsibility |
| --- | --- | --- |
| `Providers` | Client | Mounts `QueryClientProvider` + Devtools. |
| `Navbar` | Client | Sticky header, logo, link to favorites with a **live count badge** (gated by `useHydrated`). |
| `CarBrowser` | Client | The conductor: holds `query` state, calls `useCars`, renders Filters + result count + skeleton/error/empty/grid + Pagination. |
| `Filters` | Client | RHF + Zod form (search, make, fuel, body, price range, sort). |
| `CarCard` | Server-capable | Presentational card: image, badge, price, key specs, favorite button. A plain link to the detail page. |
| `FavoriteButton` | Client | Heart toggle reading/writing the Zustand store; `stopPropagation` so clicking it doesn't navigate. |
| `Pagination` | Client | Numbered pager with prev/next, disabled at the ends, `aria-current` on the active page. |
| `CarGridSkeleton` / `CarCardSkeleton` | Server-capable | Shimmer placeholders shown while data loads. |

**Server vs Client Components:** by default everything in the App Router is a **Server Component** (rendered to HTML on the server, zero JS shipped). Components that need interactivity, hooks, or browser APIs opt in with the **`"use client"`** directive at the top of the file. `CarCard` and the skeletons stay server-renderable; anything touching `useState`, Zustand, RHF or events is a Client Component.

---

## 12. Pages & routing

The App Router maps folders to URLs:

| File | URL | Notes |
| --- | --- | --- |
| `app/page.tsx` | `/` | Server Component. Renders a hero banner + the client `CarBrowser`. |
| `app/cars/[id]/page.tsx` | `/cars/:id` | Client Component. Reads the dynamic id with React 19's **`use(params)`**, fetches via `useCar`, shows full specs + favorite + "Contact dealer". Has its own loading skeleton and error UI. |
| `app/favorites/page.tsx` | `/favorites` | Client Component. Reads favorite ids from Zustand, then uses **`useQueries`** to fetch each car in parallel (sharing the same cache as the detail page). Shows an empty state when there are none. |
| `app/layout.tsx` | (wraps all) | Root layout: fonts, `<Providers>`, `<Navbar>`, `<main>`, `<footer>`. |

`useQueries` on the favorites page is worth noting: it issues N parallel queries (one per favorited id) and, because the keys match `carKeys.detail(id)`, **reuses cache entries** already populated by visiting a detail page — no duplicate network requests.

---

## 13. Styling system

- **Tailwind CSS v4** is imported in `globals.css` via `@import "tailwindcss";`.
- A small **theme** is defined with CSS variables (`--background`, `--foreground`) plus an `@media (prefers-color-scheme: dark)` block, so the app respects the OS dark/light setting automatically.
- The **skeleton shimmer** animation is hand-written CSS (`@keyframes shimmer` + a `.skeleton` class with a moving gradient overlay).
- Components use utility classes directly (`rounded-2xl`, `grid`, `gap-6`, `hover:-translate-y-1`, responsive prefixes like `sm:` / `lg:`). The grid is `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` — one column on phones, three on desktop.

---

## 14. End-to-end data flow (a worked example)

**Scenario:** the user types "tesla", picks fuel = Electric, sets min price 40000, and clicks *Apply filters*.

1. **Form submit** — `Filters` runs `handleSubmit`; Zod validates and coerces the values. The result `{ search: "tesla", fuelType: "Electric", minPrice: 40000, page: 1 }` is passed to `onApply`.
2. **State update** — `CarBrowser` merges it into its `query` state via `setQuery`.
3. **Query key changes** — `useCars(query)` now has a new key `["cars","list",{…}]`. TanStack Query sees a cache miss and calls the `queryFn`.
4. **HTTP request** — the `queryFn` calls `apiClient.get("/cars", { params })`; Axios serialises params and requests `GET /api/cars?search=tesla&fuelType=Electric&minPrice=40000&page=1`.
5. **Server** — the Route Handler parses params → calls `queryCars()` → filters/sorts/paginates the in-memory `CARS` → returns `CarListResponse` JSON (after a small delay).
6. **Cache + render** — TanStack Query stores the result; `useCars` returns `data`. Because of `keepPreviousData`, the previous grid stayed visible (with an "Updating…" hint) until the new data arrived.
7. **UI** — `CarBrowser` renders the new `CarCard`s and `Pagination`. Each `CarCard` reads the Zustand store to show whether it's already favorited.

If step 4 fails, the Axios interceptor turns it into a clean `Error`; `useCars` exposes `isError`/`error`; `CarBrowser` renders the red error panel with a **Retry** button wired to `refetch()`.

---

## 15. Key engineering decisions explained

1. **Server state vs client state are separated.** TanStack Query owns fetched data; Zustand owns UI selections. This avoids the classic anti-pattern of dumping server data into Redux/global state and manually managing loading flags.
2. **Pure functions for business logic.** `queryCars()` and `format.ts` have no framework dependencies, so they're trivially testable.
3. **Centralised query keys & Axios instance.** One source of truth for cache keys and HTTP config — fewer bugs, easier refactors.
4. **`keepPreviousData` for pagination.** A small option that massively improves perceived performance (no blank flash between pages).
5. **Hydration-safe persisted state.** `useHydrated` + `useSyncExternalStore` is the correct, lint-clean way to read `localStorage` in an SSR app.
6. **`forwardRef` for form controls.** Required for RHF to manage a custom input wrapper.
7. **Self-generated SVG images.** Removes a third-party runtime dependency and makes the demo work offline; images are deterministic and cacheable.
8. **Artificial latency in dev.** Makes loading/skeleton states observable so they can be designed and verified.
9. **TypeScript everywhere with literal unions.** The shape of a `Car` is enforced from the API boundary to the rendered card.

---

## 16. Running the project

> **Requires Node 18.18+ (Node 22 recommended).** On this machine the default
> `node` is v10, so switch with nvm first.

```bash
# load Node 22
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use 22

# from the project folder
npm install        # first time only — installs dependencies
npm run dev        # start dev server → http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server (hot reload) on port 3000. |
| `npm run build` | Production build + TypeScript type-check. |
| `npm run start` | Serve the production build (run `build` first). |
| `npm run lint` | Run ESLint. |

Open **http://localhost:3000** (in VS Code, `Ctrl`+click the link in the terminal). Keep the terminal open while using the app; `Ctrl + C` stops the server.

**Note on config changes:** edits to `next.config.ts` require a server restart — they do not hot-reload.

---

## 17. Possible extensions / roadmap

These are natural next steps that would deepen the project:

- **Testing** — unit tests for `queryCars()` and Zod schema (Vitest); component tests (React Testing Library); E2E (Playwright).
- **URL-synced filters** — store filter state in the URL query string so searches are shareable and survive refresh (`useSearchParams` + `router.replace`).
- **Infinite scroll** — swap numbered pagination for `useInfiniteQuery`.
- **Mutations** — add "Contact dealer" as a real `POST` with `useMutation` + optimistic UI.
- **Compare cars** — select 2–3 cars and compare specs side by side.
- **Dark-mode toggle** — a manual switch on top of the current OS-based theme.
- **Real backend** — point the Axios `baseURL` at a real API (env-driven) and delete the mock Route Handlers.
- **Auth** — protect favorites behind login and persist server-side.
- **Real images** — replace generated SVGs with a car-image API or static assets in `public/`.

---

## 18. Interview talking points

If asked to walk through this project, these are the strongest things to highlight:

- *"I separated **server state** (TanStack Query) from **client state** (Zustand) deliberately — each tool does what it's best at."*
- *"The listing uses `keepPreviousData` so pagination doesn't flicker, and the query key is the filter object so caching and refetching are automatic."*
- *"Forms use React Hook Form with a **Zod** schema, including a **cross-field** rule that min price can't exceed max — and I used `forwardRef` so my custom `<Select>` works with RHF."*
- *"Persisted favorites caused an SSR **hydration mismatch**, which I solved with `useSyncExternalStore` rather than a setState-in-effect, which also satisfies React 19's lint rules."*
- *"The app both serves and consumes a REST API; the filtering logic is a **pure function** so it's easy to test."*
- *"I made the car images self-generated SVGs so the app has **no external runtime dependencies** and works offline."*

---

*Document version 1.0 — generated for the CarHub project.*
