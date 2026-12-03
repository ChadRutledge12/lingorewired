import { conjugate, PERSONS, PERSON_LABELS } from './conjugate.js'
import { dialectGuidance, registerGuidance } from './wordGeneration'
import { notesGuidance } from './learningProfile'

// Short, structured, checked output: the cheapest model is enough because the
// engine, not the model, guarantees the forms. Thinking is off to keep it so.
export const LAB_MODEL = 'claude-haiku-5-5'
export const LAB_THINKING = { type: 'disabled' }

// What each tense is for, so the example sentence carries a cue that makes
// the tense the natural (not just a grammatical) choice.
const TENSE_GUIDE = {
  present: 'Present: habits, facts, and what is happening now. Include a cue like "todos los días", "ahora" or "siempre".',
  preterite: 'Preterite: a completed action at a specific moment. Include a cue like "ayer", "anoche", "el año pasado" or "de repente".',
  imperfect: 'Imperfect: ongoing or habitual past, and scene-setting. Include a cue like "cuando era niño", "siempre", "mientras" or "todos los veranos".',
  future: 'Future: what will happen. Include a cue like "mañana", "el próximo año" or "pronto".',
  conditional: 'Conditional: what would happen, polite requests, and hypotheticals. Include a cue like "si pudiera", "en tu lugar" or "me gustaría".',
  presentProgressive: 'Present progressive: an action in progress right now. Include a cue like "ahora mismo", "en este momento" or "ya".',
  presentPerfect: 'Present perfect: what has happened up to now. Include a cue like "hoy", "esta semana", "ya", "todavía no" or "alguna vez".',
  pastPerfect: 'Past perfect: an action already finished before another past moment. Include a cue like "ya", "antes de que llegara", "nunca" or "cuando llegué".',
  presentSubjunctive: 'Present subjunctive: wishes, doubt, emotion or a future condition. Put the form in a clause after a trigger such as "quiero que", "es importante que", "no creo que", "ojalá" or "cuando" (about the future).',
  imperfectSubjunctive: 'Imperfect subjunctive: the past subjunctive and hypotheticals. Put the form after a trigger such as "si" (contrary to fact, e.g. "Si tuviera tiempo, ..."), "quería que", "ojalá" or "como si".',
}

export function buildLabSentencesPrompt(card, tense, { profile, otherWords = [], persons = PERSONS } = {}) {
  const forms = conjugate(card.word, tense)
  const formLines = persons.map((p) => `- ${p} (${PERSON_LABELS[p]}): ${forms[p]}`).join('\n')
  const dialect = dialectGuidance(profile?.location)
  const register = registerGuidance(profile?.register)
  const notes = notesGuidance(profile?.notes)
  const level = profile?.level || 'intermediate'

  return `You are a Spanish teacher writing example sentences that show one verb in one tense.

Verb: ${card.word} (${card.translation})
Tense: ${TENSE_GUIDE[tense]}
Learner level: ${level}
${dialect ? `${dialect}\n` : ''}${register ? `${register}\n` : ''}${notes ? `${notes}\n` : ''}
Write exactly one sentence for each person listed. In each sentence use EXACTLY the verb form given for that person, written exactly as shown (same spelling and accents), and make the sentence's subject match the person:
${formLines}

Requirements:
- Each sentence should be short, natural, and pitched at the learner's level.
- Make the tense the natural choice by including a time cue, as described above.
- For "vos" (if listed) write as a speaker who uses voseo; for "vosotros" (if listed) as a speaker from Spain. Do not use ustedes in those sentences.
${otherWords.length ? `- Where it reads naturally, use some of these words the learner is studying (never force them): ${otherWords.join(', ')}.\n` : ''}- Each "en" must be a natural English translation that reflects the tense.

Return ONLY this JSON, no markdown:
{ "sentences": [ { "person": "yo", "form": "the exact form used", "es": "the Spanish sentence", "en": "the English translation" } ] }
"person" must be one of: ${persons.join(', ')}.`
}
