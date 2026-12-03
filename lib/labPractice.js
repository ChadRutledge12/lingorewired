// Pure helpers for Verb Lab practice. Items are built from sentences that are
// already cached on the cards, so practising costs no API calls.

import { splitAtForm } from './labSentences.js'

export function buildItems(verbs, sentences, tenses, persons) {
  const items = []
  for (const verb of verbs) {
    for (const tense of tenses) {
      for (const s of sentences[verb.id]?.[tense] || []) {
        if (!persons.includes(s.person)) continue
        const parts = splitAtForm(s.es, s.form)
        if (!parts) continue
        items.push({
          key: `${verb.id}:${tense}:${s.person}`,
          verb: verb.word,
          gloss: verb.translation,
          tense,
          person: s.person,
          form: s.form,
          es: s.es,
          en: s.en,
          before: parts[0],
          after: parts[2],
        })
      }
    }
  }
  return items
}

export function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const stripAccents = (s) => s.normalize('NFD').replace(/\p{M}/gu, '')
const clean = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ')

// 'accent' = right letters, wrong or missing accent: close, but an accent can
// change the meaning (habló / hablo), so it is not marked fully correct.
export function gradeBlank(answer, form) {
  const a = clean(answer)
  if (!a) return 'wrong'
  if (a === clean(form)) return 'correct'
  if (stripAccents(a) === stripAccents(clean(form))) return 'accent'
  return 'wrong'
}

// Translation can be phrased many ways, so only the target verb form is
// checked automatically; the learner compares the rest to the model answer.
export function gradeTranslation(answer, item) {
  const usedForm = !!splitAtForm(answer, item.form)
  const sameAsModel =
    stripAccents(clean(answer).replace(/[.,;:!?¡¿]/g, '')) ===
    stripAccents(clean(item.es).replace(/[.,;:!?¡¿]/g, ''))
  return { usedForm, sameAsModel }
}
