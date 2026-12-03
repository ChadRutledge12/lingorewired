# LingoRewired — Backlog & Daily Sprint

Single source of truth for what's left to build. **LR** = LingoRewired; the number is
just a stable ID so we can say "work LR-10" instead of describing the task again.

- **Pri** — P1 = do next, P2 = should do, P3 = someday / nice to have
- **Est** — S = under an hour, M = a session, L = multi-session, XL = a project
- **Status** — `open` · `blocked` · `in progress` · `shipped` · `scrapped`

Keep this file current: when something ships, mark it `shipped` with the commit SHA.
The daily sprint routine reads this file, so a stale entry means a stale reminder.

---

## 🎯 Today's sprint

Pick from here first. Three slots, deliberately: one quick win, one real feature,
one thing you can do without me.

| Slot | Item | Why it's here |
|---|---|---|
| **Quick win (S/M)** | LR-14 — color el/la by gender | Half of this already shipped as LR-32's sibling; the gender tint is the leftover. Cheap, visible, and gender is a real A1–B1 stumbling block. |
| **Main build (M/L)** | LR-10 — daily new-card cap | LR-13 shipped 2026-10-26, so audio is no longer the ceiling. The cap is the top open P1: without it learners bury themselves in due cards, the #1 reason people quit Anki. |
| **Yours, no code** | LR-37 — add `CRON_SECRET` + `RESEND_API_KEY` to `.env.local` | LR-24 is done (2026-08-11) — the service-role key was a *corrupted* value, not a missing one, and now verifies against the live DB. These two are the remaining blockers on running the reminder cron locally. |

**Also open, awaiting your word:** LR-30 (rework the level/placement test) needs a
talk-through with you before anyone writes code.

---

## 🧩 Epic A — Cloze & card types

| ID | Task | Why | Pri | Est | Status | Done when |
|---|---|---|---|---|---|---|
| LR-1 | **Contextual cloze: cache AI sentence variants per card** | Foundation that unlocks the whole cloze roadmap | P1 | L | open | New `cards.sentences` jsonb; generated once, reused; a card drills across ≥3 contexts |
| LR-2 | Progressive cloze (pick sentence by mastery) | Desirable difficulty grows with the learner | P2 | M | open (needs LR-1) | Low mastery gets a simple sentence, high gets a complex one |
| LR-3 | Grammar-aware cloze (blank a conjugation/article/prep) | Reinforces grammar, not just vocab | P2 | M | open (needs LR-1) | AI marks which token to blank; ≥1 grammar-blank type live |
| LR-4 | Confusable-pair drills (ser/estar, por/para, saber/conocer) | The classic intermediate plateau | P2 | M | open | A drill card type that contrasts a confusable pair with feedback |
| LR-5 | Synonym/register disambiguation card (pedir vs preguntar) | Advanced-tail need; deferred once already | P3 | L | open | New card type contrasting near-synonyms by register/meaning |

## ✨ Epic B — Personalization & trust

| ID | Task | Why | Pri | Est | Status | Done when |
|---|---|---|---|---|---|---|
| LR-6 | "Why this word" rationale line | "Added *mancuerna* because you lift" — turns the silent algorithm into delight | P1 | S | scrapped (started, reverted) | Each generated word shows a one-line reason tied to the profile |
| LR-8 | Apply `dialectGuidance` to *all* generators + trust badge | Only the main generator enforces dialect today | P2 | M | open | Words-only / title / readings / translate all honor dialect; a visible "Spain Spanish" badge |
| LR-9 | Raise level ceiling to C1/C2 + receptive-vs-productive toggle | One static level fails heritage / false-beginner / C1+ learners | P3 | L | open | Level supports C1/C2; per-card "I know this, test production" option |
| LR-39 | Explain Smart review mode to the learner | Smart is the *default* review mode, yet nothing says what it does — the exercise silently changes per card (Flip → Fill-in/Type → Type as a word moves New → Familiar → Mastered), which reads as random. Same "silent algorithm" problem LR-6 was after | P2 | S | **shipped** `d652f9b` | — |
| LR-30 | **Rework the level/placement test** | The old calibration screen was too lightweight to trust and has been removed; level is now self-reported | P2 | M | open — needs a talk-through with you first | Agreed design, then built |

## 🔁 Epic C — Habit loop & retention

| ID | Task | Why | Pri | Est | Status | Done when |
|---|---|---|---|---|---|---|
| LR-10 | **Daily new-card cap** | No cap today → learners bury themselves in due cards (the #1 Anki-quit reason) | P1 | M | open | Configurable new-cards/day limit enforced in generation + review intake |
| LR-11 | Goal-framed progress (toward a target, not raw counts) | Motivation framing | P2 | S | open | Stats/tiles read as progress toward a goal |
| LR-12 | Habit loop deploy (streak freeze + reminder emails) | — | — | — | owned by the parallel workstream — **track only, don't touch** | Their call |
| LR-19 | Streak calc uses local timezone, not UTC | Streaks broke at the wrong midnight | P1 | S | **shipped** `8dcdaeb` | — |

## 🔊 Epic D — Voice & audio

| ID | Task | Why | Pri | Est | Status | Done when |
|---|---|---|---|---|---|---|
| LR-31 | Word/passage cut-off bug | Real students were hitting it | P1 | M | **shipped** `9cf41dc` | — |
| LR-32 | "Read it slowly" / enunciation mode | Beginners need to hear each syllable | P2 | S | **shipped** `7496745` (+ `0a917e9` Read-tab pause/restart, `a0b481c` app-wide) | — |
| LR-14 | Color el/la by gender | Cheap gender-learning win (the slow-audio half of this shipped as LR-32) | P2 | S | open (half done) | Nouns tinted by article gender |
| LR-13 | **Native/neural audio** (replace browser Web Speech TTS) | Browser TTS is a real quality liability on many devices — the actual ceiling | P2 | L | **shipped** `fa4d44a` (voices: Marin / Onyx) | — |

## 📥 Epic E — Input & import

| ID | Task | Why | Pri | Est | Status | Done when |
|---|---|---|---|---|---|---|
| LR-7 | **Paste-text → vocab extraction** | Paste a letter/article → instant deck of the hard words | P1 | M | **shipped** `b6725be` | — |
| LR-33 | **Import UI for the enrich endpoint** | The backend did nothing without a UI | P1 | M | **shipped** `9d8d5fd` | — |
| LR-36 | **Import as a way to start a deck** | Pasting a letter is a reason to make a deck, not something you do after making one | P1 | M | **shipped** `08c99b2` | — |
| LR-15 | Reading genres beyond narrative (official letters, dialogues) | Real-world formats, esp. the immigration persona | P2 | M | open | Reading generator offers ≥2 non-story genres |
| LR-16 | Role-play dialogue exercises | Production practice in context | P3 | L | open | Interactive back-and-forth dialogue drill |
| LR-17 | Chunks / collocations & idioms layer | Fluency > isolated words | P3 | L | open | Multi-word items as a first-class card type |
| LR-18 | Phrase-first "survival kit" for true beginners | A flat 12-word list is wrong for step 0 | P3 | M | open | Beginner path seeds phrases before single words |

## 🧹 Epic F — Polish & tech debt

| ID | Task | Why | Pri | Est | Status | Done when |
|---|---|---|---|---|---|---|
| LR-20 | `normalizeWord` diminutive over-stripping ("casita" → "ca") | Dedup/matching edge case | P3 | S | open | Suffix order fixed; regression test added |
| LR-21 | Consolidate the button-heavy deck-detail page ("Grow" vs "Practice") | UX is getting crowded | P2 | M | open | Actions grouped into two clear intents |
| LR-22 | Settings "✓ Saved" pill shows on first load before any edit | Minor UX oddity | P3 | S | **shipped** `297e021` | — |
| LR-40 | **Design-system pass** (spec: `DESIGN_SYSTEM.md`) | The UI currently trips several of the spec's bans — a saturated blue-violet accent, hardcoded navy dark mode, 12px+ radii everywhere, decorative emoji (audit at the bottom of the spec). Restrained and deliberate reads as trustworthy, which matters for a learning tool | P2 | XL | **in progress** — token layer done `2a3f7a9` (ink-blue accent, cool neutrals, new dark palette, 2–6px radii); next: page-by-page pass, starting with review + home | Tokens (neutrals, one muted accent, semantic, spacing, type, radius, elevation, motion) defined once in `globals.css`, light + dark; every page reviewed against §1–6 with no raw hex / arbitrary values left |
| LR-23 | Backfill legacy decks missing a profile from the canonical profile | A canonical profile now exists | P3 | S | open | Amplify uses the canonical profile for old profile-less decks |

## 🙋 Epic G — Yours (no code from me)

| ID | Task | Why | Pri | Est | Status | Done when |
|---|---|---|---|---|---|---|
| LR-24 | Add `SUPABASE_SERVICE_ROLE_KEY` to local `.env.local` | Cron/unsubscribe admin features can't run locally without it | P2 | S | **done** 2026-08-11 (local env, no commit) | — |
| LR-37 | Add `CRON_SECRET` + `RESEND_API_KEY` to local `.env.local` | The other half of LR-24 — the reminder cron still can't run locally without these two | P2 | S | open | Both present; `POST /api/cron/reminders` authorizes and sends |
| LR-25 | Delete the leftover empty "Travel Vocabulary" test deck | Cruft in your live account | P3 | S | open | Deck removed from Your Decks |
| LR-26 | Swap in your rewritten `/philosophy` copy | Waiting on your version — my draft is a placeholder | P2 | S | blocked on you | Your text live on the page |
| LR-38 | Try neural audio on an iPhone | iOS Safari is the strictest about audio that doesn't start on the tap itself; it should fall back to the browser voice if blocked, but that's untested on a real device | P2 | S | open | On the live site, a card word and a full reading both play in the Marin/Onyx voice on iPhone (or you report which one fell back) |
| LR-34 | Real-email signup click-through, end to end | Never tested with a real inbox | P2 | S | open | Sign up with a real address, click the confirm link, land logged in |

## 🚀 Epic H — Big bets (not soon)

| ID | Task | Why | Pri | Est | Status |
|---|---|---|---|---|---|
| LR-27 | Offline / PWA (local-first review queue + sync) | Commuter / spotty-connection persona; a real architecture project | P3 | XL | open |
| LR-28 | Payments / monetization | When you flip to paid | P3 | XL | open |
| LR-29 | Teacher dashboard | New audience | P3 | XL | open |
| LR-35 | Grammar Lab (the "Grammar synthesis layer") | Second space beside the Vocabulary Incubator; the long-term "method" bet (see `app/philosophy/page.js`) | P2 | XL | in progress — fork resolved (vocab-leads-grammar, learner-led); first slice: `lib/conjugate.js`, Lab entry links |

---

## Known blockers to check before starting anything

- **A route folder starting with `_` will 404 — it is not a wedged dev server.** Next
  treats `_folder` as a *private folder* and excludes it from routing. Several past
  sessions burned time restarting the dev server over this. Name throwaway verification
  routes `harness-x`, not `_harness-x`.
- **Don't run `npm run build` while `next dev` is running** — it overwrites `.next`
  underneath the dev server. If a preview really is wedged, only you can restart it;
  I'm blocked from killing a process I didn't start.
- **Never create a git worktree under `app/`.** Next's app router scans it as routes and
  the build breaks outright.
- **A parallel session may own files in this repo.** Check `git status` before staging,
  and stage only your own files.
- **`.env.local` lives at the repo root, NOT in `app/`.** Chad's editor is often rooted at
  `app/`, so the file isn't in his tree and "I edited it" can mean he edited something else.
  Check the mtime before trusting a paste landed.
- **An env var being *present* proves nothing — verify it authenticates.** LR-24 sat "open"
  while a `SUPABASE_SERVICE_ROLE_KEY` was in fact already in `.env.local`; it just happened to
  be a forged value (right shape, right project ref, `"role":"service_role"`, but an invalid
  signature and a literal `,` inside the base64) that 401'd on every call. For Supabase keys
  the fast check is a live request: the anon key returns `[]` where service-role returns rows.
