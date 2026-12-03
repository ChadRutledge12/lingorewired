import { createClient } from '@/lib/supabase/server'
import { callClaudeForJson } from '@/lib/wordGeneration'
import { loadLearningProfile } from '@/lib/serverProfile'
import { TENSES, PERSONS, isInfinitive } from '@/lib/conjugate'
import { buildLabSentencesPrompt, LAB_MODEL, LAB_THINKING } from '@/lib/labGeneration'
import { validateSentences } from '@/lib/labSentences'

const MAX_ATTEMPTS = 2
const CONTEXT_WORDS = 12
// vos and vosotros are opt-in, so most learners never pay to generate them.
const CORE_PERSONS = ['yo', 'tu', 'el', 'nosotros', 'ellos']

// Returns cached example sentences for a verb in one tense, generating (and
// caching) them on first request. Body: { tense, persons? }; only persons
// not already cached are generated. Scoped to the card's owner
// via RLS.
export async function POST(request, { params }) {
  const { cardId } = await params
  const { tense, persons: requested } = await request.json().catch(() => ({}))
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return Response.json({ error: 'Not authenticated' }, { status: 401 })
  }

  if (!TENSES.includes(tense)) {
    return Response.json({ error: 'Unknown tense' }, { status: 400 })
  }

  const { data: card } = await supabase
    .from('cards')
    .select('id, deck_id, word, translation, lab_sentences')
    .eq('id', cardId)
    .single()
  if (!card) {
    return Response.json({ error: 'Card not found' }, { status: 404 })
  }
  if (!isInfinitive(card.word)) {
    return Response.json({ error: 'This card is not a verb the Lab can conjugate' }, { status: 400 })
  }

  const wanted = Array.isArray(requested)
    ? PERSONS.filter((p) => requested.includes(p))
    : CORE_PERSONS
  const cached = card.lab_sentences?.[tense] || []
  const missing = wanted.filter((p) => !cached.some((x) => x.person === p))
  if (missing.length === 0) {
    return Response.json({ sentences: cached, cached: true })
  }

  const profile = await loadLearningProfile(user.id)
  const { data: deckCards } = await supabase
    .from('cards')
    .select('word')
    .eq('deck_id', card.deck_id)
    .neq('id', cardId)
    .limit(60)
  const otherWords = (deckCards || [])
    .map((c) => c.word)
    .sort(() => Math.random() - 0.5)
    .slice(0, CONTEXT_WORDS)

  const prompt = buildLabSentencesPrompt(card, tense, { profile, otherWords, persons: missing })

  // The model sometimes misconjugates or drops a person, and anything that
  // fails validation is discarded, so retry once and keep the best attempt.
  let best = []
  for (let attempt = 0; attempt < MAX_ATTEMPTS && best.length < missing.length; attempt++) {
    try {
      const result = await callClaudeForJson(prompt, 1200, { model: LAB_MODEL, thinking: LAB_THINKING })
      const valid = validateSentences(result?.sentences, card.word, tense, missing)
      if (valid.length > best.length) best = valid
    } catch (err) {
      if (attempt === MAX_ATTEMPTS - 1 && best.length === 0) {
        // Anthropic's own 401/403 must not be forwarded as-is — the client
        // treats a 401 from this endpoint as "you're logged out".
        const status = err.status === 401 || err.status === 403 ? 502 : err.status || 500
        return Response.json({ error: err.message }, { status })
      }
    }
  }

  if (best.length === 0) {
    return Response.json({ error: 'Could not write good sentences for this verb — please try again.' }, { status: 502 })
  }

  const merged = PERSONS.map((p) => [...cached, ...best].find((x) => x.person === p)).filter(Boolean)
  const { error } = await supabase
    .from('cards')
    .update({ lab_sentences: { ...(card.lab_sentences || {}), [tense]: merged } })
    .eq('id', cardId)
  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json({ sentences: merged, cached: false })
}
