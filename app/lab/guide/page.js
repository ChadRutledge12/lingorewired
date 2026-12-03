import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { LogoLink } from '@/components/Logo'
import { GENERAL, TENSE_INFO, TENSE_GROUPS } from '@/lib/grammarGuide'
import { safeDeckId } from '@/lib/guideLinks'

export const metadata = { title: 'Grammar guide · LingoRewired' }

export default async function GuideIndex({ searchParams }) {
  const deck = safeDeckId((await searchParams).deck)
  const qs = deck ? `?deck=${deck}` : ''

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <LogoLink />
          <Link
            href={deck ? `/lab/${deck}` : '/decks'}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> {deck ? 'Back to the Grammar Lab' : 'Back to decks'}
          </Link>
        </div>

        <h1 className="text-2xl font-semibold">Grammar guide</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          What each tense is for, how to form it, and the rules that apply across all of them. Every example has an English translation.
        </p>

        <h2 className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Tenses</h2>
        {TENSE_GROUPS.map((g) => (
          <div key={g.label} className="mb-6">
            <h3 className="mb-1 text-sm font-medium">{g.label}</h3>
            <ul>
              {g.tenses.map((t) => (
                <li key={t} className="border-t border-border first:border-t-0">
                  <Link href={`/lab/guide/${t}${qs}`} className="block py-3 hover:text-primary">
                    <span className="font-medium">{TENSE_INFO[t].label}</span>
                    <span className="block text-sm text-muted-foreground">{TENSE_INFO[t].blurb}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <h2 className="mb-2 mt-10 text-xs uppercase tracking-wider text-muted-foreground">General rules</h2>
        {GENERAL.map((s) => (
          <section key={s.heading} className="border-t border-border py-4">
            <h3 className="mb-2 font-medium">{s.heading}</h3>
            {s.body.map((para) => (
              <p key={para} className="mb-2 text-sm leading-relaxed text-foreground">{para}</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
