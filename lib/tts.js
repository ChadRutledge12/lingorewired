// Server-side neural text-to-speech (LR-13), replacing the browser's Web
// Speech API as the primary voice. Browser TTS quality varies wildly by
// device — on some phones it's genuinely bad — which made pronunciation, the
// one thing a learner can't self-correct, the least trustworthy part of the
// app.
//
// Deliberately a thin adapter over one provider rather than an abstraction
// layer: swapping OpenAI for Azure (whose Spanish voices are dialect-specific
// — es-ES / es-MX / es-AR, which is what LR-8's dialect work will eventually
// want) means rewriting `synthesizeSpeech` (and `audioMatchesText`, which
// uses the same provider) and nothing else. Everything above this file talks
// in text + gender + rate.
import { createHash } from 'crypto'

const OPENAI_SPEECH_URL = 'https://api.openai.com/v1/audio/speech'
const OPENAI_TRANSCRIBE_URL = 'https://api.openai.com/v1/audio/transcriptions'

// gpt-4o-mini-tts takes a plain-language `instructions` field, which is how we
// pin the accent. tts-1 is cheaper per character but has no such control.
export const TTS_MODEL = process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts'

// OpenAI voice names, mapped onto the app's existing female/male axis (the
// same axis the Web Speech picker already exposes, so the preference carries
// over untouched).
export const TTS_VOICES = { female: 'marin', male: 'onyx' }

// Onyx is a deep voice and reads noticeably slower than Marin at the same
// `speed`, which made male unusably slow at normal and slow settings. The bias
// evens the two out; it applies to the requested rate so slow mode keeps its
// relationship to normal.
const TTS_SPEED_BIAS = { female: 1, male: 1.25 }

function effectiveSpeed(gender, rate) {
  return Math.min(4, Math.max(0.25, (rate ?? 1) * (TTS_SPEED_BIAS[gender] ?? 1)))
}

// OpenAI's voices are multilingual and will read Spanish text with an English
// accent unless told otherwise — this is the difference between a usable
// pronunciation model and an actively misleading one.
const SPANISH_INSTRUCTIONS =
  'Speak in natural, clearly enunciated Spanish with a native Spanish accent. ' +
  'This is audio for a language learner, so favour clarity over speed and do ' +
  'not add any commentary — read only the text given.'

// Guard rail: one card word + example is ~80 characters and the longest
// generated reading is well under this. A cap keeps a malformed client from
// turning one request into a large bill.
export const TTS_MAX_CHARS = 4000

export function isTtsConfigured() {
  return Boolean(process.env.OPENAI_API_KEY)
}

// Stable identity for a piece of audio. Includes everything that changes what
// comes back from the provider, so a cached object is only ever reused for a
// byte-identical request. Hashed rather than stored raw because the text can
// be a passage the learner pasted in themselves (LR-7) — that shouldn't sit
// in an object-storage path.
export function audioCacheKey(text, gender, rate) {
  return createHash('sha256')
    .update([TTS_MODEL, TTS_VOICES[gender] || TTS_VOICES.female, effectiveSpeed(gender, rate), text].join('\0'))
    .digest('hex')
}

// Returns an ArrayBuffer of MP3 audio. Throws on provider failure so the
// route can fall through to letting the client use Web Speech instead — a
// worse voice is a far better outcome than no audio at all.
export async function synthesizeSpeech(text, { gender = 'female', rate } = {}) {
  const response = await fetch(OPENAI_SPEECH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: TTS_MODEL,
      input: text,
      voice: TTS_VOICES[gender] || TTS_VOICES.female,
      instructions: SPANISH_INSTRUCTIONS,
      response_format: 'mp3',
      // The turtle button and the app-wide slow preference both arrive here as
      // a rate; OpenAI's `speed` covers the same 0.25–4.0 range.
      speed: effectiveSpeed(gender, rate),
    }),
    // Bounded so a stalled provider can't hold a serverless function open;
    // the client has long since fallen back by then anyway.
    signal: AbortSignal.timeout(30000),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`TTS provider returned ${response.status}: ${detail.slice(0, 200)}`)
  }

  return response.arrayBuffer()
}

// --- Cache verification -----------------------------------------------------
//
// gpt-4o-mini-tts is a generative model, so a take occasionally drifts from
// the text: a mispronounced word ("Cierca del alberde" for "Cerca del
// albergue") or, given almost nothing to read, a word it made up. That's
// tolerable once; it isn't once it's cached, because then every learner hears
// the same mistake forever. So a clip is transcribed back and only cached if
// it matches. ~$0.0004 per new sentence, paid once.

// Below this the check is skipped and the clip cached as-is: the transcriber
// itself mishears isolated words ("vale" → "Bani"), so it would mostly be
// rejecting good audio.
const VERIFY_MIN_WORDS = 3

// Spoken numbers come back from the transcriber as digits ("a las nueve" →
// "a las 9"), so both are dropped before comparing rather than counted as
// errors. "un/uno/una" stay: they're far more often articles than numbers.
const NUMBER_WORDS = new Set(('dos tres cuatro cinco seis siete ocho nueve diez once doce trece ' +
  'catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiun veintiuno ' +
  'treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento mil').split(' '))

// Accents and punctuation are stripped too: the transcriber's choices there
// say nothing about what was actually pronounced.
function comparableWords(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zñ0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w && !/^\d+$/.test(w) && !NUMBER_WORDS.has(w))
}

// Word-level edit distance: substitutions, insertions and omissions each
// count once.
function wordErrors(expected, heard) {
  let prev = Array.from({ length: heard.length + 1 }, (_, j) => j)
  for (let i = 1; i <= expected.length; i++) {
    const row = [i]
    for (let j = 1; j <= heard.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (expected[i - 1] === heard[j - 1] ? 0 : 1))
    }
    prev = row
  }
  return prev[heard.length]
}

// True if the audio says the text closely enough to cache. Allows one error
// per ten words, since the transcriber has its own small error rate. Any
// failure to check counts as a mismatch: the cost of being wrong that way is
// one re-synthesis, the cost of the other way is a permanent bad clip.
export async function audioMatchesText(audio, text) {
  const expected = comparableWords(text)
  if (expected.length < VERIFY_MIN_WORDS) return true
  try {
    const form = new FormData()
    form.append('file', new Blob([audio], { type: 'audio/mpeg' }), 'speech.mp3')
    form.append('model', 'whisper-1')
    form.append('language', 'es')
    const response = await fetch(OPENAI_TRANSCRIBE_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: form,
      signal: AbortSignal.timeout(30000),
    })
    if (!response.ok) return false
    const { text: heard } = await response.json()
    return wordErrors(expected, comparableWords(heard || '')) <= Math.floor(expected.length / 10)
  } catch {
    return false
  }
}
