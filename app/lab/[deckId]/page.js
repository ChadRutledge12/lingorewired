import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isInfinitive } from '@/lib/conjugate'
import LabClient from './LabClient'

export const dynamic = 'force-dynamic'

export default async function LabPage({ params }) {
  const { deckId } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(`/login?next=/lab/${deckId}`)

  const { data: deck } = await supabase.from('decks').select('id, name').eq('id', deckId).single()
  if (!deck) notFound()

  const { data: cards } = await supabase
    .from('cards')
    .select('id, word, translation, part_of_speech, lab_sentences')
    .eq('deck_id', deckId)
    .eq('part_of_speech', 'verb')
    .order('created_at', { ascending: true })

  // Words like "lugar" or "mar" end in -ar but aren't verbs; part_of_speech
  // filters those, and isInfinitive drops verbs the engine can't parse.
  const verbs = (cards || []).filter((c) => isInfinitive(c.word))

  return <LabClient deckId={deck.id} deckName={deck.name} verbs={verbs} />
}
