-- LR-13: object-storage bucket caching generated pronunciation audio.
--
-- Private bucket. The audio itself is just Spanish vocabulary and carries
-- nothing personal, but the cache is keyed by a hash of the source text —
-- which for an imported deck (LR-7) can be a document the learner pasted in.
-- Serving it only through /api/tts, which checks the session first, keeps
-- object names from being a guessable index of anyone's material.
insert into storage.buckets (id, name, public)
values ('tts-audio', 'tts-audio', false)
on conflict (id) do nothing;

-- No RLS policies are granted here on purpose: every read and write goes
-- through the service-role client in app/api/tts/route.js, so no browser
-- session ever touches this bucket directly.
