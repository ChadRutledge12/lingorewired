# LingoRewired

A Spanish vocabulary app that builds each learner's word list from their own
life (their job, interests, goals, and where they live or are heading)
instead of a fixed textbook curriculum, then drills it with spaced
repetition, short AI-written readings, and native-sounding audio.

Live at **[lingorewired.vercel.app](https://lingorewired.vercel.app)**.
Built for A1–B1 learners, phone-first.

## What it does

- **Personalised decks.** A short questionnaire (level, goals, interests,
  daily contexts, dialect) feeds a Claude prompt that generates a word set
  split into *Personal* words and the *Essential* high-frequency words that
  hold them together. Decks can also be started from a pasted text (a
  letter, an article): the hard words are pulled out and turned into cards.
- **Spaced-repetition review** with [FSRS](https://github.com/open-spaced-repetition/ts-fsrs),
  in five modes: Flip, Type, Listen, Fill-in, and **Smart** (the default),
  which picks the exercise per card from how well the learner knows it.
- **Readings.** Short stories written from a deck's own vocabulary, with
  tap-to-translate and a listen-only comprehension mode.
- **Audio.** Neural text-to-speech (OpenAI) with a female and male voice and
  a slow mode, falling back to the browser's built-in voice if unavailable.
- **Habit loop.** Streaks, a daily goal, and reminder emails.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, plain JavaScript |
| UI | Tailwind CSS v4, shadcn/ui, Lucide icons |
| Data & auth | Supabase (Postgres, email/password auth, row-level security, storage) |
| Scheduling | `ts-fsrs` |
| AI | Anthropic API (word, reading, and translation generation), OpenAI (speech) |
| Email | Resend |
| Hosting | Vercel, plus a daily Vercel cron for reminders |

## Project layout

```
app/                 Pages (App Router) and API routes
  api/               Server routes: generation, decks, cards, review, tts, cron
  decks/ review/     Deck hub, deck detail, review session
  readings/          AI readings
  cloud/             Knowledge cloud (every word, sized by mastery)
  translate/         English → Spanish production practice
  settings/          Learning profile
components/          Shared React components (ui/ holds the shadcn primitives)
lib/                 Logic: prompts and generation, FSRS, mastery, speech, Supabase clients
supabase/            schema.sql plus numbered migrations (002–007), applied in order
```

## Running it locally

Requires Node 20+ and a Supabase project.

1. `npm install`
2. Create `.env.local` in the repo root:

   | Variable | Needed for |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Everything |
   | `ANTHROPIC_API_KEY` | Word, reading, and translation generation |
   | `OPENAI_API_KEY` | Neural audio (optional: the browser voice is used without it) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Audio cache, reminder cron, unsubscribe links |
   | `CRON_SECRET`, `RESEND_API_KEY` | Reminder emails |

3. In the Supabase SQL editor, run `supabase/schema.sql`, then each numbered
   migration in order.
4. `npm run dev` and open [localhost:3000](http://localhost:3000).

`npm run lint` runs ESLint. There is no test suite yet.

## Documentation

| File | What's in it |
|---|---|
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | What exists: data model, every route and feature, known limitations |
| [DECISIONS.md](DECISIONS.md) | Why it's built this way: product, pedagogy, and architecture rationale |
| [AI_CONTEXT.md](AI_CONTEXT.md) | How the app calls Claude, where prompts live, how to add a generated feature |
| [AI_RULES.md](AI_RULES.md) | Coding conventions for this repo |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | UI design spec, plus an audit of where the current UI departs from it |
| [BACKLOG.md](BACKLOG.md) | The LR-numbered backlog and today's sprint |
| [HISTORY.md](HISTORY.md) | What changed each day since the project started |
| [`/philosophy`](app/philosophy/page.js) | The learning method the app is growing toward (in-app page) |
