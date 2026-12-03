'use client'

import { useMemo, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PERSON_LABELS } from '@/lib/conjugate'
import { TENSE_INFO } from '@/lib/grammarGuide'
import { buildItems, shuffle, gradeBlank, gradeTranslation } from '@/lib/labPractice'

const MODES = [
  { id: 'blank', label: 'Fill in the blank' },
  { id: 'translate', label: 'Translate' },
]

function Card({ item, mode, onDone }) {
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState(null)

  const check = (e) => {
    e.preventDefault()
    if (result) return
    if (mode === 'blank') {
      setResult({ grade: gradeBlank(answer, item.form) })
    } else {
      const t = gradeTranslation(answer, item)
      setResult({ grade: t.sameAsModel || t.usedForm ? 'correct' : 'wrong', ...t })
    }
  }

  const label = TENSE_INFO[item.tense].label
  const inputId = `practice-${item.key}`

  return (
    <form onSubmit={check} className="border-t border-border pt-4">
      <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
        {item.verb} · {label} · {PERSON_LABELS[item.person]}
      </p>

      {mode === 'blank' ? (
        <>
          <p className="mb-1 text-foreground">
            {item.before}
            <span className="inline-block min-w-16 border-b-2 border-border-strong align-baseline" aria-label="blank">
              {result ? <strong className="px-1 font-semibold">{item.form}</strong> : <span aria-hidden> </span>}
            </span>
            {item.after}
          </p>
          <p className="mb-3 text-sm text-muted-foreground">{item.en}</p>
        </>
      ) : (
        <>
          <p className="mb-1 text-foreground">{item.en}</p>
          <p className="mb-3 text-sm text-muted-foreground">
            Translate into Spanish using {item.verb} ({label.toLowerCase()}, {PERSON_LABELS[item.person]}).
          </p>
        </>
      )}

      <label htmlFor={inputId} className="sr-only">Your answer</label>
      <div className="flex gap-2">
        <Input
          id={inputId}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={!!result}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={mode === 'blank' ? 'Type the missing verb' : 'Type the sentence in Spanish'}
          className="rounded-md"
        />
        {!result && <Button type="submit" className="rounded-md" disabled={!answer.trim()}>Check</Button>}
      </div>

      {result && (
        <div className="mt-3" role="status">
          {mode === 'blank' ? (
            <p className={result.grade === 'wrong' ? 'text-destructive' : 'text-foreground'}>
              {result.grade === 'correct' && 'Correct.'}
              {result.grade === 'accent' && `Close. Check the accent: ${item.form}.`}
              {result.grade === 'wrong' && `Not quite. The answer is ${item.form}.`}
            </p>
          ) : (
            <>
              <p className={result.usedForm ? 'text-foreground' : 'text-destructive'}>
                {result.usedForm ? `You used ${item.form} correctly.` : `The target form was ${item.form}.`}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">Model answer: {item.es}</p>
            </>
          )}
          <Button type="button" variant="outline" size="sm" className="mt-3 rounded-md" onClick={() => onDone(result.grade)}>
            Next
          </Button>
        </div>
      )}
    </form>
  )
}

export default function PracticeClient({ verbs, sentences, tenses, persons, status, onLoad }) {
  const [mode, setMode] = useState('blank')
  // Bumping the round re-deals the deck from whatever sentences exist now.
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [tally, setTally] = useState({ right: 0, total: 0 })

  // personsFor() returns a fresh array every render; keying on strings stops
  // the deck re-shuffling while the learner types.
  const tenseKey = tenses.join()
  const personKey = persons.join()
  const dealKey = `${round}:${mode}`
  const items = useMemo(
    () => (dealKey ? shuffle(buildItems(verbs, sentences, tenseKey.split(','), personKey.split(','))) : []),
    [verbs, sentences, tenseKey, personKey, dealKey],
  )

  const missing = verbs.flatMap((v) =>
    tenses.filter((t) => !persons.every((p) => sentences[v.id]?.[t]?.some((x) => x.person === p))).map((t) => [v, t]),
  )
  const writing = missing.some(([v, t]) => status[v.id]?.[t]?.loading)
  const error = missing.map(([v, t]) => status[v.id]?.[t]?.error).find(Boolean)

  const writeMissing = async () => {
    for (const [v, t] of missing) await onLoad(v, t)
    setRound((r) => r + 1)
    setIndex(0)
  }

  const restart = () => {
    setRound((r) => r + 1)
    setIndex(0)
    setTally({ right: 0, total: 0 })
  }

  const item = items[index]

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Practice type">
        {MODES.map((m) => (
          <Button
            key={m.id}
            type="button"
            size="sm"
            variant={mode === m.id ? 'default' : 'outline'}
            aria-pressed={mode === m.id}
            className="rounded-md"
            onClick={() => { setMode(m.id); setIndex(0); setTally({ right: 0, total: 0 }) }}>
            {m.label}
          </Button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="border-t border-border py-6">
          <p className="font-medium">No sentences to practise yet</p>
          <p className="mb-4 text-sm text-muted-foreground">
            Practice uses sentences that have been written for your verbs in the selected tenses.
          </p>
        </div>
      ) : item ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground tabular-nums">
            {index + 1} of {items.length} · {tally.right} correct
          </p>
          <Card
            key={`${round}:${mode}:${item.key}`}
            item={item}
            mode={mode}
            onDone={(grade) => {
              setTally((t) => ({ right: t.right + (grade === 'correct' ? 1 : 0), total: t.total + 1 }))
              setIndex((i) => i + 1)
            }}
          />
        </>
      ) : (
        <div className="border-t border-border py-6">
          <p className="font-medium tabular-nums">Done: {tally.right} of {tally.total} correct</p>
          <Button type="button" variant="outline" className="mt-3 rounded-md" onClick={restart}>Practise again</Button>
        </div>
      )}

      {missing.length > 0 && (
        <div className="mt-6 border-t border-border pt-4">
          <p className="mb-2 text-sm text-muted-foreground">
            {missing.length} verb and tense {missing.length === 1 ? 'combination has' : 'combinations have'} no sentences yet.
            Writing them is quick and each set is saved for next time.
          </p>
          <Button type="button" variant="outline" size="sm" className="rounded-md" disabled={writing} onClick={writeMissing}>
            {writing && <Loader2 className="size-3.5 animate-spin" />}
            {writing ? 'Writing sentences…' : 'Write the missing sentences'}
          </Button>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        </div>
      )}
    </div>
  )
}
