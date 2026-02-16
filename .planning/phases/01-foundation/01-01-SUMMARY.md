---
phase: 01-foundation
plan: 01
subsystem: infra
tags: [nextjs, supabase, tailwind, shadcn-ui, ssr, rls, middleware, auth]

# Dependency graph
requires: []
provides:
  - "Next.js 15 project with App Router, Tailwind v4, shadcn/ui"
  - "Supabase client factories (browser, server, admin)"
  - "Middleware for session refresh and route protection"
  - "Auth callback routes (OAuth + email confirmation PKCE)"
  - "Database schema: profiles and designs tables with RLS"
  - "Thumbnails storage bucket with user-scoped policies"
  - "TypeScript types for Profile and Design"
affects: [01-02, 01-03, 01-04, 01-05, auth, dashboard, designs]

# Tech tracking
tech-stack:
  added: [next.js 15, react 19, typescript, tailwind v4, shadcn/ui, @supabase/supabase-js, @supabase/ssr, zod, react-hook-form, @hookform/resolvers, sonner, lucide-react]
  patterns: [supabase-ssr-client-factory, middleware-session-refresh, pkce-auth-flow, rls-policies]

key-files:
  created:
    - src/lib/supabase/client.ts
    - src/lib/supabase/server.ts
    - src/lib/supabase/admin.ts
    - middleware.ts
    - src/app/auth/callback/route.ts
    - src/app/auth/confirm/route.ts
    - supabase/migrations/00001_create_profiles.sql
    - supabase/migrations/00002_create_designs.sql
    - supabase/migrations/00003_create_storage_bucket.sql
    - src/types/database.ts
    - src/app/layout.tsx
    - src/app/page.tsx
    - .env.local.example
  modified: []

key-decisions:
  - "Inter font instead of Geist for a warmer, friendlier feel matching LEGO aesthetic"
  - "getUser() exclusively on server side (never getSession) per Supabase security guidance"
  - "Admin client with runtime guard preventing browser-side usage"

patterns-established:
  - "Supabase client factory: always create inside functions, never at module level"
  - "Middleware cookie sync: getAll/setAll pattern for SSR auth"
  - "Route protection: protected routes list in middleware, redirect with ?redirect= param"
  - "PKCE flow: separate callback (OAuth) and confirm (email) routes"

# Metrics
duration: 3min
completed: 2026-02-16
---

# Phase 1 Plan 1: Project Setup Summary

**Next.js 15 with Supabase SSR auth plumbing, database schema (profiles + designs with RLS), and LEGO-inspired landing page**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-16T20:32:33Z
- **Completed:** 2026-02-16T20:36:10Z
- **Tasks:** 2
- **Files modified:** 23

## Accomplishments
- Fully bootable Next.js 15 project with Tailwind v4 and shadcn/ui
- Three Supabase client factories (browser, server, admin) following official SSR patterns
- Middleware that refreshes auth tokens and protects /dashboard and /settings routes
- Auth callback routes for OAuth (code exchange) and email confirmation (PKCE token_hash)
- Database migrations for profiles table (with auto-create trigger), designs table (with RLS), and thumbnails storage bucket
- BrickForge landing page with LEGO-inspired colorful design

## Task Commits

Each task was committed atomically:

1. **Task 1: Initialize Next.js project with all dependencies** - `b46e91e` (feat)
2. **Task 2: Supabase client factories, middleware, auth callbacks, and database schema** - `f65a1dd` (feat)

## Files Created/Modified
- `package.json` - Next.js project with all dependencies
- `tsconfig.json` - TypeScript configuration
- `src/app/layout.tsx` - Root layout with Inter font and Sonner toaster
- `src/app/page.tsx` - BrickForge landing page with LEGO-inspired design
- `src/app/globals.css` - Tailwind v4 CSS-first configuration with shadcn/ui theme
- `src/lib/utils.ts` - shadcn/ui utility (cn function)
- `.env.local.example` - Required Supabase environment variables template
- `src/lib/supabase/client.ts` - Browser Supabase client factory
- `src/lib/supabase/server.ts` - Server Supabase client factory (async, cookie-based)
- `src/lib/supabase/admin.ts` - Admin Supabase client (service role key, server-only guard)
- `middleware.ts` - Session refresh + route protection middleware
- `src/app/auth/callback/route.ts` - OAuth code exchange callback
- `src/app/auth/confirm/route.ts` - Email confirmation PKCE handler
- `supabase/migrations/00001_create_profiles.sql` - Profiles table, RLS, auto-create trigger
- `supabase/migrations/00002_create_designs.sql` - Designs table, RLS, index
- `supabase/migrations/00003_create_storage_bucket.sql` - Thumbnails bucket with user-scoped policies
- `src/types/database.ts` - Profile and Design TypeScript types

## Decisions Made
- Used Inter font instead of default Geist for a warmer feel matching LEGO aesthetic
- Admin client includes runtime guard throwing if called from browser context
- Middleware uses explicit protected/public route lists rather than catch-all protection

## Deviations from Plan

None - plan executed exactly as written.

## User Setup Required

**External services require manual configuration before auth features can be tested.**

Environment variables needed in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL` - From Supabase Dashboard > Project Settings > API > Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - From Supabase Dashboard > Project Settings > API > anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` - From Supabase Dashboard > Project Settings > API > service_role key

Supabase dashboard configuration:
1. Create a new Supabase project
2. Enable Google OAuth provider (requires Google Cloud OAuth credentials)
3. Add redirect URL: `http://localhost:3000/**`
4. Update email templates to use PKCE flow with `{{ .TokenHash }}`
5. Run the SQL migration files in the Supabase SQL editor

## Next Phase Readiness
- Project builds and runs cleanly
- Auth infrastructure ready for login/signup UI (Plan 02)
- Database schema ready for design CRUD operations
- Middleware protects routes, ready for authenticated pages

## Self-Check: PASSED

All 13 created files verified present. Both task commits (b46e91e, f65a1dd) verified in git log.

---
*Phase: 01-foundation*
*Completed: 2026-02-16*
