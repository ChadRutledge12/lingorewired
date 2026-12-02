# LingoRewired

A Spanish vocabulary app that builds your word list from your own life. You tell it your job, interests, goals and where you speak Spanish. Claude generates words that fit, and a spaced-repetition scheduler (FSRS) decides when you review each card.

Live at [lingorewired.vercel.app](https://lingorewired.vercel.app).

## What it does

- **Personalised decks.** An onboarding questionnaire plus a short placement check produces a deck matched to your level, interests and dialect.
- **Import.** Paste a letter or article and get a deck of the words you need.
- **Review.** Five modes (Smart, Flip, Type, Listen, Cloze). Smart mode picks the exercise from how well you know each card.
- **Readings and translation.** Short generated stories and English-to-Spanish practice that use your own words.
- **Knowledge cloud.** Every saved word, sized by how well you know it.
- **Habit loop.** Daily goal, streak, streak freeze and reminder emails.

## Built with

Next.js (App Router) and React, plain JavaScript, Tailwind CSS with shadcn/ui, Supabase for the database and sign-in, the Anthropic API for generation, Resend for email, and Vercel for hosting.

## Run it locally

You need Node.js 20 or newer, a Supabase project, and an Anthropic API key.

```bash
npm install
```

Create a file named `.env.local` in the project root with the variables listed in [SECURITY.md](SECURITY.md#environment-variables). Then set up the database: open the Supabase dashboard, go to SQL Editor, and run `supabase/schema.sql`.

```bash
npm run dev
```

Open http://localhost:3000. Run `npm run lint` to check the code.

## Project layout

| Path | What is in it |
|---|---|
| `app/` | Screens and API routes (`app/api/`) |
| `components/` | Reusable interface pieces (`components/ui/` holds shadcn primitives) |
| `lib/` | Logic: scheduling, prompt building, Supabase clients |
| `supabase/` | `schema.sql` plus numbered migration files |
| `docs/` | Project context, coding rules, decisions, AI workflows and the design system |
| `BACKLOG.md` | The numbered to-do list |
| `middleware.js` | Refreshes the user's login session on each request |
| `vercel.json` | Schedules the daily reminder job |

## Documentation

- [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md): what exists and how it fits together
- [docs/DECISIONS.md](docs/DECISIONS.md): why things are built this way
- [docs/AI_CONTEXT.md](docs/AI_CONTEXT.md): how the app calls Claude
- [docs/AI_RULES.md](docs/AI_RULES.md): coding conventions
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): interface design rules
- [SECURITY.md](SECURITY.md): security practices and how to report a problem

## License

Proprietary. All rights reserved. See [LICENSE](LICENSE).
