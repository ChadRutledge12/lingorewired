import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { LogoLink } from '@/components/Logo'
import { conjugate, PERSONS, PERSON_LABELS, TENSES } from '@/lib/conjugate'
import { GUIDE, TENSE_INFO } from '@/lib/grammarGuide'
import { splitAtForm } from '@/lib/labSentences'
import { safeDeckId } from '@/lib/guideLinks'

export async function generateMetadata({ params }) {
  const { tense } = await params
  return { title: `${TENSE_INFO[tense]?.label || 'Guide'} · Grammar guide` }
}

function List({ heading, items }) {
  if (!items?.length) return null
  return (
    <section className="border-t border-border py-4">
      <h2 className="mb-2 font-medium">{heading}</h2>
      <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </section>
  )
}

function ModelTable({ table, tense }) {
  return (
    <div className="mb-4">
      <h3 className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">{table.caption}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium"><span className="sr-only">Person</span></th>
              {table.verbs.map((v) => (
                <th key={v} scope="col" className="py-2 pr-4 font-medium">{v}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERSONS.map((p) => (
              <tr key={p} className="border-t border-border">
                <th scope="row" className="py-2 pr-4 text-left font-normal text-muted-foreground whitespace-nowrap">
                  {PERSON_LABELS[p]}
                </th>
                {table.verbs.map((v) => (
                  <td key={v} className="py-2 pr-4 whitespace-nowrap">{conjugate(v, tense)?.[p]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default async function TenseGuide({ params, searchParams }) {
  const { tense } = await params
  if (!TENSES.includes(tense) || !GUIDE[tense]) notFound()
  const deck = safeDeckId((await searchParams).deck)
  const g = GUIDE[tense]
  const idx = TENSES.indexOf(tense)
  const qs = deck ? `?deck=${deck}` : ''

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <LogoLink />
          <Link
            href={`/lab/guide${qs}`}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> All tenses
          </Link>
        </div>

        <h1 className="text-2xl font-semibold">{g.title}</h1>
        <p className="mb-6 text-sm text-muted-foreground">{g.summary}</p>

        <List heading="When to use it" items={g.uses} />
        <List heading="How to form it" items={g.formation} />

        <section className="border-t border-border py-4">
          <h2 className="mb-3 font-medium">Model verbs</h2>
          {g.tables.map((t) => (
            <ModelTable key={t.caption} table={t} tense={tense} />
          ))}
        </section>

        <List heading="Watch out for" items={g.watch} />
        <List heading="Regional differences" items={g.regional} />

        <section className="border-t border-border py-4">
          <h2 className="mb-2 font-medium">Examples</h2>
          <ul>
            {g.examples.map((ex) => {
              const parts = splitAtForm(ex.es, conjugate(ex.v, tense)[ex.p])
              return (
                <li key={ex.es} className="border-t border-border py-2 first:border-t-0">
                  <p>
                    {parts ? (
                      <>
                        {parts[0]}
                        <strong className="font-semibold">{parts[1]}</strong>
                        {parts[2]}
                      </>
                    ) : (
                      ex.es
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">{ex.en}</p>
                </li>
              )
            })}
          </ul>
        </section>

        <nav className="flex justify-between gap-4 border-t border-border pt-4 text-sm">
          {idx > 0 ? (
            <Link href={`/lab/guide/${TENSES[idx - 1]}${qs}`} className="hover:text-primary">
              ← {TENSE_INFO[TENSES[idx - 1]].label}
            </Link>
          ) : <span />}
          {idx < TENSES.length - 1 ? (
            <Link href={`/lab/guide/${TENSES[idx + 1]}${qs}`} className="hover:text-primary">
              {TENSE_INFO[TENSES[idx + 1]].label} →
            </Link>
          ) : <span />}
        </nav>
      </div>
    </div>
  )
}
