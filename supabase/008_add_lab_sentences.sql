-- Adds the "lab_sentences" column to cards — run this once in the Supabase SQL
-- Editor. (Also folded into schema.sql for anyone setting up fresh.)
--
-- Grammar Lab example sentences, generated once per verb and tense and then
-- reused. Shape: { "<tense>": [ { person, form, es, en } ] }, one entry per
-- person, where <tense> is a key from lib/conjugate.js. Additive and nullable,
-- so it is safe to run before the code that reads it is deployed.
alter table public.cards add column if not exists lab_sentences jsonb;
