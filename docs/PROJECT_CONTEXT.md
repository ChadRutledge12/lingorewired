# LingoRewired — Project Context

Personalized Spanish vocabulary + spaced-repetition study app. Generates a learner's vocabulary set from *their own life* (job, interests, goals, location/dialect) via Claude, then schedules review with real FSRS — not a fixed curriculum. Long-term direction: grow from a vocab app into a full method that teaches grammar synthesized with the vocabulary a student is actively learning (see `app/philosophy/page.js`).

See also: [DECISIONS.md](DECISIONS.md) (why things are built this way), [AI_CONTEXT.md](AI_CONTEXT.md) (Claude-generation workflows), [AI_RULES.md](AI_RULES.md) (coding conventions), [BACKLOG.md](../BACKLOG.md) (the LR-numbered backlog + today's sprint — what to work on now).

## Stack

- Next.js 16.2.9 (App Router), React 19.2.4
- Tailwind v4 + shadcn/ui (radix-ui primitives)
- Supabase: Postgres + auth (email/password) + Row-Level Security
- `ts-fsrs` 5.4.1 for spaced-repetition scheduling
- Anthropic API (raw `fetch`, not the SDK — see AI_CONTEXT.md) for all generation
- OpenAI `gpt-4o-mini-tts` for pronunciation audio (`lib/tts.js`, `/api/tts`), cached in a private Supabase storage bucket; browser Web Speech API as the fallback (LR-13)
- jsPDF for deck export
- Deployed on Vercel (Hobby tier, deliberate — not yet monetized) at lingorewired.vercel.app; repo at github.com/ChadRutledge12/lingorewired
- Transactional email via Resend SMTP (custom domain `send.spanishrewired.com`) wired into Supabase Auth — do not touch root-domain MX/SPF records, they run separate email forwarding

## Data model (`supabase/schema.sql`)

- **decks** — `user_id`, `name`, `profile` jsonb (onboarding answers: level/goals/interests/contexts/location, captured at save time so Amplify can regenerate without re-asking). Null `profile` on decks saved before this column existed — generation falls back to a words-only prompt for those.
- **cards** — vocabulary content (`word`, `translation`, `part_of_speech`, `example`, `example_translation`, `tier`) + full FSRS scheduling state (`due`, `stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `reps`, `lapses`, `learning_steps`, `state`, `last_review`) + `related_words` jsonb (cached word-cloud cluster, generated once, reused forever) + `lab_sentences` jsonb (Grammar Lab example sentences, `{ [tense]: [{ person, form, es, en }] }`, generated once per verb and tense).
- **review_logs** — append-only history of every rating, one row per review.
- **readings** — AI-generated short stories using a deck's vocab in context; `content` jsonb is `{ sentences: [{ es, en, targets: [{surface, gloss}] }] }`.
- All four tables have RLS: `auth.uid() = user_id`, enforced at the DB layer as a second check behind the API route's own auth check.

## Feature / route map

- **Onboarding** — `app/page.js` + `app/HomeClient.js`: questionnaire → Claude-generated word batch, saved as a deck immediately on generation (not after a separate save step — "Add more" and topic-picks extend the already-saved deck via the amplify endpoint). Cumulative flow (new decks prefill from the most recent deck's profile, with per-field edit). A 2-tap "in a hurry" fast path skips goals/interests/contexts with travel defaults for time-pressed learners.
- **PDF import** — in the import panel's text tab, "Upload a PDF" posts to `/api/pdf-text` (`lib/pdfText.js`, `unpdf`; 5 MB, first 10 pages, text layer only) and feeds the text straight into the extract flow (30-word cap) and the usual review stage.
- **`/decks`** — hub: stats dashboard (streak/retention/reviews), unified due-card queue across decks, empty-deck creation.
- **`/decks/[deckId]`** — full card list, rename, per-card edit/delete, Amplify (generate related words from stored profile), Suggest topics, Add card (manual), Download PDF, word-cloud modal (`components/WordCloud.js`) with "review this cluster."
- **`/review`** (unified) and **`/review/[deckId]`** (`ReviewClient.js`) — 5 modes via tabs: **Smart** (default — ladders exercise type by per-card mastery: New/Learning → Flip, Familiar → Cloze, Mastered → Type), Flip, Type, Listen, Cloze. Supports `?cards=id1,id2,...` to scope a session to explicit card IDs (used by "review this cluster" and `/cloud`'s practice-one-word flow), bypassing the normal due-date filter. The done screen shows a per-session rating tally (count of Again/Hard/Good/Easy) and offers "Flip through again" (replays the same loaded set, no network round-trip) alongside "See updated mastery" and "Back to decks".
- **`/cloud`** — knowledge cloud: every saved word, sized/colored by 1–4 mastery (`lib/mastery.js`), plus a 4-pip mastery meter next to each word (color alone isn't an accessible signal — see DECISIONS.md). Legend chips filter; tap a word for a flashcard modal + one-card practice session.
- **`/readings/[readingId]`** — AI story generated from a deck's due/undue vocab, extendable, target words glossed in context.
- **`/translate/[deckId]`** — English→Spanish production practice with model answers + valid alternatives.
- **`/lab/[deckId]`** — Verb Lab (the first part of the Grammar Lab space): a Tables/Practice switch. Practice (`PracticeClient.js`, `lib/labPractice.js`) offers fill-in-the-blank and English→Spanish translation built from the already-cached sentences for the selected tenses, so it costs no API calls; a button writes any missing sentences. The deck's verbs conjugated by `lib/conjugate.js` across 10 tenses in three groups (simple; present progressive/present perfect/past perfect; present and imperfect subjunctive), optional vos/vosotros, and a Guide link under each tense. Example sentences per tense are generated on click via `/api/cards/[cardId]/lab-sentences` (Haiku, core five persons by default, extra persons only when vos/vosotros are on), cached, and checked against the engine by `lib/labSentences.js`. Linked from `/decks`, `/decks/[deckId]` and the review done screen.
- **`/lab/guide`** and **`/lab/guide/[tense]`** — static grammar guide (uses, formation, watch-outs, regional notes, engine-built model verb tables, translated examples) from `lib/grammarGuide.js`; `grammarGuide.test.js` checks every example against the engine. Public pages; the optional `?deck=` back link is UUID-validated (`lib/guideLinks.js`).
- **`/philosophy`** — mission/vision copy (user is writing final version; current file is an AI-drafted starting point).
- **`/login`, `/reset-password`** — Supabase auth flows.

## Known limitations (current, not tracked as bugs to fix opportunistically)

- `lib/normalizeWord.js` strips diminutive suffixes before plural suffixes — can over-strip (e.g. "casita" → "ca" instead of matching "casa").
- `lib/clozeBlank.js` can't locate irregular/stem-changing conjugated verbs in example sentences (e.g. "jugar" → "juegan"); falls back to a translation prompt rather than guessing wrong.
- All review modes share one FSRS difficulty/stability per card, even though recognition/production/listening/contextual recall are different skills.
- Neural audio is untested on iPhone Safari (LR-38); if autoplay is blocked there it falls back to the browser voice.
- Decks saved before the `profile` column existed have no stored profile (by design, not a bug — Amplify/suggest-topics fall back to words-only prompts).

## Dev environment gotcha

Turbopack dev server occasionally serves the framework's HTML 404 page for nested dynamic API routes (e.g. `/api/cards/[cardId]/related`) that worked minutes earlier in the same session, even though `next build` lists them correctly. Fix: `rm -rf .next` + restart `npm run dev`. Confirm with the user before killing their dev-server process.
