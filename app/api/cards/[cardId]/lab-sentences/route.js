import { createClient } from '@/lib/supabase/server'
import { callClaudeForJson } from '@/lib/wordGeneration'
import { loadLearningProfile } from '@/lib/serverProfile'
import { TENSES, isInfinitive } from '@/lib/conjugate'
import { buildLabSentencesPrompt } from '@/lib/labGeneration'
import { validateSentences } from '@/lib/labSentences'

const MAX_ATTEMPTS = 2
const CONTEXT_WORDS = 12

// Returns cached example sentences for a verb in one tense, generating (and
// caching) them on first request. Body: { tense }. Scoped to the card's owner
// via RLS.
export async function POST(request, { params }) {
  const { cardId } = await params
  const { tense } = await request.json().catch(() => ({}))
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

  const cached = card.lab_sentences?.[tense]
  if (cached?.length) {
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

  const prompt = buildLabSentencesPrompt(card, tense, { profile, otherWords })

  // The model sometimes misconjugates or drops a person, and anything that
  // fails validation is discarded, so retry once and keep the best attempt.
  let best = []
  for (let attempt = 0; attempt < MAX_ATTEMPTS && best.length < 7; attempt++) {
    try {
      const result = await callClaudeForJson(prompt, 1500)
      const valid = validateSentences(result?.sentences, card.word, tense)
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

  const { error } = await supabase
    .from('cards')
    .update({ lab_sentences: { ...(card.lab_sentences || {}), [tense]: best } })
    .eq('id', cardId)
  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  return Response.json({ sentences: best, cached: false })
}
