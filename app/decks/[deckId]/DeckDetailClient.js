'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Pencil, Trash2, Check, X, Loader2, Download, Sparkles, Share2, Lightbulb, Plus, BookOpen, Languages, ClipboardPaste, FlaskConical } from 'lucide-react'
import { exportDeckPdf } from '@/lib/exportPdf'
import { masteryOf } from '@/lib/mastery'
import { tierInfo } from '@/lib/tier'
import WordCloud from '@/components/WordCloud'
import SuggestionsList from '@/components/SuggestionsList'
import ImportWordsPanel from '@/components/ImportWordsPanel'
import { LogoLink } from '@/components/Logo'
import GenerationProgress from '@/components/GenerationProgress'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog'

const POS_OPTIONS = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'article', 'interjection', 'numeral', 'phrase', 'other']

const EMPTY_DRAFT = { word: '', translation: '', part_of_speech: '', example: '', example_translation: '' }

// Reading scenarios drawn from the deck's onboarding profile, so the
// suggestions feel personal. The old version glued a fixed prefix onto the
// raw profile label ("A day at " + "Social situations" → "A day at social
// situations"), which read badly for the plural/abstract category labels the
// onboarding uses (and broke outright on custom entries like "with family").
// Instead, map each known interest/context to a hand-written, concrete scene
// — these double as the scenario hint sent to the generator, so a specific
// scene ("A visit to the doctor") also yields a better story than an abstract
// category. Unrecognized/custom labels are skipped rather than forced into a
// template; if nothing maps, fall back to broadly useful prompts.
const SCENARIO_SCENES = {
  // Onboarding CONTEXT_OPTIONS
  'restaurants & cafes': 'A meal out with friends',
  'meetings & offices': 'A day at the office',
  'outdoors & activities': 'A weekend adventure outdoors',
  'hotels & travel': 'Checking into a hotel abroad',
  'shops & markets': 'A trip to the market',
  'social situations': 'Meeting new people at a party',
  'emergencies': 'Handling an unexpected emergency',
  'medical settings': 'A visit to the doctor',
  // Onboarding INTEREST_OPTIONS
  'sport & fitness': 'A morning at the gym',
  'food & cooking': 'Cooking a meal from scratch',
  'music': 'A night at a live concert',
  'business & finance': 'Closing an important deal',
  'nature & outdoors': 'A hike through the mountains',
  'tech': 'Launching a new app',
  'art & culture': 'An afternoon at the museum',
  'health': 'Starting a new healthy routine',
  'scuba diving': 'A dive on the reef',
  'law': 'A day in the courtroom',
  // Survival-guide deck titles (these land in profile.interests)
  'airport & travel': 'Catching a flight at the airport',
  'restaurant & food': 'Ordering dinner at a restaurant',
  'hotel & lodging': 'Checking into a hotel',
  'emergencies & medical': 'A medical emergency abroad',
  'wedding': 'A big family wedding',
  'cities': 'Getting lost in a new city',
  'camino de santiago': 'A day on the Camino de Santiago',
}

function scenarioSuggestions(profile) {
  const labels = [...(profile?.contexts || []), ...(profile?.interests || [])]
  const seen = new Set()
  const out = []
  for (const label of labels) {
    const scene = SCENARIO_SCENES[label.trim().toLowerCase()]
    if (scene && !seen.has(scene)) {
      seen.add(scene)
      out.push(scene)
    }
    if (out.length === 4) break
  }
  if (out.length === 0) return ['A conversation with a friend', 'A small everyday mishap', 'A trip to the market']
  return out
}

function DeckName({ deck }) {
  const [savedName, setSavedName] = useState(deck.name)
  const [renaming, setRenaming] = useState(false)
  const [draft, setDraft] = useState(deck.name)
  const [saving, setSaving] = useState(false)

  const startRename = () => {
    setDraft(savedName)
    setRenaming(true)
  }

  const save = async () => {
    const trimmed = draft.trim()
    if (!trimmed || trimmed === savedName) { setRenaming(false); return }
    setSaving(true)
    try {
      const res = await fetch(`/api/decks/${deck.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      })
      if (!res.ok) throw new Error()
      setSavedName(trimmed)
      setRenaming(false)
    } catch {
      // keep the form open so the user can retry
    } finally {
      setSaving(false)
    }
  }

  if (renaming) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); save() }} className="flex items-center gap-1 flex-1">
        <Input value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus className="rounded-lg h-9" />
        <Button type="submit" size="icon-sm" variant="ghost" disabled={saving} aria-label="Save name">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
        </Button>
        <Button type="button" size="icon-sm" variant="ghost" onClick={() => setRenaming(false)} disabled={saving} aria-label="Cancel">
          <X className="size-4" />
        </Button>
      </form>
    )
  }

  return (
    <button
      type="button"
      onClick={startRename}
      className="group flex items-center gap-1.5 text-left flex-1 min-w-0">
      <h1 className="text-xl font-semibold text-foreground dark:text-white truncate">{savedName}</h1>
      <Pencil className="size-3.5 text-muted-foreground dark:text-white/40 opacity-0 group-hover:opacity-100 shrink-0" />
    </button>
  )
}

// Manual card entry — the same fields the editor uses, starting blank.
// Word is the only required field; everything else is optional so quick
// textbook transcription stays quick.
function AddCardForm({ deckId, onAdded, onCancel }) {
  const [draft, setDraft] = useState({ ...EMPTY_DRAFT, part_of_speech: 'other' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [filling, setFilling] = useState(false)
  // Candidate meanings, only ever populated when the typed word is genuinely
  // ambiguous ("bank"). Picking one fills the form.
  const [senses, setSenses] = useState([])

  const applySense = (sense) => {
    setDraft({
      word: sense.word,
      translation: sense.translation,
      // The model is told to use this vocabulary, but the Select renders
      // nothing for a value outside its options, so anything unexpected
      // lands on "other" rather than blanking the control.
      part_of_speech: POS_OPTIONS.includes(sense.part_of_speech) ? sense.part_of_speech : 'other',
      example: sense.example,
      example_translation: sense.example_translation,
    })
    setSenses([])
  }

  // Hand-typing a card leaves it strictly worse than a generated one — no
  // example sentence, no dialect awareness. This fills the rest of the form
  // from whatever the learner has typed so far, still fully editable.
  const fillIn = async () => {
    const word = draft.word.trim()
    if (!word) { setError('Type the word first — then I can fill in the rest'); return }
    setFilling(true)
    setError('')
    setSenses([])
    try {
      const res = await fetch(`/api/decks/${deckId}/enrich`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ words: [{ word, translation: draft.translation.trim() }] }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to fill this in')
      const filled = data.drafts?.[0]
      if (!filled) throw new Error(`Couldn't work out what "${word}" means — check the spelling.`)
      if (filled.ambiguous && filled.senses.length > 1) {
        setSenses(filled.senses)
      } else {
        applySense(filled.senses[0])
      }
    } catch (err) {
      setError(err.message || 'Failed to fill this in')
    } finally {
      setFilling(false)
    }
  }

  const save = async () => {
    if (!draft.word.trim()) { setError('The Spanish word is required'); return }
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/decks/${deckId}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add card')
      onAdded(data.card)
      // Keep the form open with cleared fields — adding a list of words
      // from a textbook shouldn't need a click between every entry.
      setDraft({ ...EMPTY_DRAFT, part_of_speech: 'other' })
      setSenses([])
    } catch (err) {
      setError(err.message || 'Failed to add card')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); save() }}
      className="border border-primary/30 rounded-xl bg-white shadow-sm p-4 space-y-2">
      <div className="flex gap-2">
        <Input autoFocus value={draft.word} onChange={(e) => setDraft((d) => ({ ...d, word: e.target.value }))} placeholder="Spanish word *" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />
        <Select value={draft.part_of_speech} onValueChange={(v) => setDraft((d) => ({ ...d, part_of_speech: v }))}>
          <SelectTrigger size="sm" className="w-32 rounded-lg bg-white border-slate-300 text-slate-900"><SelectValue /></SelectTrigger>
          <SelectContent>
            {POS_OPTIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <Input value={draft.translation} onChange={(e) => setDraft((d) => ({ ...d, translation: e.target.value }))} placeholder="Translation" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />
      <Input value={draft.example} onChange={(e) => setDraft((d) => ({ ...d, example: e.target.value }))} placeholder="Example sentence (optional)" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />
      <Input value={draft.example_translation} onChange={(e) => setDraft((d) => ({ ...d, example_translation: e.target.value }))} placeholder="Example translation (optional)" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />

      {senses.length > 0 && (
        <div className="rounded-lg bg-slate-50 p-2">
          <p className="text-xs text-slate-600">That word has more than one meaning — which did you mean?</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {senses.map((sense, i) => (
              <button
                key={i}
                type="button"
                onClick={() => applySense(sense)}
                className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 hover:border-primary/40 hover:text-slate-900">
                {sense.word}
                {sense.sense && <span className="text-slate-500"> · {sense.sense}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="submit" size="sm" disabled={saving || filling} className="rounded-lg">
          {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />} Add card
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={fillIn} disabled={saving || filling} className="rounded-lg">
          {filling ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
          {filling ? 'Filling in…' : 'Fill this in'}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel} disabled={saving || filling} className="rounded-lg">
          Done
        </Button>
      </div>
    </form>
  )
}

function CardRow({ card, onSaved, onDeleted, onExplore }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const startEdit = () => {
    setDraft({
      word: card.word || '',
      translation: card.translation || '',
      part_of_speech: card.part_of_speech || 'other',
      example: card.example || '',
      example_translation: card.example_translation || '',
    })
    setError('')
    setEditing(true)
  }

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/cards/${card.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save')
      onSaved(card.id, draft)
      setEditing(false)
    } catch (err) {
      setError(err.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    const res = await fetch(`/api/cards/${card.id}`, { method: 'DELETE' })
    if (res.ok) onDeleted(card.id)
  }

  if (editing) {
    return (
      <div className="border border-primary/30 rounded-xl bg-white shadow-sm p-4 space-y-2">
        <div className="flex gap-2">
          <Input value={draft.word} onChange={(e) => setDraft((d) => ({ ...d, word: e.target.value }))} placeholder="Word" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />
          <Select value={draft.part_of_speech} onValueChange={(v) => setDraft((d) => ({ ...d, part_of_speech: v }))}>
            <SelectTrigger size="sm" className="w-32 rounded-lg bg-white border-slate-300 text-slate-900"><SelectValue /></SelectTrigger>
            <SelectContent>
              {POS_OPTIONS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Input value={draft.translation} onChange={(e) => setDraft((d) => ({ ...d, translation: e.target.value }))} placeholder="Translation" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />
        <Input value={draft.example} onChange={(e) => setDraft((d) => ({ ...d, example: e.target.value }))} placeholder="Example sentence" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />
        <Input value={draft.example_translation} onChange={(e) => setDraft((d) => ({ ...d, example_translation: e.target.value }))} placeholder="Example translation" className="rounded-lg bg-white border-slate-300 text-slate-900 placeholder:text-slate-400" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex gap-2 pt-1">
          <Button size="sm" onClick={save} disabled={saving} className="rounded-lg">
            {saving && <Loader2 className="size-3.5 animate-spin" />} Save
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)} disabled={saving} className="rounded-lg">
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  const mastery = masteryOf(card)

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-4">
      <div className="flex justify-between items-start mb-1">
        <div className="flex items-baseline gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onExplore(card)}
            className="text-lg font-semibold text-slate-900 hover:text-primary hover:underline decoration-dotted underline-offset-4 truncate"
            title="See related words">
            {card.word}
          </button>
          <span className="text-[11px] text-slate-500 italic shrink-0">{card.part_of_speech}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span
            title={`Mastery: ${mastery.label}`}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${mastery.badgeClass}`}>
            <span className={`size-1.5 rounded-full ${mastery.dotClass}`} />
            {mastery.label}
          </span>
          {card.tier && <Badge variant="outline" className={tierInfo(card.tier).badgeClass}>{tierInfo(card.tier).label}</Badge>}
          <Button size="icon-sm" variant="ghost" onClick={() => onExplore(card)} aria-label={`See words related to ${card.word}`} className="text-slate-500 hover:text-slate-900 hover:bg-slate-100">
            <Share2 className="size-3.5" />
          </Button>
          <Button size="icon-sm" variant="ghost" onClick={startEdit} aria-label={`Edit ${card.word}`} className="text-slate-500 hover:text-slate-900 hover:bg-slate-100">
            <Pencil className="size-3.5" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="icon-sm" variant="ghost" aria-label={`Delete ${card.word}`} className="text-slate-500 hover:text-destructive hover:bg-slate-100">
                <Trash2 className="size-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete &ldquo;{card.word}&rdquo;?</AlertDialogTitle>
                <AlertDialogDescription>This removes the card and its review history. This can&apos;t be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={(e) => { e.preventDefault(); remove() }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <div className="text-sm text-slate-500 mb-2">{card.translation}</div>
      <div className="text-sm text-slate-700 border-l-2 border-slate-200 pl-3 italic mb-1">{card.example}</div>
      <div className="text-sm text-slate-500 border-l-2 border-slate-200 pl-3 italic">{card.example_translation}</div>
    </div>
  )
}

export default function DeckDetailClient({ deck, initialCards, dueCount, initialReadings = [], initialImportMode = null }) {
  const router = useRouter()
  const [cards, setCards] = useState(initialCards)
  const [amplifying, setAmplifying] = useState(false)
  const [amplifyError, setAmplifyError] = useState('')
  const [exploreCard, setExploreCard] = useState(null)
  const [exploreRelated, setExploreRelated] = useState(null)
  const [exploreLoading, setExploreLoading] = useState(false)
  const [exploreError, setExploreError] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const [suggestionsError, setSuggestionsError] = useState('')
  const [addingTopic, setAddingTopic] = useState('')
  const [addingCard, setAddingCard] = useState(false)
  // Opens already-open when the learner said how they wanted to fill this deck
  // while creating it — the paste box is the thing they came here for.
  const [importOpen, setImportOpen] = useState(Boolean(initialImportMode))
  const [readings] = useState(initialReadings)
  const [readingPanelOpen, setReadingPanelOpen] = useState(false)
  const [readingScenario, setReadingScenario] = useState('')
  const [readingLength, setReadingLength] = useState('short')
  const [creatingReading, setCreatingReading] = useState(false)
  const [readingError, setReadingError] = useState('')
  // Empty-deck "Fill this deck" panel (title-seeded suggestions). Auto-shows
  // only for decks that start empty; stays open through the first adds.
  // …but not when they arrived to paste something: suggesting words to someone
  // who is holding the text they want is answering a question they didn't ask.
  const [fillOpen, setFillOpen] = useState(initialCards.length === 0 && !initialImportMode)
  const [fillTab, setFillTab] = useState('words')
  const [fillWords, setFillWords] = useState([])
  const [fillTopics, setFillTopics] = useState([])
  const [fillLoading, setFillLoading] = useState(false)
  const [fillError, setFillError] = useState('')
  const [addingAll, setAddingAll] = useState(false)

  const suggestWords = async (topic) => {
    setFillLoading(true)
    setFillError('')
    try {
      const res = await fetch(`/api/decks/${deck.id}/suggest-words`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(topic ? { topic } : {}),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to suggest words')
      setFillWords(data.words || [])
    } catch (err) {
      setFillError(err.message || 'Failed to suggest words')
    } finally {
      setFillLoading(false)
    }
  }

  const suggestFillTopics = async () => {
    setFillLoading(true)
    setFillError('')
    try {
      const res = await fetch(`/api/decks/${deck.id}/suggest-topics`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to suggest topics')
      setFillTopics(data.suggestions || [])
    } catch (err) {
      setFillError(err.message || 'Failed to suggest topics')
    } finally {
      setFillLoading(false)
    }
  }

  const pickFillTopic = (topic) => {
    setFillTab('words')
    setFillWords([])
    suggestWords(topic)
  }

  const addSuggestedWord = async (word) => {
    try {
      const res = await fetch(`/api/decks/${deck.id}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(word),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add')
      setCards((prev) => [...prev, data.card])
      setFillWords((prev) => prev.filter((w) => w.word !== word.word))
    } catch (err) {
      setFillError(err.message || 'Failed to add word')
    }
  }

  const addAllSuggestedWords = async () => {
    setAddingAll(true)
    setFillError('')
    try {
      const res = await fetch(`/api/decks/${deck.id}/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ words: fillWords }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add words')
      setCards((prev) => [...prev, ...data.cards])
      setFillWords([])
      setFillOpen(false)
    } catch (err) {
      setFillError(err.message || 'Failed to add words')
    } finally {
      setAddingAll(false)
    }
  }

  const createReading = async () => {
    setCreatingReading(true)
    setReadingError('')
    try {
      const res = await fetch(`/api/decks/${deck.id}/readings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: readingScenario, length: readingLength }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create reading')
      router.push(`/readings/${data.readingId}`)
    } catch (err) {
      setReadingError(err.message || 'Failed to create reading')
      setCreatingReading(false)
    }
  }

  const handleSaved = (id, draft) => {
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...draft } : c)))
  }
  const handleDeleted = (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id))
  }

  const fetchRelated = async (card) => {
    setExploreLoading(true)
    setExploreError('')
    try {
      const res = await fetch(`/api/cards/${card.id}/related`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate related words')
      setExploreRelated(data.related)
      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, related_words: data.related } : c)))
    } catch (err) {
      setExploreError(err.message || 'Failed to generate related words')
    } finally {
      setExploreLoading(false)
    }
  }

  const openExplore = (card) => {
    setExploreCard(card)
    setExploreError('')
    if (card.related_words) {
      setExploreRelated(card.related_words)
    } else {
      setExploreRelated(null)
      fetchRelated(card)
    }
  }

  const amplifyDeck = async () => {
    setAmplifying(true)
    setAmplifyError('')
    try {
      const res = await fetch(`/api/decks/${deck.id}/amplify`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add related words')
      if (data.cards.length === 0) {
        setAmplifyError("Couldn't generate any new related words right now — try again in a moment.")
      } else {
        setCards((prev) => [...prev, ...data.cards])
      }
    } catch (err) {
      setAmplifyError(err.message || 'Failed to add related words')
    } finally {
      setAmplifying(false)
    }
  }

  const fetchSuggestions = async () => {
    setSuggestionsLoading(true)
    setSuggestionsError('')
    try {
      const res = await fetch(`/api/decks/${deck.id}/suggest-topics`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to generate suggestions')
      setSuggestions(data.suggestions)
    } catch (err) {
      setSuggestionsError(err.message || 'Failed to generate suggestions')
    } finally {
      setSuggestionsLoading(false)
    }
  }

  const addSuggestedTopic = async (topic) => {
    setAddingTopic(topic)
    setAmplifyError('')
    try {
      const res = await fetch(`/api/decks/${deck.id}/amplify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add words for that topic')
      setCards((prev) => [...prev, ...data.cards])
      setSuggestions((prev) => prev.filter((s) => s.topic !== topic))
    } catch (err) {
      setAmplifyError(err.message || 'Failed to add words for that topic')
    } finally {
      setAddingTopic('')
    }
  }

  return (
    <div className="min-h-screen bg-muted/40 dark:bg-[#0f1442] p-4 sm:p-6">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <LogoLink />
          <Link href="/decks" className="inline-flex items-center gap-1 text-sm text-muted-foreground dark:text-white/60 hover:text-foreground dark:hover:text-white">
            <ArrowLeft className="size-3.5" /> Back to decks
          </Link>
        </div>

        <div className="mb-3 flex items-center gap-2">
          <DeckName deck={deck} />
          {dueCount > 0 && (
            <Button asChild className="rounded-xl shrink-0">
              <Link href={`/review/${deck.id}`}>Review {dueCount} now</Link>
            </Button>
          )}
        </div>

        <div className={`flex flex-wrap gap-2 ${amplifyError ? 'mb-1' : 'mb-6'}`}>
          {/* Amplify extends an existing set, so it's meaningless until there's
              at least one card. */}
          {cards.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={amplifyDeck}
              disabled={amplifying}
              className="rounded-xl">
              {amplifying ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
              {amplifying ? 'Adding related words...' : 'Amplify deck'}
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAddingCard(true)}
            disabled={addingCard}
            className="rounded-xl">
            <Plus className="size-3.5" /> Add card
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setImportOpen((o) => !o)}
            className="rounded-xl">
            <ClipboardPaste className="size-3.5" /> Import words
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setReadingPanelOpen((o) => !o)}
            disabled={cards.length === 0}
            className="rounded-xl">
            <BookOpen className="size-3.5" /> Create a reading
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            disabled={cards.length === 0}
            className="rounded-xl">
            <Link href={`/translate/${deck.id}`}><Languages className="size-3.5" /> Translate practice</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            disabled={cards.length === 0}
            className="rounded-xl">
            <Link href={`/lab/${deck.id}`}><FlaskConical className="size-3.5" /> Grammar Lab</Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportDeckPdf(deck.name, cards)}
            disabled={cards.length === 0}
            className="rounded-xl">
            <Download className="size-3.5" /> Download PDF
          </Button>
        </div>
        {amplifyError && <p className="text-sm text-red-500 mb-6">{amplifyError}</p>}
        {amplifying && <div className="mb-6"><GenerationProgress message="Adding related words…" /></div>}

        {readingPanelOpen && (
          <div className="mb-6 rounded-2xl border border-primary/30 p-4 space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">Turn this deck into a reading</p>
              <p className="text-xs text-muted-foreground">A short Spanish story using your words in context — with tap-to-reveal translation and audio.</p>
            </div>
            <textarea
              value={readingScenario}
              onChange={(e) => setReadingScenario(e.target.value)}
              placeholder="Set the scene (optional): a day at the market, a job interview, a chat with your abuela..."
              rows={2}
              className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <div className="flex flex-wrap gap-1.5">
              {scenarioSuggestions(deck.profile).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setReadingScenario(s)}
                  className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground">
                  {s}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={readingLength} onValueChange={setReadingLength}>
                <SelectTrigger size="sm" className="w-32 rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" onClick={createReading} disabled={creatingReading} className="rounded-lg">
                {creatingReading ? <Loader2 className="size-3.5 animate-spin" /> : <BookOpen className="size-3.5" />}
                {creatingReading ? 'Writing your story...' : 'Generate reading'}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setReadingPanelOpen(false)} disabled={creatingReading} className="rounded-lg">
                Cancel
              </Button>
            </div>
            {readingError && <p className="text-sm text-red-500">{readingError}</p>}
          </div>
        )}

        {readings.length > 0 && (
          <div className="mb-6">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2">Readings</p>
            <div className="space-y-2">
              {readings.map((r) => (
                <Link
                  key={r.id}
                  href={`/readings/${r.id}`}
                  className="flex items-center gap-2 rounded-xl border border-border p-3 text-sm text-foreground hover:border-primary/40 hover:bg-muted/50">
                  <BookOpen className="size-4 shrink-0 text-primary" />
                  <span className="truncate font-medium">{r.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {importOpen && (
          <ImportWordsPanel
            deckId={deck.id}
            initialMode={initialImportMode || 'list'}
            onAdded={(added) => setCards((prev) => [...prev, ...added])}
            onClose={() => setImportOpen(false)}
          />
        )}

        {addingCard && (
          <div className="mb-3">
            <AddCardForm
              deckId={deck.id}
              onAdded={(card) => setCards((prev) => [...prev, card])}
              onCancel={() => setAddingCard(false)}
            />
          </div>
        )}

        {/* Title-seeded suggestions to fill an empty deck. Rendered
            independently of the empty state so it survives adding the first
            word — you can keep adding the rest of the suggestions. */}
        {fillOpen && (
          <div className="mb-4 rounded-2xl border border-primary/30 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground">Fill this deck from &ldquo;{deck.name}&rdquo;</p>
              <Button size="icon-sm" variant="ghost" onClick={() => setFillOpen(false)} aria-label="Close" className="text-muted-foreground">
                <X className="size-4" />
              </Button>
            </div>

            <div className="mb-3 inline-flex rounded-lg bg-muted p-0.5 text-sm">
              {['words', 'topics'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFillTab(t)}
                  className={`rounded-md px-3 py-1 capitalize ${fillTab === t ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
                  {t === 'words' ? 'Suggested words' : 'Suggested topics'}
                </button>
              ))}
            </div>

            {fillTab === 'words' ? (
              fillLoading ? (
                <GenerationProgress message="Finding words for this deck…" />
              ) : fillWords.length === 0 ? (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Generate a starter set of words for this deck.</p>
                  <Button size="sm" onClick={() => suggestWords()} className="rounded-lg">
                    <Sparkles className="size-3.5" /> Suggest words
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">Tap a word to add it, or add them all.</p>
                    <Button size="sm" onClick={addAllSuggestedWords} disabled={addingAll} className="rounded-lg">
                      {addingAll ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                      Add all {fillWords.length}
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {fillWords.map((w) => (
                      <button
                        key={w.word}
                        type="button"
                        onClick={() => addSuggestedWord(w)}
                        className="flex w-full items-center gap-2 rounded-xl border border-border p-3 text-left hover:border-primary/40 hover:bg-muted/50">
                        <Plus className="size-4 shrink-0 text-primary" />
                        <span className="min-w-0">
                          <span className="font-medium text-foreground">{w.word}</span>
                          <span className="text-muted-foreground"> — {w.translation}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            ) : fillTopics.length === 0 ? (
              <div>
                <p className="text-xs text-muted-foreground mb-2">Pick a focus within this deck&apos;s theme.</p>
                <Button size="sm" onClick={suggestFillTopics} disabled={fillLoading} className="rounded-lg">
                  {fillLoading ? <Loader2 className="size-3.5 animate-spin" /> : <Lightbulb className="size-3.5" />}
                  {fillLoading ? 'Thinking of topics...' : 'Suggest topics'}
                </Button>
              </div>
            ) : (
              <div>
                <p className="text-xs text-muted-foreground mb-2">Tap a topic to get words focused on it.</p>
                <SuggestionsList suggestions={fillTopics} onSelect={pickFillTopic} />
              </div>
            )}

            {fillError && <p className="mt-2 text-sm text-red-500">{fillError}</p>}
          </div>
        )}

        {cards.length === 0 && !addingCard ? (
          <div className="rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm p-8 text-center">
            <p className="text-slate-900 font-medium mb-1">This deck is empty</p>
            <p className="text-sm text-slate-500 mb-4">Add your own vocabulary, or start from AI suggestions based on the title.</p>
            <Button onClick={() => setAddingCard(true)} className="rounded-xl">
              <Plus className="size-4" /> Add your first card
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {cards.map((card) => (
              <CardRow key={card.id} card={card} onSaved={handleSaved} onDeleted={handleDeleted} onExplore={openExplore} />
            ))}
          </div>
        )}

        {cards.length > 0 && (
          <div className="mt-6 pt-6 border-t border-border">
            {suggestions.length > 0 ? (
              <>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Suggested next topics</p>
                <SuggestionsList suggestions={suggestions} onSelect={addSuggestedTopic} />
                {addingTopic && (
                  <div className="mt-3">
                    <GenerationProgress message={`Adding words for “${addingTopic}”…`} />
                  </div>
                )}
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={fetchSuggestions}
                disabled={suggestionsLoading}
                className="rounded-xl">
                {suggestionsLoading ? <Loader2 className="size-3.5 animate-spin" /> : <Lightbulb className="size-3.5" />}
                {suggestionsLoading ? 'Thinking of ideas...' : 'Suggest topics'}
              </Button>
            )}
            {suggestionsError && <p className="mt-2 text-sm text-red-500">{suggestionsError}</p>}
          </div>
        )}
      </div>

      {exploreCard && (
        <WordCloud
          card={exploreCard}
          related={exploreRelated}
          loading={exploreLoading}
          error={exploreError}
          onClose={() => setExploreCard(null)}
          onRetry={() => fetchRelated(exploreCard)}
        />
      )}
    </div>
  )
}
