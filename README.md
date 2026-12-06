# KAAM-SETU

**Tagline:** *Har Hunar Ki Pehchaan. Har Worker Ko Kaam.*

Digital trust infrastructure for India's informal skilled workforce—giving masons, carpenters, electricians, plumbers, painters, welders, labourers, and furniture craftsmen a verifiable digital identity, voice-assisted multilingual profile, photo work portfolio, and QR-verifiable ID card.

---

## 1. Problem Statement
Millions of skilled informal workers in India rely solely on word-of-mouth, middlemen, and daily labour markets to find work. They lack a verifiable digital record of their skills and completed jobs, while homeowners and contractors struggle to verify skill quality, inspect past work, or compare candidates transparently.

## 2. Solution
**KAAM-SETU** bridges workers and local customers through:
- **Unique Worker ID (`KS-000001`)** generated safely via PostgreSQL sequences.
- **Voice-Assisted Onboarding** in Marathi, Hindi, and English using Web Speech API with full manual fallback.
- **Photo Work Portfolio** with client-side image compression, before/after photos, Supabase Storage, and optional Gemini AI captioning.
- **QR Digital Identity Card** (`/id-card/[id]`) downloadable as PNG and printable, linking directly to the worker's public profile (`/workers/[id]`).
- **Transparent Trust Score (0–100)** combining identity verification (30 pts), portfolio proofs (20 pts), completed jobs (25 pts), and customer reviews (25 pts).
- **Worker Discovery & Side-by-Side Comparison** (`/workers`, `/compare`).
- **Local Job Posting, Hiring Pipeline & Verified Reviews** (`/jobs`, `/jobs/new`, `/jobs/[id]`, `/dashboard/hiring`).
- **Admin Verification & Analytics Dashboard** (`/admin`) with Recharts visualizations.

---

## 3. Technology Architecture

- **Frontend:** Next.js 15 (`15.5.29`, App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend & Database:** Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security)
- **Forms & Validation:** React Hook Form + Zod
- **Media, QR & Charts:** `browser-image-compression`, `qrcode`, `html-to-image`, `recharts`
- **AI & Voice:** Gemini API (`gemini-2.5-flash` via server-side route `/api/ai/portfolio` with deterministic fallback), Web Speech API (`mr-IN`, `hi-IN`, `en-IN` with manual form fallback)
- **PWA:** `public/manifest.json` + `public/sw.js` for installable mobile access and cached profile viewing

```mermaid
flowchart LR
  User["Worker / Customer / Admin (Mobile & Desktop)"] --> NextApp["Next.js App Router + Middleware"]
  NextApp -->|"Auth / RLS Queries"| SupabaseDB["Supabase PostgreSQL + RLS"]
  NextApp -->|"Compressed Photos"| SupabaseStorage["Supabase Storage (portfolio-images)"]
  NextApp -->|"/api/ai/portfolio"| Gemini["Gemini API (Optional + Fallback)"]
  NextApp -->|"/api/ai/match"| MatchEngine["Transparent Matching Engine (35/20/15/15/15)"]
  QR["QR Code on ID Card"] -->|"Scans to /workers/KS-XXXXXX"| PublicProfile["Public Worker Profile"]
```

---

## 4. Folder Structure

```text
kaamsetu/
├── public/
│   ├── demo/                     # Local SVG demo portfolio illustrations
│   ├── icons/                    # PWA icon
│   ├── manifest.json             # PWA manifest
│   └── sw.js                     # Offline-friendly service worker
├── scripts/
│   ├── seed.ts                   # Standalone demo seed script (12 workers, 5 jobs, 3 demo logins)
│   └── verify-logic.ts           # Unit test suite for voice parser, trust score, matching, schemas
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql    # Tables, KS-XXXXXX sequence, triggers, Trust Score function
│       └── 002_rls_and_storage.sql   # RLS policies & portfolio-images bucket rules
├── src/
│   ├── app/
│   │   ├── admin/                # Admin verification, review moderation & Recharts stats
│   │   ├── api/ai/               # /api/ai/portfolio & /api/ai/match
│   │   ├── compare/              # Side-by-side worker comparison (2-3 workers)
│   │   ├── dashboard/            # Dashboard overview, profile, portfolio, applications, hiring
│   │   ├── id-card/[id]/         # Downloadable PNG & printable QR ID card
│   │   ├── jobs/                 # Job listing, post new job, job details & hiring workflow
│   │   ├── login/ & register/    # Supabase authentication pages
│   │   ├── onboarding/           # Voice + manual 2-minute worker onboarding
│   │   └── workers/              # Searchable worker directory & public profiles
│   ├── components/               # Modular UI, onboarding, portfolio, QR, job & admin components
│   ├── lib/                      # Supabase clients, i18n dictionaries (EN/HI/MR), trust, matching, voice parser
│   └── types/                    # TypeScript interfaces & CSS declarations
├── .env.example
└── package.json
```

---

## 5. Database Schema

Defined in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) and [`supabase/migrations/002_rls_and_storage.sql`](supabase/migrations/002_rls_and_storage.sql):
- `profiles`: `id` (UUID, FK `auth.users`), `full_name`, `phone`, `email`, `role` (`worker`/`customer`/`admin`), `preferred_language` (`en`/`hi`/`mr`)
- `workers`: `id`, `user_id`, `worker_code` (sequence `KS-000001`), `display_name`, `occupation`, `experience_years`, `city`, `area`, `pincode`, `latitude`, `longitude`, `available`, `preferred_work_type`, `verification_status`, `verified_at`, `completed_jobs`, `average_rating`, `trust_score`, `bio`, `avatar_url`
- `worker_skills`: `id`, `worker_id`, `skill_name`, `proficiency`
- `portfolio_items`: `id`, `worker_id`, `category`, `title`, `description`, `image_url`, `before_image_url`, `after_image_url`
- `jobs`: `id`, `customer_id`, `title`, `description`, `trade`, `required_skills`, `location`, `pincode`, `budget_min`, `budget_max`, `duration`, `status`
- `applications`: `id`, `job_id`, `worker_id`, `message`, `status` (`pending`/`shortlisted`/`hired`/`rejected`/`completed`), `applied_at`
- `reviews`: `id`, `job_id`, `worker_id`, `customer_id`, `rating`, `comment`, `created_at` (`UNIQUE(job_id, customer_id)`)
- `notifications`: `id`, `user_id`, `message`, `type`, `read_at`, `created_at`
- `job_events`: `id`, `job_id`, `actor_id`, `event_type`, `created_at`

---

## 6. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
GEMINI_API_KEY=your-gemini-api-key
```

---

## 7. Installation, Migration, Seed & Local Development

```bash
# 1. Install pinned dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

# 3. Apply database migrations in Supabase SQL Editor (in order):
#    - supabase/migrations/001_initial_schema.sql
#    - supabase/migrations/002_rls_and_storage.sql

# 4. Seed 12 demo workers, 5 jobs, reviews & 3 demo accounts
npm run seed

# 5. Run development server
npm run dev

# Or run production build & server
npm run build
npm run start
```

### Verification Commands
```bash
npx tsc --noEmit
npm run lint
npx tsx scripts/verify-logic.ts
npm run build
```

---

## 8. Demo Credentials (Created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Worker (`KS-000001` — Ramesh Shinde) | `ramesh.worker@kaamsetu.demo` | `KaamSetu@2026` |
| Customer (Anjali Deshmukh) | `anjali.customer@kaamsetu.demo` | `KaamSetu@2026` |
| Admin | `admin@kaamsetu.demo` | `KaamSetuAdmin@2026` |

> Demo accounts are created with `email_confirm: true` via the Supabase Admin API in `scripts/seed.ts` and are completely separate from production registration logic.

---

## 9. Deployment Instructions (Vercel + Supabase)
1. Create a free-tier project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_rls_and_storage.sql` in the Supabase SQL Editor.
3. Push this project to a Git repository and import it into [vercel.com](https://vercel.com).
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL` (your `https://<project>.vercel.app` URL), and optionally `GEMINI_API_KEY` in Vercel Environment Variables.
5. Deploy, then optionally run `npm run seed` once locally pointing to your production `.env.local` if you want the 12 demo workers populated.

---

## 10. Security Model
- **Row Level Security (RLS)** enabled on every sensitive table.
- **Public privacy protection:** `profiles` (containing private `email` and `phone`) is readable only by the profile owner and admins; public worker queries read only the `workers` table (`display_name`, `worker_code`, `occupation`, `city`, `pincode`, etc.).
- **Role escalation prevention:** `handle_new_user()` allows only `'worker'` or `'customer'` from signup metadata; `guard_profile_role_update` trigger blocks non-admin role changes; `guard_worker_system_fields` prevents workers from modifying `verification_status`, `worker_code`, `completed_jobs`, `average_rating`, or `trust_score`.
- **Verified review integrity:** Database RLS + `UNIQUE(job_id, customer_id)` enforce that only the customer of a `completed` job can submit one review for the worker who completed it.

---

## 11. Assumptions, Known Limitations & Future Scope
- **Known Limitations:**
  - Live Supabase credentials and Vercel deployment tokens were not provided in this workspace environment, so live DB writes and live Vercel deployment require adding your `.env.local` / Vercel project keys and running the migrations + `npm run seed`.
  - Chrome remote debugging (`DevToolsActivePort`) was unavailable in this environment, so live interactive Chrome screenshots could not be captured; verification was performed via TypeScript, ESLint, unit tests, Next.js production build, and live HTTP/HTML server probes.
  - Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) browser support varies across browsers (best in Chrome/Edge/Android WebView); unsupported browsers automatically fall back to the manual form and sample phrase parser.
- **Future Scope:**
  - Regional languages beyond English/Hindi/Marathi, eShram & Skill India Digital integration, in-person verification partner portals, and geofenced radius matching using `latitude`/`longitude`.

