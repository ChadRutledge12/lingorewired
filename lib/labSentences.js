// Checks Claude's Grammar Lab sentences against the conjugation engine.
//
// The model is told the exact verb form to use, but an LLM can still
// misconjugate or quietly swap the form, and a grammar tool can't ship that.
// So nothing is kept unless the form it claims matches the engine AND appears
// in the sentence. Pure and import-free (beyond the engine) so it is testable.

import { conjugate, PERSONS } from './conjugate.js'

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Whole-word match, so "como" does not match inside "cómo" or "comoda".
function formPattern(form) {
  return new RegExp(`(?<![\\p{L}])${escapeRegExp(form)}(?![\\p{L}])`, 'iu')
}

// [before, match, after], or null if the form isn't in the sentence.
export function splitAtForm(es, form) {
  const m = formPattern(form).exec(es)
  if (!m) return null
  return [es.slice(0, m.index), m[0], es.slice(m.index + m[0].length)]
}

export function validateSentences(raw, verb, tense, persons = PERSONS) {
  const forms = conjugate(verb, tense)
  if (!forms || !Array.isArray(raw)) return []

  const byPerson = new Map()
  for (const item of raw) {
    const person = item?.person
    if (!persons.includes(person) || byPerson.has(person)) continue
    const es = typeof item.es === 'string' ? item.es.trim() : ''
    const en = typeof item.en === 'string' ? item.en.trim() : ''
    if (!es || !en) continue
    // The engine's form is the truth; the model's claim must agree with it.
    if (String(item.form || '').trim().toLowerCase() !== forms[person].toLowerCase()) continue
    if (!splitAtForm(es, forms[person])) continue
    byPerson.set(person, { person, form: forms[person], es, en })
  }
  return persons.filter((p) => byPerson.has(p)).map((p) => byPerson.get(p))
}
