---
phase: 01-foundation
plan: 03
subsystem: ui
tags: [nextjs, react, supabase, shadcn-ui, tailwind, layout, navigation, settings, theming]

# Dependency graph
requires:
  - phase: 01-01
    provides: "Supabase client factories, middleware, auth callbacks, database schema"
provides:
  - "Authenticated app shell layout with auth guard"
  - "Top navigation bar with BrickForge logo and user menu"
  - "User menu with sign out functionality"
  - "LEGO-inspired theme (red primary, yellow/blue/green accents)"
  - "Offline detection banner"
  - "Settings page with display name, password change, and account deletion"
  - "Delete account server action using admin client"
affects: [01-04, 01-05, dashboard, designs, chat]

# Tech tracking
tech-stack:
  added: []
  patterns: [app-route-group-layout, server-component-auth-guard, client-component-user-menu, server-action-admin-delete, offline-event-detection]

key-files:
  created:
    - src/app/(app)/layout.tsx
    - src/app/(app)/dashboard/page.tsx
    - src/app/(app)/settings/page.tsx
    - src/app/(app)/settings/actions.ts
    - src/components/layout/top-nav.tsx
    - src/components/layout/user-menu.tsx
    - src/components/layout/offline-banner.tsx
    - src/components/settings/display-name-form.tsx
    - src/components/settings/change-password-form.tsx
    - src/components/settings/delete-account-section.tsx
  modified:
    - src/app/globals.css

key-decisions:
  - "LEGO red as primary color via oklch with yellow/blue/green as named CSS custom properties"
  - "App layout as server component with defense-in-depth redirect (middleware also guards)"
  - "User display name from user_metadata with email prefix fallback"
  - "Delete account via server action with admin client (CASCADE handles cleanup)"

patterns-established:
  - "(app) route group for authenticated pages with shared layout"
  - "Server component fetches user, passes data to client components as props"
  - "Server actions for admin-privileged operations (delete user)"
  - "Zod v4 validation in client forms with react-hook-form"

# Metrics
duration: 3min
completed: 2026-02-16
---

# Phase 1 Plan 3: App Shell Summary

**LEGO-themed app shell with top navigation, user menu, offline detection, and settings page for display name, password, and account deletion**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-16T20:38:26Z
- **Completed:** 2026-02-16T20:41:29Z
- **Tasks:** 2
- **Files modified:** 18

## Accomplishments
- Authenticated app shell with (app) route group layout, auth guard redirecting to /login
- Top navigation with BrickForge logo, LEGO red accent bar, active link highlighting, and user menu dropdown
- LEGO-inspired CSS theme: red primary, yellow/blue/green accent custom properties, increased border radius
- Settings page with three sections: display name update, password change, and account deletion with AlertDialog confirmation
- Offline banner using navigator.onLine and online/offline event listeners
- Server action for account deletion using Supabase admin client with CASCADE cleanup

## Task Commits

Each task was committed atomically:

1. **Task 1: LEGO theme, app layout, and top navigation** - `5963181` (feat)
2. **Task 2: Settings page with account management** - `0799b53` (feat)

## Files Created/Modified
- `src/app/globals.css` - LEGO-themed CSS variables (red primary, yellow/blue/green accents)
- `src/app/(app)/layout.tsx` - App shell layout with server-side auth guard
- `src/app/(app)/dashboard/page.tsx` - Dashboard page skeleton with welcome message
- `src/app/(app)/settings/page.tsx` - Settings page fetching user profile
- `src/app/(app)/settings/actions.ts` - Server action for admin account deletion
- `src/components/layout/top-nav.tsx` - Sticky top nav with logo, links, user menu
- `src/components/layout/user-menu.tsx` - Dropdown menu with initials, settings, sign out
- `src/components/layout/offline-banner.tsx` - Yellow banner when connection lost
- `src/components/settings/display-name-form.tsx` - Update display name with Zod validation
- `src/components/settings/change-password-form.tsx` - Change password with confirmation
- `src/components/settings/delete-account-section.tsx` - Danger zone with AlertDialog
- `src/components/ui/dropdown-menu.tsx` - shadcn dropdown menu component
- `src/components/ui/avatar.tsx` - shadcn avatar component
- `src/components/ui/badge.tsx` - shadcn badge component
- `src/components/ui/dialog.tsx` - shadcn dialog component
- `src/components/ui/alert-dialog.tsx` - shadcn alert dialog component

## Decisions Made
- Used oklch color space for LEGO colors to stay consistent with shadcn's default theme format
- App layout is a server component that fetches user and passes data to client components as props (avoids client-side auth checks)
- Display name falls back through user_metadata, email prefix, then "Builder"
- Account deletion uses a server action with admin client rather than a separate API route (simpler, same security)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required

None beyond what was configured in Plan 01. The settings page uses the same Supabase instance.

## Next Phase Readiness
- App shell complete, all future (app) pages automatically get nav and auth protection
- Settings page functional, ready for use
- Dashboard page has skeleton ready for design cards (Plan 04/05)
- LEGO theme colors available via CSS custom properties for all future components

## Self-Check: PASSED

All 11 created files verified present. Both task commits (5963181, 0799b53) verified in git log.

---
*Phase: 01-foundation*
*Completed: 2026-02-16*
