import { conjugate, PERSONS, PERSON_LABELS } from './conjugate.js'
import { dialectGuidance, registerGuidance } from './wordGeneration'
import { notesGuidance } from './learningProfile'

// What each tense is for, so the example sentence carries a cue that makes
// the tense the natural (not just a grammatical) choice.
const TENSE_GUIDE = {
  present: 'Present: habits, facts, and what is happening now. Include a cue like "todos los días", "ahora" or "siempre".',
  preterite: 'Preterite: a completed action at a specific moment. Include a cue like "ayer", "anoche", "el año pasado" or "de repente".',
  imperfect: 'Imperfect: ongoing or habitual past, and scene-setting. Include a cue like "cuando era niño", "siempre", "mientras" or "todos los veranos".',
  future: 'Future: what will happen. Include a cue like "mañana", "el próximo año" or "pronto".',
  conditional: 'Conditional: what would happen, polite requests, and hypotheticals. Include a cue like "si pudiera", "en tu lugar" or "me gustaría".',
}

export function buildLabSentencesPrompt(card, tense, { profile, otherWords = [] } = {}) {
  const forms = conjugate(card.word, tense)
  const formLines = PERSONS.map((p) => `- ${p} (${PERSON_LABELS[p]}): ${forms[p]}`).join('\n')
  const dialect = dialectGuidance(profile?.location)
  const register = registerGuidance(profile?.register)
  const notes = notesGuidance(profile?.notes)
  const level = profile?.level || 'intermediate'

  return `You are a Spanish teacher writing example sentences that show one verb in one tense.

Verb: ${card.word} (${card.translation})
Tense: ${TENSE_GUIDE[tense]}
Learner level: ${level}
${dialect ? `${dialect}\n` : ''}${register ? `${register}\n` : ''}${notes ? `${notes}\n` : ''}
Write exactly one sentence per person. In each sentence use EXACTLY the verb form given for that person, written exactly as shown (same spelling and accents), and make the sentence's subject match the person:
${formLines}

Requirements:
- Each sentence should be short, natural, and pitched at the learner's level.
- Make the tense the natural choice by including a time cue, as described above.
- For "vos" write as a speaker who uses voseo; for "vosotros" as a speaker from Spain. Do not use ustedes in those two sentences.
${otherWords.length ? `- Where it reads naturally, use some of these words the learner is studying (never force them): ${otherWords.join(', ')}.\n` : ''}- Each "en" must be a natural English translation that reflects the tense.

Return ONLY this JSON, no markdown:
{ "sentences": [ { "person": "yo", "form": "the exact form used", "es": "the Spanish sentence", "en": "the English translation" } ] }
"person" must be one of: ${PERSONS.join(', ')}.`
}
