# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm run typecheck    # Type-check without emitting
npm run format       # Format all files with Prettier
npm run format:check # Check formatting without writing
npm test             # Run all tests (Jest)
npm run test:integration  # Run integration tests only
npm test -- --testPathPattern=tests/integration/auth-bridge  # Run a single test file
```

## Architecture Overview

**Next.js 16 App Router** app that integrates Onshape CAD data with a multi-tenant manufacturing management workflow (kanban board, equipment tracking, processes).

### Routing & Middleware

`proxy.ts` (not `middleware.ts`) acts as the auth gate:
1. Skips `/signin`, `/auth/*`, `/onboarding`
2. Checks `onshape_access_token` cookie — redirects unauthenticated page requests to `/auth/onshape`
3. Checks `has_team` cookie — redirects authenticated users without a team to `/onboarding`
4. API routes are allowed through; route handlers re-verify auth themselves

### Auth Flow

Onshape OAuth → Supabase Auth session:

1. `/auth/onshape/route.ts` — initiates Onshape OAuth with CSRF state
2. `/auth/onshape/callback/route.ts` — exchanges code for token, upserts user in DB, then calls `bridgeOnshapeToSupabase` to create a Supabase session
3. `app/lib/supabase/auth-bridge.ts` — the bridge: creates a synthetic Supabase Auth user keyed by `{onshapeUserId}@hawk-shop.internal`, issues a session via magic-link OTP exchange (uses admin client only)
4. Both Onshape tokens and Supabase session tokens are stored as `HttpOnly` cookies

### Supabase Clients

Three distinct clients — use the right one:

| File | Key | RLS | Use for |
|------|-----|-----|---------|
| `app/lib/supabase/client.ts` | Service role | Bypassed | Admin bootstrap ops only |
| `app/lib/supabase/server-client.ts` | Anon + user JWT | Enforced | All data queries in route handlers |
| `app/lib/supabase/auth-bridge.ts` | Both (internally) | Admin ops | Auth bridge only — don't use elsewhere |

`server-client.ts` exports `createSupabaseServerClient()` — call it per-request (not at module level).

### Multi-Tenancy

`supabase/migrations/` contains three migrations: baseline schema, multi-tenant support (teams), and RLS policies. New users hit `/onboarding` to either create a team (becoming owner) or join one via invite code. Team logic lives in `app/lib/teams/team-service.ts` — pure functions, no HTTP or UI.

### lib/ Structure

```
app/lib/
  onshapeAuth.ts         # Cookie read/write helpers (server-only)
  tokenRefresh.ts        # Onshape token refresh logic
  supabase/              # DB clients, auth bridge, generated types, users helper
  teams/                 # Team business logic (team-service.ts)
  onshapeApi/            # Onshape API client (generated + hand-written wrapper)
  kanbanApi/             # Kanban data access (server queries + client hooks)
  equipmentApi/          # Equipment data access
  processesApi/          # Processes data access
```

### App Routes

```
app/(main)/             # Authenticated app shell
  kanban/               # Kanban board + done view
  equipment/            # Equipment management
  settings/team/        # Team settings (members, invite code)
app/api/                # Route handlers (kanban, equipment, mfg, onshape, teams, users)
app/auth/               # Onshape OAuth initiation + callback, logout
app/onboarding/         # Create or join team
app/signin/             # Sign-in landing
```

### Tech Stack

- **UI**: `shadcn/ui` (Radix primitives) + Tailwind CSS. Always reach for shadcn components first.
- **Data fetching**: TanStack React Query. Query keys follow `['resource', id?]` convention.
- **Validation**: Zod on all API route inputs.
- **Images**: Vercel Blob (`RHR_MFG_DB_READ_WRITE_TOKEN`)
- **Drag-and-drop**: `@dnd-kit`

## Coding Standards

- TypeScript strict mode — no `any`, prefer `unknown` or generics
- Components are `'use client'` only; use Server Components for layouts and data-fetching wrappers
- No `console.log` in production code paths
- Arrow functions throughout
- Group imports: React → Next → third-party libs → local (`~/`)
- Avoid non-null assertions (`!`) and type casting (`as`)

## Testing

Integration tests hit a real Supabase instance — `tests/setup.ts` loads `.env` then `.env.local`. Tests live in `tests/integration/` and `tests/helpers/db.ts` provides DB helpers. The `server-only` module is mocked via `tests/__mocks__/server-only.cjs`. Test timeout is 30 s.

## Environment Variables

See `.env.example`. Required vars:

- `ONSHAPE_CLIENT_ID` / `ONSHAPE_CLIENT_SECRET` — Onshape OAuth app
- `ONSHAPE_REDIRECT_URI` — optional; defaults to `{request.origin}/auth/onshape/callback`
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — server-side Supabase admin
- `RHR_MFG_DB_READ_WRITE_TOKEN` — Vercel Blob

## Agent skills

### Issue tracker

Issues live in GitHub Issues on `FRC2713/basecamp`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical label names (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout — `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
