# KAAM-SETU — Implementation Plan

**Tagline:** Har Hunar Ki Pehchaan. Har Worker Ko Kaam.  
**Stack:** Next.js (App Router, TypeScript), Tailwind CSS, Supabase (PostgreSQL, Auth, Storage, RLS), Zod, React Hook Form, `qrcode`, `html-to-image`, `browser-image-compression`, `recharts`, `lucide-react`, Gemini API (`@google/genai` or REST), Web Speech API.

---

## 1. System Architecture

- **Frontend & Server:** Next.js 15/16 App Router (`src/app/`) with TypeScript, Server Components for data-fetching where public or SSR-authenticated, Client Components for interactive forms, voice recognition, image compression, QR rendering, and dashboards.
- **Database & Auth:** Supabase PostgreSQL with Row Level Security (RLS) on all tables (`profiles`, `workers`, `worker_skills`, `portfolio_items`, `jobs`, `applications`, `reviews`, `notifications`, `job_events`).
- **Concurrency-Safe Worker IDs:** PostgreSQL sequence `worker_code_seq` + trigger/default generating `KS-000001`, `KS-000002`, etc. server-side on `workers` insert.
- **Storage:** Supabase Storage bucket `portfolio-images` (public read for portfolio showcase, authenticated owner-scoped write/delete via Storage RLS policies).
- **AI Layer:** Server-side API routes (`/api/ai/portfolio`, `/api/ai/match`) calling Gemini (`GEMINI_API_KEY` from server env) with deterministic/heuristic fallback when API key or quota is unavailable.
- **Multilingual UI:** Typed translation dictionaries (`en`, `hi`, `mr`) stored in `src/lib/i18n/` with cookie + profile persistence and React Context provider.
- **Design Tokens:**
  - Deep Forest Green: `#123C35`
  - Saffron: `#F4A340`
  - Warm Ivory: `#F6F4EE`
  - Charcoal: `#252B29`
  - White: `#FFFFFF`
  - Success Green: `#21865B`
  - Error Red: `#C74646`
  - Typography: `Inter` + `Noto Sans Devanagari` via `next/font/google`.

---

## 2. Route Map

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Landing page with search, stats, trades, steps, featured workers, QR explainer, demo testimonials, footer |
| `/login` | Public (guest) | Email/password login + demo account quick-fill info |
| `/register` | Public (guest) | Worker / Customer registration (server-enforced role validation, never allows self-admin) |
| `/onboarding` | Authenticated | Two-minute worker onboarding with Marathi/Hindi/English Web Speech API + manual fallback |
| `/workers` | Public | Searchable & filterable worker discovery + compare tray |
| `/workers/[id]` | Public | Public professional worker profile (by `worker_code` like `KS-000001` or UUID), trust breakdown, portfolio, work history, WhatsApp share |
| `/compare` | Public | Side-by-side comparison of 2–3 workers |
| `/id-card/[id]` | Public | Printable & downloadable PNG QR digital identity card |
| `/jobs` | Public | Browse open jobs with trade/location filters |
| `/jobs/new` | Customer / Admin | Post a new job with AI-assisted worker recommendations |
| `/jobs/[id]` | Public / Auth | Job details, worker application form, customer applicant management (shortlist, hire, complete) & review submission |
| `/dashboard` | Authenticated | Role-aware dashboard overview (Worker or Customer, redirects Admin to `/admin` or shows summary) |
| `/dashboard/profile` | Authenticated | Edit profile & worker details, availability toggle, language preference |
| `/dashboard/portfolio` | Worker | Upload compressed images (including before/after), Gemini AI captioning with fallback, edit/delete items |
| `/dashboard/applications` | Worker | Track job applications, statuses, notifications |
| `/dashboard/hiring` | Customer | Manage posted jobs, applicants, shortlisted, hired, completed, reviews |
| `/admin` | Admin only | Verification queue (approve/reject), review moderation, platform analytics (Recharts) |
| `/not-found` & `/error` | All | Branded 404 and React Error Boundary |

---

## 3. Execution Phases

- **Phase 0:** Workspace inspection, implementation plan, build log.
- **Phase 1:** Initialize Next.js project, install pinned dependencies, configure Tailwind & brand tokens, `.env.example`, Supabase clients/middleware, Auth (`/login`, `/register`), `/onboarding` & `/dashboard/profile`.
- **Phase 2:** Supabase SQL migrations (schema, sequences, RLS, triggers, trust score function), Storage setup, `/dashboard/portfolio` (compression, before/after, upload), `/workers/[id]`, `/id-card/[id]` (QR + `html-to-image` PNG download + print).
- **Phase 3:** Landing page (`/`), `/workers` discovery with filters, `/compare` (2–3 workers).
- **Phase 4:** `/jobs`, `/jobs/new`, `/jobs/[id]`, `/dashboard/applications`, `/dashboard/hiring`, notifications & `job_events`.
- **Phase 5:** Trust Score calculation & visual breakdown, review constraints (completed job only, 1 per customer/job), `/admin` verification & moderation dashboard + Recharts analytics.
- **Phase 6:** Multilingual UI (`en`, `hi`, `mr`), Web Speech API voice onboarding (Marathi/Hindi/English + parser), Gemini AI portfolio assistant + transparent AI worker matching + P2 extras (WhatsApp share, PWA manifest/offline cache, work history timeline, fair wage & safety tips).
- **Phase 7:** Seed scripts (`supabase/seed.sql` & `scripts/seed.ts`), production build verification, browser end-to-end testing + screenshots, deployment prep.
- **Phase 8:** Documentation (`README.md`, `TEST_REPORT.md`, `DEMO_SCRIPT.md`, `PITCH.md`, final `BUILD_LOG.md`).

