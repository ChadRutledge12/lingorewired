'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { LogoLink } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { conjugate, personsFor, PERSON_LABELS, TENSES } from '@/lib/conjugate'
import { splitAtForm } from '@/lib/labSentences'

const TENSE_LABELS = {
  present: 'Present',
  preterite: 'Preterite',
  imperfect: 'Imperfect',
  future: 'Future',
  conditional: 'Conditional',
}

function Toggle({ pressed, onClick, children }) {
  return (
    <Button
      type="button"
      size="sm"
      variant={pressed ? 'default' : 'outline'}
      aria-pressed={pressed}
      onClick={onClick}
      className="rounded-md">
      {children}
    </Button>
  )
}

function Sentences({ tense, sentences, persons }) {
  const shown = sentences.filter((x) => persons.includes(x.person))
  return (
    <div className="mt-4">
      <h3 className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">{TENSE_LABELS[tense]}</h3>
      <ul>
        {shown.map((x) => {
          const parts = splitAtForm(x.es, x.form)
          return (
            <li key={x.person} className="border-t border-border py-2 first:border-t-0">
              <p className="text-foreground">
                {parts ? (
                  <>
                    {parts[0]}
                    <strong className="font-semibold">{parts[1]}</strong>
                    {parts[2]}
                  </>
                ) : (
                  x.es
                )}
              </p>
              <p className="text-sm text-muted-foreground">{x.en}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function VerbTable({ verb, tenses, persons, sentences, status, onLoad }) {
  const missing = tenses.filter((t) => !sentences?.[t]?.length)
  return (
    <section className="py-6 border-t border-border">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h2 className="text-xl font-semibold text-foreground">{verb.word}</h2>
        <p className="text-sm text-muted-foreground">{verb.translation}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium"><span className="sr-only">Person</span></th>
              {tenses.map((t) => (
                <th key={t} scope="col" className="py-2 pr-4 font-medium">{TENSE_LABELS[t]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {persons.map((p) => (
              <tr key={p} className="border-t border-border">
                <th scope="row" className="py-2 pr-4 text-left font-normal text-muted-foreground whitespace-nowrap">
                  {PERSON_LABELS[p]}
                </th>
                {tenses.map((t) => (
                  <td key={t} className="py-2 pr-4 text-foreground whitespace-nowrap">
                    {conjugate(verb.word, t)?.[p]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tenses.map((t) =>
        sentences?.[t]?.length ? <Sentences key={t} tense={t} sentences={sentences[t]} persons={persons} /> : null,
      )}

      {missing.length > 0 && (
        <div className="mt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={status.loading}
            onClick={() => onLoad(verb, missing)}
            className="rounded-md">
            {status.loading && <Loader2 className="size-3.5 animate-spin" />}
            {status.loading ? 'Writing sentences…' : `Show ${verb.word} in a sentence`}
          </Button>
          {status.error && <p className="mt-2 text-sm text-destructive">{status.error}</p>}
        </div>
      )}
    </section>
  )
}

export default function LabClient({ deckId, deckName, verbs }) {
  const [tenses, setTenses] = useState(['present'])
  const [vos, setVos] = useState(false)
  const [vosotros, setVosotros] = useState(false)
  // Seeded from the server's cache; grows as sentences are generated.
  const [sentences, setSentences] = useState(() =>
    Object.fromEntries(verbs.map((v) => [v.id, v.lab_sentences || {}])),
  )
  const [status, setStatus] = useState({})

  const loadSentences = async (verb, missing) => {
    setStatus((cur) => ({ ...cur, [verb.id]: { loading: true } }))
    const results = await Promise.all(
      missing.map(async (tense) => {
        try {
          const res = await fetch(`/api/cards/${verb.id}/lab-sentences`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tense }),
          })
          const data = await res.json().catch(() => ({}))
          if (!res.ok) return { tense, error: data.error || 'Something went wrong' }
          return { tense, sentences: data.sentences }
        } catch {
          return { tense, error: 'Could not reach the server. Check your connection and try again.' }
        }
      }),
    )
    setSentences((cur) => ({
      ...cur,
      [verb.id]: {
        ...cur[verb.id],
        ...Object.fromEntries(results.filter((r) => r.sentences).map((r) => [r.tense, r.sentences])),
      },
    }))
    setStatus((cur) => ({ ...cur, [verb.id]: { error: results.find((r) => r.error)?.error } }))
  }

  // Keep tense columns in canonical order regardless of click order.
  const toggleTense = (t) =>
    setTenses((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : TENSES.filter((x) => x === t || cur.includes(x))))

  const persons = personsFor({ vos, vosotros })

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <LogoLink />
          <Link href={`/decks/${deckId}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Back to {deckName}
          </Link>
        </div>

        <h1 className="text-2xl font-semibold">Grammar Lab</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          The verbs in {deckName}, conjugated. Pick the tenses you want to see.
        </p>

        <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Tenses</div>
        <div className="mb-4 flex flex-wrap gap-2">
          {TENSES.map((t) => (
            <Toggle key={t} pressed={tenses.includes(t)} onClick={() => toggleTense(t)}>
              {TENSE_LABELS[t]}
            </Toggle>
          ))}
        </div>

        <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Also show</div>
        <div className="mb-6 flex flex-wrap gap-2">
          <Toggle pressed={vos} onClick={() => setVos((v) => !v)}>vos</Toggle>
          <Toggle pressed={vosotros} onClick={() => setVosotros((v) => !v)}>vosotros</Toggle>
        </div>

        {verbs.length === 0 ? (
          <div className="border-t border-border py-8">
            <p className="font-medium">No verbs in this deck yet</p>
            <p className="mb-4 text-sm text-muted-foreground">
              The Lab conjugates cards marked as verbs. Add some verbs, then come back.
            </p>
            <Button asChild variant="outline" className="rounded-md">
              <Link href={`/decks/${deckId}`}>Back to the deck</Link>
            </Button>
          </div>
        ) : tenses.length === 0 ? (
          <p className="border-t border-border py-8 text-sm text-muted-foreground">Choose at least one tense.</p>
        ) : (
          verbs.map((v) => (
            <VerbTable
              key={v.id}
              verb={v}
              tenses={tenses}
              persons={persons}
              sentences={sentences[v.id]}
              status={status[v.id] || {}}
              onLoad={loadSentences}
            />
          ))
        )}
      </div>
    </div>
  )
}
