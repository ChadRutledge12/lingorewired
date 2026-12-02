# Security

LingoRewired is a private, proprietary project. This file explains how security is handled and how to report a problem.

## Reporting a vulnerability

Please do not open a public issue or discuss a vulnerability in public. Contact the repository owner, Chad Rutledge, privately through GitHub (github.com/ChadRutledge12) and include:

- what you found and where (route, file or screen)
- steps to reproduce it
- what an attacker could do with it

## How the app protects data

- **Login check on every route that changes data or calls Claude.** Each handler calls `supabase.auth.getUser()` and returns 401 without a signed-in user. This is a hard rule (see `docs/AI_RULES.md` and `docs/DECISIONS.md`).
- **Row-level security** is enabled on every table (`decks`, `cards`, `review_logs`, `readings`, `profiles`), so the database only returns a user's own rows even if an API check is missed.
- **Secrets stay out of the repository.** All `.env*` files are in `.gitignore`. Keys are set as environment variables in Vercel and in each developer's local `.env.local`.
- **Daily reminder job** (`app/api/cron/reminders`) requires a `CRON_SECRET` bearer token. It uses the Supabase service-role key, which bypasses row-level security, so every query in it filters by `user_id` explicitly.

## Environment variables

Names only. Never commit values.

| Name | Used for |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project address (public) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) | Supabase browser key (public, limited by row-level security) |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin access for the cron job. Server only. |
| `ANTHROPIC_API_KEY` | Claude calls. Server only. |
| `RESEND_API_KEY` | Reminder emails. Server only. |
| `CRON_SECRET` | Protects the cron route. Server only. |

If a server-only key is ever committed or shared by mistake, rotate it in the provider's dashboard immediately.

## Known areas for review

- The cron route's use of the service-role key.
- There is no rate limiting yet on the Claude-backed generation routes, so a signed-in user can spend API budget freely.
- Input validation and size limits on routes that accept pasted text.
