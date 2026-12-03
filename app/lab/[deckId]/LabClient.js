'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { LogoLink } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { conjugate, personsFor, PERSON_LABELS, TENSES } from '@/lib/conjugate'
import { splitAtForm } from '@/lib/labSentences'
import { TENSE_INFO, TENSE_GROUPS } from '@/lib/grammarGuide'
import PracticeClient from './PracticeClient'

const label = (t) => TENSE_INFO[t].label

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
  return (
    <ul>
      {sentences.map((x) => {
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
  )
}

function VerbTable({ verb, tenses, persons, sentences, status, onLoad }) {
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
                <th key={t} scope="col" className="py-2 pr-4 font-medium whitespace-nowrap">{label(t)}</th>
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

      {tenses.map((t) => {
        const have = (sentences?.[t] || []).filter((x) => persons.includes(x.person))
        const complete = persons.every((p) => have.some((x) => x.person === p))
        const st = status[t] || {}
        return (
          <div key={t} className="mt-4">
            <h3 className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">{label(t)}</h3>
            {have.length > 0 && <Sentences tense={t} sentences={have} persons={persons} />}
            {!complete && (
              <div className={have.length ? 'mt-2' : ''}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={st.loading}
                  onClick={() => onLoad(verb, t)}
                  className="rounded-md">
                  {st.loading && <Loader2 className="size-3.5 animate-spin" />}
                  {st.loading
                    ? 'Writing sentences…'
                    : have.length
                      ? 'Add sentences for the other persons'
                      : `Show ${verb.word} in a sentence`}
                </Button>
                {st.error && <p className="mt-2 text-sm text-destructive">{st.error}</p>}
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}

export default function LabClient({ deckId, deckName, verbs }) {
  const [tenses, setTenses] = useState(['present'])
  const [vos, setVos] = useState(false)
  const [vosotros, setVosotros] = useState(false)
  const [view, setView] = useState('tables')
  // Seeded from the server's cache; grows as sentences are generated.
  const [sentences, setSentences] = useState(() =>
    Object.fromEntries(verbs.map((v) => [v.id, v.lab_sentences || {}])),
  )
  const [status, setStatus] = useState({})
  const persons = personsFor({ vos, vosotros })

  const loadSentences = async (verb, tense) => {
    const setTenseStatus = (value) =>
      setStatus((cur) => ({ ...cur, [verb.id]: { ...cur[verb.id], [tense]: value } }))
    setTenseStatus({ loading: true })
    try {
      const res = await fetch(`/api/cards/${verb.id}/lab-sentences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tense, persons }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setTenseStatus({ error: data.error || 'Something went wrong' })
        return
      }
      setSentences((cur) => ({ ...cur, [verb.id]: { ...cur[verb.id], [tense]: data.sentences } }))
      setTenseStatus({})
    } catch {
      setTenseStatus({ error: 'Could not reach the server. Check your connection and try again.' })
    }
  }

  // Keep tense columns in canonical order regardless of click order.
  const toggleTense = (t) =>
    setTenses((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : TENSES.filter((x) => x === t || cur.includes(x))))

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <LogoLink />
          <Link href={`/decks/${deckId}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Back to {deckName}
          </Link>
        </div>

        <h1 className="text-2xl font-semibold">Verb Lab</h1>
        <p className="mb-2 text-sm text-muted-foreground">
          The verbs in {deckName}. Pick the tenses, then study the tables or practise in full sentences.
        </p>
        <Link href={`/lab/guide?deck=${deckId}`} className="mb-6 inline-block text-sm text-primary underline-offset-4 hover:underline">
          Read the grammar guide
        </Link>

        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="View">
          <Toggle pressed={view === 'tables'} onClick={() => setView('tables')}>Tables</Toggle>
          <Toggle pressed={view === 'practice'} onClick={() => setView('practice')}>Practice</Toggle>
        </div>

        {TENSE_GROUPS.map((g) => (
          <div key={g.label} className="mb-4">
            <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">{g.label}</div>
            <div className="flex flex-wrap gap-x-3 gap-y-3">
              {g.tenses.map((t) => (
                <div key={t} className="flex flex-col items-start gap-1">
                  <Toggle pressed={tenses.includes(t)} onClick={() => toggleTense(t)}>
                    {label(t)}
                  </Toggle>
                  <Link
                    href={`/lab/guide/${t}?deck=${deckId}`}
                    aria-label={`Grammar guide: ${label(t)}`}
                    className="px-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    Guide
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}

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
        ) : view === 'practice' ? (
          <PracticeClient
            verbs={verbs}
            sentences={sentences}
            tenses={tenses}
            persons={persons}
            status={status}
            onLoad={loadSentences}
          />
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
