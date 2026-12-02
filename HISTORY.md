# History

What changed each working day, at a high level. Built from the git log and
the Claude Code chat sessions; short hashes link a day to its commits. Days
with no commits are listed only when something notable happened outside the
code (keys, infrastructure, research).

## June 2026

**Jun 29.** Project created from the Next.js starter. (`a591637`)

## July 2026

**Jul 8. First working app.** The core product in one day: a questionnaire
about the learner's life feeds Claude, which generates a personalised Spanish
word set saved as a deck and reviewed with FSRS spaced repetition. Word
generation was put behind login the same day, after it was found to be
callable by anyone. (`4a576f9`, `0bf855c`)

**Jul 9. Shape of the product.** Knowledge word cloud (every word sized by
mastery), branding and logo, manual decks, cumulative onboarding that
remembers earlier answers, an adaptive fill-in-the-blank exercise, and
readings: short stories written from a deck's own vocabulary.
(`6633ba8` → `7efa32e`)

**Jul 12.** Forgot-password flow; readings can be extended and tie back into
review; voice, login and word-matching fixes. (`42bb383`)

**Jul 13. Learning design.** Vocabulary split into two tiers, *Personal* and
*Essential*; a Philosophy page setting out the method; English → Spanish
translation practice; starter suggestions for empty decks; a progress
indicator for AI calls. Competitor analysis and market research done in
chat. (`f171ceb` → `fbd49fc`)

**Jul 14. Adaptive review and persona fixes.** Smart review mode (the
exercise changes with how well the learner knows each card) became the
default, and dialect is enforced at generation time. Fixed a live outage
where Smart mode crashed for every user. Added a placement test from known
words, colour-blind-safe mastery cues, auto-saving decks, and a rating tally
on the end-of-review screen. Wrote the project context files
(`PROJECT_CONTEXT.md`, `DECISIONS.md`, `AI_CONTEXT.md`, `AI_RULES.md`) so new
sessions start informed without re-reading the code. (`7070955` → `be6ed31`)

**Jul 15. Habit loop.** Daily goal, streak freeze, and a return-reminder
email; premade "survival guide" decks replaced the AI fast path; redesigned
welcome and auth screens. Rotated the Anthropic API key after it was exposed
in a chat, and fixed upstream key errors being shown to learners as "you're
logged out". (`a084c95` → `c548372`)

**Jul 16.** Light/dark theme toggle and a dark-mode contrast pass. (`db79ddf`)

**Jul 17.** tú/usted register control for generation; comprehension
questions and a listen-only mode for readings. (`eac2a6f`, `557b173`)

**Jul 21.** Lint clean-up. (`84fcf97`)

**Jul 23.** Learning-profile settings page with one canonical profile per
learner; "Cloze" renamed "Fill-in"; auth callback route for email
confirmation and reset links. (`4e2a438`, `d80bf09`, `d7cd286`)

**Jul 30. Audio fixes.** Streaks counted in the learner's own timezone, not
UTC; fixed speech cutting off mid-passage; pause/resume and a slow
"turtle" mode for audio. (`8dcdaeb` → `0a917e9`)

**Jul 31. Backlog and import.** Replaced the loose to-do file with the
LR-numbered `BACKLOG.md` and a daily sprint. Learners can now import
vocabulary they already have, and paste a real text (a letter, an article)
to pull out its hard words; slow audio became an app-wide setting.
(`09463a1` → `cdbb674`)

## August 2026

**Aug 1.** Paste-a-text can start a brand-new deck, not just fill an
existing one. Security check-up; Next.js patched for security fixes.
(`08c99b2`, `2355aa3`, `3a6dd39`)

**Aug 10.** Fixed the settings page claiming "Saved" before anything was
saved. Chose OpenAI as the neural voice provider and began that work.
(`297e021`, `b262aea`)

**Aug 11.** Found that the Supabase service-role key in `.env.local` was a
corrupted value, not a missing one, and replaced it (LR-24; no commit).

## September 2026

No product work. The scheduled daily-sprint session kept opening Claude at
9am with nothing to do; it was switched off on Sep 14.

## October 2026

**Oct 26. Neural audio.** Fixed an expired Anthropic key (the new key has to
be created in the Default workspace). Shipped LR-13: card and reading audio
now comes from OpenAI's voices (Marin and Onyx) instead of the browser,
cached so each sentence is paid for once. Readings play sentence by sentence
so they start in about a second; a clip is transcribed back and only cached
if it matches the text; a stalled or failed request falls back to the
browser voice. Fixed a sentence-splitting bug that made the voice invent a
word. Queued LR-38 (test on iPhone) and LR-39 (explain Smart mode).
(`fa4d44a`, `1fac5ea`, `41db639`)

**Oct 28. Documentation.** Saved the UI design spec as `DESIGN_SYSTEM.md`
with an audit of where the current UI departs from it, and queued the
redesign as LR-40. Replaced the starter README with a real project overview,
and wrote this file. (`f2f08d5`, `4c8739d`)
