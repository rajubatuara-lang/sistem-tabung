# Project memory

## Product intent & audience

- Web app for couples to jointly manage shared finances: track savings goals, monitor each partner's contributions, real-time sync via Supabase.
- Core flow: sign-in/sign-up → create a shared space → invite partner via a code (shown in Pengaturan / Settings) so they can join.
- UI language includes Indonesian ("Pengaturan") — likely bilingual or Indonesian-facing audience; confirm.

## Brand personality & voice

- Modern, polished, collaborative — financial tools feel approachable rather than cold (inferred from "couples" framing).
- Production-quality, non-cookie-cutter aesthetic is an explicit standing instruction in `.bolt/prompt` (not restated further).

## Visual design & UX direction

- Stack-inferred aesthetic: Tailwind CSS + lucide-react icons (icon used for logos); no additional UI/icon packages.
- Auth screen is the entry point (sign-in/sign-up); shared-space and settings views follow.
- Prefer accessible, responsive layouts; components built with React hooks and `@/` path alias imports from `src/`.

## Decisions, constraints & rationale

- Vite + React (JSX), Tailwind, lucide-react, Supabase backend with real-time sync.
- Env var bridge: the runtime provides `SUPABASE_URL`/`SUPABASE_ANON_KEY`, but Vite only exposes `VITE_`-prefixed vars to the client. Fixed by mapping existing env names to the expected client names in `vite.config` so the Supabase URL/key reach the frontend in preview and production builds.
- Blank preview was caused by the app throwing on startup when Supabase config was undefined; resolved by the env bridge plus fixing two leftover type errors. Typecheck and production build pass.
- Keep Supabase connection settings out of committed code; only reference that they come from secure environment config (no credentials stored in repo or memory).

## Open questions & assumptions

- Assumed Supabase anon key is safe for client exposure (standard RLS setup); confirm Row Level Security policies exist so shared-space data is properly scoped per couple.
- Currency/locale unclear (Indonesian UI strings vs. English app title) — confirm target currency and language handling.
- Invite-code model assumed to be a join code per shared space; expiration/permissions for invite codes not yet defined.