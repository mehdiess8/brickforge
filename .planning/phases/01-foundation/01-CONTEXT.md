# Phase 1: Foundation - Context

**Gathered:** 2026-02-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Project setup with Next.js, PostgreSQL, and core dependencies. User account system with email/password and Google OAuth signup/login, email verification, password reset, and session management. Design storage with CRUD operations. Guest access with limited capabilities. This phase does NOT include the 3D viewer, AI design generation, or any LEGO-specific features.

</domain>

<decisions>
## Implementation Decisions

### Auth flow
- Email + password and Google OAuth as signup/login methods
- Guest (not logged in) users can access the app with limited capabilities — Claude determines the guest boundary
- Logged-in users must verify email before full access
- Password reset via email link
- Standard password requirements: minimum 8 characters, no additional strict rules
- Generic error messages on login failure ("Invalid email or password") — don't reveal if email exists
- Supabase suggested as auth provider — researcher to evaluate Supabase Auth vs custom solution
- Minimal centered card layout for login/signup page (like Linear or Vercel)

### Account experience
- Collect display name at signup (in addition to email and password)
- Quick welcome modal after first signup with 1-2 tips, then dismiss to dashboard
- Account settings: change display name, change password, delete account (basics only, no avatar)
- Account deletion is instant with confirmation dialog — no grace period
- Empty dashboard state: clean page with "No designs yet" and prominent "Create your first design" CTA
- LEGO-inspired color scheme: bright primary colors (red, yellow, blue), playful feel
- Playful tone throughout: fun copy, rounded shapes, animations — "Let's build something awesome!"

### Session behavior
- No "Remember me" checkbox — always keep users logged in
- Activity-based session refresh — session only expires after a period of inactivity, not on a fixed timer
- On session expiry: redirect to login page, then redirect back to where they were after re-auth
- Always online — internet required for everything, show offline message if connection lost

### Design storage
- Card grid with thumbnails for saved designs display
- Each card shows: thumbnail, design name, last modified date, and part count
- User names designs at creation time (prompted when saving)
- Default sort: last modified first
- Flat list only — no folders or collections in v1
- Delete with confirmation dialog, permanent deletion, no trash/undo
- No duplicate feature in v1
- Unlimited saved designs for v1 (design data is lightweight JSON + thumbnails)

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

</decisions>

<specifics>
## Specific Ideas

- Login/signup page should feel like Linear or Vercel — minimal centered card
- Overall visual direction is LEGO-inspired with playful tone — think bright primaries, rounded shapes, fun microcopy
- Dashboard cards should show thumbnail + name + date + part count — enough info at a glance without clutter
- User mentioned Supabase as a potential auth solution — evaluate during research

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-02-16*
