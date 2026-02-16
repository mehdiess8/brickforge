# Phase 1: Foundation - Research

**Researched:** 2026-02-16
**Domain:** Next.js + Supabase Auth + PostgreSQL, project setup, user account system, design storage
**Confidence:** HIGH

## Summary

This phase sets up the entire project infrastructure and implements the user account system. The stack centers on **Next.js 15 (App Router)** with **Supabase** as the backend platform, providing authentication, PostgreSQL database, and file storage in one integrated service. The UI layer uses **Tailwind CSS v4** with **shadcn/ui** components.

Supabase Auth is the clear winner over rolling custom auth or using NextAuth. It provides email/password signup, Google OAuth, email verification, password reset, session management, and identity linking out of the box -- all tightly integrated with the database via Row-Level Security (RLS). The SSR integration with Next.js is mature via the `@supabase/ssr` package, which handles cookie-based sessions and middleware token refresh.

The design storage layer will use Supabase's PostgreSQL database for design metadata (name, part count, timestamps, JSON data) and Supabase Storage for thumbnail images. RLS policies ensure users can only access their own designs.

**Primary recommendation:** Use Supabase (Auth + Database + Storage) as the unified backend, Next.js 15 App Router for the frontend, Tailwind v4 + shadcn/ui for the component layer. Do not hand-roll auth, session management, or file storage.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Email + password and Google OAuth as signup/login methods
- Guest (not logged in) users can access the app with limited capabilities
- Logged-in users must verify email before full access
- Password reset via email link
- Standard password requirements: minimum 8 characters, no additional strict rules
- Generic error messages on login failure ("Invalid email or password")
- Supabase suggested as auth provider
- Minimal centered card layout for login/signup page (like Linear or Vercel)
- Collect display name at signup
- Quick welcome modal after first signup with 1-2 tips
- Account settings: change display name, change password, delete account (no avatar)
- Account deletion is instant with confirmation dialog
- Empty dashboard: "No designs yet" with "Create your first design" CTA
- LEGO-inspired color scheme: bright primary colors (red, yellow, blue), playful feel
- Playful tone: fun copy, rounded shapes, animations
- No "Remember me" checkbox -- always keep users logged in
- Activity-based session refresh (expires after inactivity, not fixed timer)
- On session expiry: redirect to login, then redirect back after re-auth
- Always online -- show offline message if connection lost
- Card grid with thumbnails for saved designs
- Each card: thumbnail, design name, last modified date, part count
- User names designs at creation time
- Default sort: last modified first
- Flat list only -- no folders
- Delete with confirmation dialog, permanent, no trash/undo
- No duplicate feature in v1
- Unlimited saved designs for v1

### Claude's Discretion
- Guest access boundary (what guests can vs can't do)
- Account linking strategy (Google + email/password same-email behavior)
- Navigation pattern (top nav vs sidebar)
- Session duration / inactivity timeout length
- Multi-device session policy
- Guest-to-user work migration on signup
- Exact Supabase vs custom auth implementation
- Loading states and error handling patterns
- Welcome modal content and design

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 15.x (latest stable) | Full-stack React framework | App Router with RSC, layouts, middleware, API routes |
| React | 19.x | UI library | Shipped with Next.js 15, required for RSC |
| TypeScript | 5.x | Type safety | Default for Next.js projects, catches errors early |
| Supabase JS | @supabase/supabase-js latest | Supabase client SDK | Unified client for Auth, Database, Storage |
| @supabase/ssr | latest | SSR auth helpers | Cookie-based sessions, middleware token refresh |
| Tailwind CSS | v4 | Utility-first CSS | CSS-first config, 70% smaller output, standard for Next.js |
| shadcn/ui | latest (Tailwind v4 compatible) | Component library | Copy-paste components, full control, Tailwind v4 + React 19 support |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| lucide-react | latest | Icons | Default icon set for shadcn/ui |
| next-themes | latest | Dark/light mode | If theme switching is needed |
| sonner | latest | Toast notifications | Success/error feedback, integrates with shadcn |
| zod | latest | Schema validation | Form validation, API input validation |
| @hookform/resolvers + react-hook-form | latest | Form management | Login, signup, settings forms |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Supabase Auth | NextAuth/Auth.js | NextAuth v5 still in beta, requires separate DB setup, no built-in RLS integration |
| Supabase Auth | Clerk | Polished UI but vendor lock-in, paid for production, separate from DB |
| shadcn/ui | Radix UI directly | More work to style, shadcn wraps Radix with Tailwind already |
| Tailwind v4 | Tailwind v3 | v3 works but v4 is current, shadcn/ui fully supports v4 |

**Installation:**
```bash
npx create-next-app@latest lego --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
npx shadcn@latest init
npm install @supabase/supabase-js @supabase/ssr
npm install zod react-hook-form @hookform/resolvers sonner lucide-react
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   ├── (auth)/              # Route group for auth pages (no layout nesting)
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   ├── reset-password/page.tsx
│   │   └── verify-email/page.tsx
│   ├── (app)/               # Route group for authenticated app pages
│   │   ├── layout.tsx       # App shell with nav, auth guard
│   │   ├── dashboard/page.tsx
│   │   └── settings/page.tsx
│   ├── auth/
│   │   ├── callback/route.ts    # OAuth + email confirmation callback
│   │   └── confirm/route.ts     # PKCE token exchange for email flows
│   ├── layout.tsx           # Root layout (providers, fonts, theme)
│   └── page.tsx             # Landing/home page (guest accessible)
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── auth/                # Auth-specific components (login form, signup form)
│   ├── dashboard/           # Dashboard components (design card, empty state)
│   └── layout/              # Navigation, footer, modals
├── lib/
│   ├── supabase/
│   │   ├── client.ts        # Browser client factory
│   │   ├── server.ts        # Server client factory
│   │   └── middleware.ts     # Middleware client factory
│   ├── validations/         # Zod schemas
│   └── utils.ts             # Shared utilities
├── hooks/                   # Custom React hooks
├── types/                   # TypeScript type definitions
└── styles/                  # Global styles, theme tokens
middleware.ts                # Next.js middleware (session refresh + route protection)
```

### Pattern 1: Supabase Client Factory (SSR)
**What:** Separate client creation for browser, server, and middleware contexts
**When to use:** Every Supabase interaction
**Example:**
```typescript
// src/lib/supabase/client.ts
// Source: https://supabase.com/docs/guides/auth/server-side/nextjs
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// src/lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch { /* called from Server Component */ }
        },
      },
    }
  )
}
```

### Pattern 2: Middleware for Session Refresh + Route Protection
**What:** Next.js middleware that refreshes Supabase auth tokens on every request
**When to use:** Always -- required for SSR auth to work
**Example:**
```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Redirect unauthenticated users away from protected routes
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

### Pattern 3: Auth Callback Route (PKCE Flow)
**What:** Server-side route handler that exchanges auth codes for sessions
**When to use:** After OAuth redirect or email confirmation link click
**Example:**
```typescript
// src/app/auth/callback/route.ts
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
```

### Pattern 4: Route Groups for Layout Separation
**What:** Use `(auth)` and `(app)` route groups to separate auth pages from app pages
**When to use:** Auth pages have centered card layout; app pages have nav + sidebar
**Example:** Auth pages use a minimal centered layout. App pages use a full layout with navigation.

### Anti-Patterns to Avoid
- **Using localStorage for auth tokens:** Supabase SSR uses cookies. Never store tokens in localStorage -- it breaks SSR and is vulnerable to XSS.
- **Calling `supabase.auth.getSession()` in Server Components:** Use `supabase.auth.getUser()` instead. `getSession` reads from cookies without validation; `getUser` makes a server call to verify the token.
- **Creating Supabase client at module level:** Always create clients inside functions/components. Module-level clients share state across requests.
- **Forgetting middleware:** Without middleware, auth tokens never refresh, and sessions silently expire.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Authentication | Custom JWT + bcrypt | Supabase Auth | Handles signup, login, OAuth, email verification, password reset, session refresh, PKCE |
| Session management | Cookie management logic | @supabase/ssr middleware | Automatic token refresh, cookie sync between server/client |
| Email sending | Custom SMTP integration | Supabase built-in email (dev) + custom SMTP (prod) | Templates, rate limiting, verification flows built-in |
| File storage | S3 setup + signed URLs | Supabase Storage | RLS-protected buckets, image transformations, direct upload |
| Database migrations | Raw SQL files | Supabase CLI migrations | Version controlled, reversible, linked to project |
| Form validation | Manual if/else checks | Zod + react-hook-form | Type-safe schemas, reusable, client + server validation |
| Toast notifications | Custom notification system | Sonner | Accessible, animated, well-tested |
| Route protection | Custom auth HOCs | Next.js middleware + Supabase | Single place for auth checks, runs on edge |

**Key insight:** Supabase provides auth + database + storage + edge functions as one platform. Using it as designed avoids integration complexity and gets RLS for free.

## Common Pitfalls

### Pitfall 1: getSession() vs getUser() on the Server
**What goes wrong:** Using `supabase.auth.getSession()` in Server Components/Route Handlers returns unvalidated session data from cookies, which could be tampered with.
**Why it happens:** getSession reads cookies directly; getUser makes an API call to Supabase to validate the token.
**How to avoid:** Always use `supabase.auth.getUser()` on the server side for security-sensitive operations.
**Warning signs:** Auth appearing to work but user data being stale or manipulable.

### Pitfall 2: Missing Redirect URL Configuration
**What goes wrong:** OAuth and email confirmation links fail with redirect errors.
**Why it happens:** Supabase requires all redirect URLs to be explicitly listed in project settings (Authentication > URL Configuration).
**How to avoid:** Add `http://localhost:3000/**` for development and your production URL to the Redirect URLs list in Supabase dashboard.
**Warning signs:** "Invalid redirect URL" errors after OAuth or email confirmation.

### Pitfall 3: Email Rate Limiting in Development
**What goes wrong:** Email verification and password reset stop working after 2 emails/hour.
**Why it happens:** Supabase's built-in email service has a 2 emails/hour rate limit on free tier.
**How to avoid:** Use `supabase start` locally with the CLI -- it includes Mailpit (Inbucket) for unlimited local email testing. For hosted dev environments, configure a custom SMTP (e.g., Resend, free tier).
**Warning signs:** Sign-up confirmations not arriving, password reset emails delayed.

### Pitfall 4: Supabase Free Tier Project Pausing
**What goes wrong:** Project goes offline after 1 week of no API requests.
**Why it happens:** Free tier auto-pauses inactive projects.
**How to avoid:** Be aware during development. For production, upgrade to Pro ($25/mo). For dev, projects stay active as long as you're developing.
**Warning signs:** Sudden 500 errors after a break from development.

### Pitfall 5: Cookie Size with Supabase SSR
**What goes wrong:** Auth cookies can exceed browser limits if custom claims or metadata grow large.
**Why it happens:** Supabase SSR stores the entire JWT in cookies, and JWTs grow with custom claims.
**How to avoid:** Keep user_metadata minimal. Store extended profile data in a separate profiles table, not in JWT claims.
**Warning signs:** Intermittent auth failures, cookies being silently dropped.

### Pitfall 6: Forgetting RLS on New Tables
**What goes wrong:** Data is either completely inaccessible or completely exposed.
**Why it happens:** Supabase enables RLS by default on new tables, but with no policies = no access. Disabling RLS = full access.
**How to avoid:** Always create RLS policies when creating tables. Test with the Supabase dashboard's "Run as authenticated" feature.
**Warning signs:** Empty query results despite data existing, or users seeing other users' data.

### Pitfall 7: PKCE Flow Email Templates
**What goes wrong:** Email confirmation and password reset links don't work with Next.js SSR.
**Why it happens:** Default Supabase email templates use the implicit flow. PKCE flow requires token_hash-based templates.
**How to avoid:** Update email templates in Supabase dashboard to use `{{ .TokenHash }}` and route to your `/auth/confirm` endpoint.
**Warning signs:** Email links redirect to Supabase domain instead of your app.

## Code Examples

### Database Schema: Profiles Table
```sql
-- Source: Supabase docs pattern for user profiles
-- Run as a Supabase migration

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup via trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', 'User')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

### Database Schema: Designs Table
```sql
-- Designs table for storing user LEGO designs
create table public.designs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  data jsonb default '{}'::jsonb not null,
  thumbnail_path text,
  part_count integer default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.designs enable row level security;

-- Policies
create policy "Users can view own designs"
  on public.designs for select
  using (auth.uid() = user_id);

create policy "Users can insert own designs"
  on public.designs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own designs"
  on public.designs for update
  using (auth.uid() = user_id);

create policy "Users can delete own designs"
  on public.designs for delete
  using (auth.uid() = user_id);

-- Index for dashboard queries (sorted by updated_at)
create index designs_user_updated_idx on public.designs (user_id, updated_at desc);
```

### Signup with Display Name
```typescript
// Source: Supabase docs - signUp with user_metadata
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: {
      display_name: displayName,  // Stored in user_metadata, used by trigger
    },
    emailRedirectTo: `${window.location.origin}/auth/callback`,
  },
})
```

### Google OAuth Sign-In
```typescript
// Source: Supabase docs - signInWithOAuth
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${window.location.origin}/auth/callback`,
  },
})
```

### Password Reset Flow
```typescript
// Step 1: Request reset email
const { error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/reset-password`,
})

// Step 2: After user clicks link and lands on /reset-password
// The session is established via the callback route
const { error } = await supabase.auth.updateUser({
  password: newPassword,
})
```

### Account Deletion
```typescript
// Server action or API route -- requires service role key
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // Never expose to client
)

// Delete user (cascades to profiles and designs via foreign keys)
const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)
```

### Design CRUD Operations
```typescript
// Fetch user's designs (sorted by last modified)
const { data: designs, error } = await supabase
  .from('designs')
  .select('*')
  .order('updated_at', { ascending: false })

// Create a new design
const { data, error } = await supabase
  .from('designs')
  .insert({
    user_id: user.id,
    name: designName,
    data: {},
    part_count: 0,
  })
  .select()
  .single()

// Delete a design
const { error } = await supabase
  .from('designs')
  .delete()
  .eq('id', designId)
```

### Thumbnail Upload
```typescript
// Upload thumbnail to Supabase Storage
const { data, error } = await supabase.storage
  .from('thumbnails')
  .upload(`${user.id}/${designId}.png`, file, {
    contentType: 'image/png',
    upsert: true,
  })

// Get public URL for display
const { data: { publicUrl } } = supabase.storage
  .from('thumbnails')
  .getPublicUrl(`${user.id}/${designId}.png`)
```

## Discretion Recommendations

### Guest Access Boundary
**Recommendation:** Guests can view the landing page and any public showcase/gallery (future phase). They cannot access the dashboard, create designs, or save anything. On attempting protected actions, show a prompt to sign up.
**Rationale:** Minimal guest access is simpler to implement and secures the app by default. The 3D viewer and AI generation come in later phases; there is nothing meaningful for guests to do in Phase 1.

### Account Linking Strategy
**Recommendation:** Use Supabase's default **automatic identity linking**. When a user signs up with email/password and later logs in with Google (same email), the accounts merge automatically. And vice versa.
**Rationale:** This is Supabase's default behavior and handles the common case well. It requires verified emails (which we already enforce) to prevent takeover attacks. No configuration needed.

### Navigation Pattern
**Recommendation:** **Top navigation bar** with logo on the left, nav links center, and user menu on the right. No sidebar for v1.
**Rationale:** The app has few top-level routes (Dashboard, Settings). A sidebar is overkill and wastes horizontal space that the future 3D viewer will need. Top nav is simpler and matches the playful/clean aesthetic.

### Session Duration / Inactivity Timeout
**Recommendation:** Use Supabase defaults -- JWT expires in 1 hour, refresh token has no expiration. Sessions effectively last forever as long as the user visits within the refresh window. If Pro plan is adopted, set inactivity timeout to 30 days.
**Rationale:** The user requested "always keep users logged in" with activity-based refresh. Supabase's default refresh token behavior already achieves this. The middleware refreshes tokens on every page load, so active users never get logged out. Inactive users' refresh tokens will eventually fail, triggering re-auth.
**Note:** Inactivity timeout configuration is a Pro plan feature ($25/mo). On free tier, sessions effectively last indefinitely. This is acceptable for v1.

### Multi-Device Session Policy
**Recommendation:** Allow unlimited concurrent sessions (Supabase default). No single-session enforcement.
**Rationale:** Users may access from phone and desktop. Single-session enforcement is a Pro feature and unnecessary for a creative tool.

### Guest-to-User Work Migration
**Recommendation:** No migration needed for Phase 1. Guests have no ability to create or save anything (see guest boundary above). If future phases allow guest interaction (e.g., trying the 3D viewer), implement localStorage-based temp state with migration on signup at that time.
**Rationale:** Keep Phase 1 simple. There is no guest state to migrate.

### Loading States and Error Handling
**Recommendation:** Use Next.js built-in `loading.tsx` files for route transitions. Use Sonner toasts for action feedback (save success, delete confirmation, errors). Use error boundaries (`error.tsx`) for unexpected errors. Show skeleton loaders for data fetching (dashboard cards).
**Rationale:** These are standard Next.js App Router patterns that work out of the box.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| @supabase/auth-helpers-nextjs | @supabase/ssr | 2024 | auth-helpers is deprecated; ssr package is the replacement |
| tailwind.config.js (JS) | CSS-first @theme directive | Tailwind v4 (2025) | No more JS config file, use CSS variables |
| NextAuth v4 | Auth.js v5 (beta) | 2024-ongoing | Still in beta; Supabase Auth is more stable for Supabase projects |
| shadcn/ui with forwardRef | shadcn/ui with data-slot | 2025-2026 | React 19 dropped forwardRef; shadcn updated all components |
| Supabase getSession() on server | Supabase getUser() on server | 2024 | Security fix: getSession reads unvalidated cookies |

**Deprecated/outdated:**
- `@supabase/auth-helpers-nextjs`: Replaced by `@supabase/ssr`. Do not install.
- `tailwind.config.js`: Tailwind v4 uses CSS-first configuration. Only use JS config if v3 backward compat is needed.
- `supabase.auth.getSession()` on the server: Use `supabase.auth.getUser()` instead for validated auth checks.

## Open Questions

1. **Supabase Plan for Production**
   - What we know: Free tier supports 50K MAU and 500MB DB, but pauses after 1 week inactivity. Inactivity timeout config requires Pro.
   - What's unclear: Whether the project will deploy to production during this phase.
   - Recommendation: Start on free tier for development. Plan for Pro ($25/mo) for production. Session inactivity timeout works acceptably on free tier via default refresh behavior.

2. **Custom SMTP for Email**
   - What we know: Supabase built-in email has 2/hour rate limit. Local dev uses Mailpit via CLI.
   - What's unclear: When production email sending will be needed.
   - Recommendation: Use Supabase CLI locally (Mailpit). Configure Resend or similar SMTP when deploying. Not blocking for Phase 1 development.

3. **Thumbnail Storage Strategy**
   - What we know: Designs need thumbnail images. Supabase Storage supports this. Image transformations (resizing) require Pro plan.
   - What's unclear: When thumbnails will actually be generated (likely Phase 2+ when 3D viewer exists).
   - Recommendation: Create the storage bucket and upload infrastructure now. Thumbnails will be placeholder or absent until the 3D viewer generates them.

## Sources

### Primary (HIGH confidence)
- [Supabase SSR + Next.js Setup](https://supabase.com/docs/guides/auth/server-side/nextjs) - Full SSR setup with middleware, client factories
- [Supabase Password-Based Auth](https://supabase.com/docs/guides/auth/passwords) - Signup, signin, email verification, password reset flows
- [Supabase Identity Linking](https://supabase.com/docs/guides/auth/auth-identity-linking) - Automatic linking behavior, security safeguards
- [Supabase User Sessions](https://supabase.com/docs/guides/auth/sessions) - Session lifetime, inactivity timeout, refresh tokens
- [Supabase Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google) - Google provider setup
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) - Row-Level Security policies
- [shadcn/ui Tailwind v4](https://ui.shadcn.com/docs/tailwind-v4) - Tailwind v4 support, component updates
- [Next.js Project Structure](https://nextjs.org/docs/app/getting-started/project-structure) - Official file conventions

### Secondary (MEDIUM confidence)
- [Supabase Pricing](https://supabase.com/pricing) - Free tier: 50K MAU, 500MB DB, 1GB storage
- [Supabase Storage Image Transformations](https://supabase.com/docs/guides/storage/serving/image-transformations) - Pro plan for image resizing

### Tertiary (LOW confidence)
- Community guides on Medium for Next.js 15 + Tailwind v4 + shadcn/ui project structure patterns (cross-verified with official docs)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries verified via official docs, well-established ecosystem
- Architecture: HIGH - Patterns from official Supabase + Next.js documentation
- Pitfalls: HIGH - Documented in official Supabase docs and GitHub discussions
- Discretion items: MEDIUM - Recommendations based on research, but involve subjective tradeoffs

**Research date:** 2026-02-16
**Valid until:** 2026-03-16 (stable stack, 30-day validity)
