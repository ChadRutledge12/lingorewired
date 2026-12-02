// Spanish pronunciation. Prefers server-generated neural audio (LR-13, see
// lib/tts.js) and falls back to the browser's built-in Web Speech API when
// that isn't configured, errors, or is blocked from playing.
//
// The fallback is load-bearing, not defensive boilerplate: everything below
// the neural-audio section is the original Web Speech implementation, still
// exercised whenever there's no TTS key. Every call site keeps calling
// speak() / pauseSpeaking() / resumeSpeaking() / stopSpeaking() and never
// learns which engine it got.
//
// Country/dialect selection was removed: most browsers only expose one
// Spanish voice total, so choosing es-ES vs es-419 silently fell back to the
// same voice with no audible difference. Voices *do* usually come in
// male/female pairs though, so that's the axis we let people pick instead.

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// Slow/enunciated playback rate — deliberately slow so beginners can catch
// every syllable, but not so slow it sounds robotic.
export const SLOW_RATE = 0.6

// "Read it slowly" is an app-wide preference, not a per-button mode: someone
// who needs slow audio needs it on the story player and the translate screen
// too, not only on flashcards. Read at speak() time so every existing call
// site honors it without threading a prop down to each one.
export const SLOW_SPEECH_KEY = 'lingorewired:slowSpeech'

export function isSlowSpeechEnabled() {
  if (typeof window === 'undefined') return false
  return window.localStorage.getItem(SLOW_SPEECH_KEY) === 'true'
}

// getVoices() can return [] on first call — the list loads async and fires
// 'voiceschanged' once ready. Some browsers never fire it if voices were
// already cached, hence the timeout fallback.
function loadVoices() {
  return new Promise((resolve) => {
    if (!isSpeechSupported()) return resolve([])
    const existing = window.speechSynthesis.getVoices()
    if (existing.length > 0) return resolve(existing)
    window.speechSynthesis.onvoiceschanged = () => {
      resolve(window.speechSynthesis.getVoices())
    }
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 250)
  })
}

function spanishVoices(voices) {
  return voices.filter((v) => v.lang?.toLowerCase().startsWith('es'))
}

// The Web Speech API doesn't expose voice gender directly, so this guesses
// from the voice's name — reasonably reliable across major desktop/mobile
// platforms, which mostly draw from the same small pool of named voices.
const FEMALE_NAME_HINTS = [
  'mónica', 'monica', 'paulina', 'sabina', 'helena', 'elvira', 'lucía', 'lucia',
  'laura', 'conchita', 'camila', 'lupe', 'marisol', 'soledad', 'francisca',
  'esperanza', 'isabela', 'valeria', 'pilar', 'carmen', 'maría', 'maria',
  'marina', 'rosa', 'victoria', 'ángela', 'angela', 'gabriela', 'daniela',
  'catalina', 'eef', 'female',
]
const MALE_NAME_HINTS = [
  'jorge', 'juan', 'diego', 'carlos', 'pablo', 'enrique', 'miguel', 'raúl',
  'raul', 'andrés', 'andres', 'fernando', 'alonso', 'antonio', 'javier',
  'alejandro', 'ricardo', 'francisco', 'emilio', 'rodrigo', 'ignacio', 'eae',
  'male',
]

function guessGender(voice) {
  const name = voice.name?.toLowerCase() || ''
  if (FEMALE_NAME_HINTS.some((hint) => name.includes(hint))) return 'female'
  if (MALE_NAME_HINTS.some((hint) => name.includes(hint))) return 'male'
  return null
}

// Selectable voice genders for the pronunciation picker.
export const VOICE_GENDERS = [
  { value: 'female', label: 'Female voice' },
  { value: 'male', label: 'Male voice' },
]

// Quality ranking for candidate voices. Browsers expose several voices per
// gender with wildly different synthesis quality (a compact on-device voice
// vs. a neural cloud voice), and the raw getVoices() ordering is arbitrary —
// picking "first match" was why one gender could sound noticeably worse
// than the other on the same machine. Scoring every candidate and taking
// the best applies the same standard to both genders.
const QUALITY_BONUSES = [
  ['natural', 4], ['neural', 4], ['premium', 4], ['enhanced', 3], ['siri', 3],
  ['google', 2], ['online', 2],
]
const QUALITY_PENALTIES = [
  ['compact', 4], ['eloquence', 5], ['espeak', 5], ['novelty', 5], ['grandma', 5],
  ['grandpa', 5], ['shelley', 5], ['flo', 5],
]

function qualityScore(voice) {
  const name = voice.name?.toLowerCase() || ''
  let score = voice.localService ? 0 : 4 // network voices are usually best
  for (const [hint, points] of QUALITY_BONUSES) if (name.includes(hint)) score += points
  for (const [hint, points] of QUALITY_PENALTIES) if (name.includes(hint)) score -= points
  return score
}

function bestByQuality(candidates) {
  let best = null
  let bestScore = -Infinity
  for (const v of candidates) {
    const s = qualityScore(v)
    if (s > bestScore) { best = v; bestScore = s }
  }
  return best
}

// Prefer a voice we're confident matches the requested gender; among those,
// take the highest-quality one. If we can't confidently classify any voice
// as the requested gender, fall back to the best Spanish voice overall —
// and say so via `confident: false`, so the caller knows this wasn't a
// real match.
function pickVoice(voices, gender) {
  const spanish = spanishVoices(voices)
  const matching = spanish.filter((v) => guessGender(v) === gender)
  if (matching.length > 0) {
    return { voice: bestByQuality(matching), confident: true }
  }
  return { voice: bestByQuality(spanish), confident: false }
}

// Used when the browser has no voice we can confidently tell apart by
// gender — i.e. "male" and "female" would otherwise play the identical
// voice (common on devices with a single Spanish voice, which is what makes
// the toggle seem broken). The Web Speech API's pitch shift isn't
// formant-preserving, so pushing pitch *up* strains ("chipmunk") faster than
// pushing it *down* sounds merely deeper — so the shifts are asymmetric, but
// both are large enough to be *clearly* distinguishable when it's the same
// underlying voice. Male also reads slightly slower to reinforce the effect.
const FALLBACK_PITCH = { female: 1.15, male: 0.8 }
const FALLBACK_RATE = { female: 0.92, male: 0.92 }
// Lowering pitch on the fallback voice also stretches playback time (the shift
// resamples rather than preserving tempo), so the male voice crawled — worse in
// slow mode, where the explicit rate stacked on top. Divide the rate by the
// pitch to cancel it. Only pitch < 1 is compensated: female is already fine.
function pitchCompensatedRate(rate, pitch) {
  return pitch < 1 ? Math.min(rate / pitch, 2) : rate
}

// Diagnostic: what voices the browser actually reports, and exactly what
// each gender selection resolves to. Surfaced in a small UI panel so we can
// see real data instead of guessing at pitch values blind.
export async function debugVoiceReport() {
  const voices = await loadVoices()
  const spanish = spanishVoices(voices)
  const female = pickVoice(voices, 'female')
  const male = pickVoice(voices, 'male')
  return {
    totalVoices: voices.length,
    spanishVoices: spanish.map((v) => ({
      name: v.name,
      lang: v.lang,
      network: !v.localService,
      guessedGender: guessGender(v) || 'unknown',
      quality: qualityScore(v),
    })),
    selection: {
      female: {
        name: female.voice?.name || null,
        confident: female.confident,
        pitch: female.confident ? 1.0 : FALLBACK_PITCH.female,
      },
      male: {
        name: male.voice?.name || null,
        confident: male.confident,
        pitch: male.confident ? 1.0 : FALLBACK_PITCH.male,
      },
    },
  }
}

// Long text is spoken as a QUEUE of shorter chunks instead of one giant
// utterance. This sidesteps two Chrome bugs at once: it stops synthesis dead
// after ~15s (so long passages cut off), and it can garbage-collect the
// utterance mid-speech. Keeping every chunk short means no utterance nears the
// 15s limit, holding the live one in a module reference blocks the GC, and a
// real pause/resume control becomes reliable — native pause()/resume() misbehaves
// on long utterances but is solid on short ones.
let queue = []
let queueIndex = 0
let queueOnEnd = null
let activeUtterance = null // referenced module-side so Chrome can't GC it mid-speech
let generation = 0 // bumped on every stop/new-play so stale chunk callbacks bail out

// --- Neural audio (LR-13) ---------------------------------------------------

// Which engine is currently playing, so pause/resume/stop drive the right one.
let mode = null // 'audio' | 'speech' | null
let audioEl = null

// Set to false the first time /api/tts says it isn't configured (501) or that
// we're signed out (401), so a logged-out or key-less session makes exactly
// one wasted request instead of one per word.
let serverAudioAvailable = null

// Object URLs for audio already fetched this session — replaying a card, or
// re-reviewing it ten minutes later, costs nothing. Bounded because each entry
// pins a blob in memory until revoked.
const AUDIO_CACHE_LIMIT = 60
// How long to wait on /api/tts before giving up on a chunk. Normally ~1-2s,
// but the provider occasionally stalls for a minute. The first chunk is the
// learner waiting in silence, so it gets a short leash; later chunks are
// requested while earlier ones play, so their clock starts well before
// they're needed and they can afford to wait longer.
const FIRST_CHUNK_TIMEOUT_MS = 8000
const LATER_CHUNK_TIMEOUT_MS = 20000
// Chunks fetched ahead of the one playing, to absorb that latency variance.
const PREFETCH_AHEAD = 2
const audioCache = new Map()

function cacheAudioUrl(key, url) {
  if (audioCache.size >= AUDIO_CACHE_LIMIT) {
    const oldest = audioCache.keys().next().value
    URL.revokeObjectURL(audioCache.get(oldest))
    audioCache.delete(oldest)
  }
  audioCache.set(key, url)
}

// Returns an object URL, or null to mean "use Web Speech instead". Never
// throws: every failure path here is a fallback, not an error the learner
// should ever see.
async function fetchServerAudio(text, gender, rate, timeoutMs) {
  if (serverAudioAvailable === false) return null

  const key = `${gender}|${rate ?? 1}|${text}`
  const cached = audioCache.get(key)
  if (cached) return cached

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, gender, rate }),
      // On timeout Web Speech reads it instead; the server still finishes
      // and caches the audio for next time.
      signal: AbortSignal.timeout(timeoutMs),
    })
    // 501 = no key configured, 401 = signed out. Both are permanent for this
    // session; anything else (a provider blip, a too-long passage) might not
    // be, so only these latch the flag off.
    if (res.status === 501 || res.status === 401) {
      serverAudioAvailable = false
      return null
    }
    if (!res.ok) return null
    const url = URL.createObjectURL(await res.blob())
    serverAudioAvailable = true
    cacheAudioUrl(key, url)
    return url
  } catch {
    return null
  }
}

// Settles the wait on the chunk currently playing, so a stop doesn't leave
// playServerAudio suspended forever on an `ended` event that will never come.
let interruptAudio = null

// Plays `chunks` as neural audio, one after another, fetching the next few
// while the current one plays. Chunked rather than one request for the whole
// text because synthesis isn't streamed: a single ~650-character reading took
// ~7s to generate before a note played, where per-sentence it starts in ~1-2s.
//
// Returns how many chunks played, so the caller can hand the remainder to Web
// Speech — 0 if neural audio is unavailable, chunks.length on success, or -1
// if a stop or newer play superseded this run. play() can reject under
// browser autoplay policy because the await on fetch broke the gesture chain
// (most likely on iOS Safari, the phone-first case this app cares about),
// which is why that's a fallback rather than an ignored promise. One element
// is reused across chunks for the same reason: iOS lets an element that
// already played keep playing.
async function playServerAudio(chunks, gen, gender, rate) {
  const el = new Audio()
  const fetches = []
  const prefetch = (j) => {
    if (j < chunks.length && !fetches[j]) {
      fetches[j] = fetchServerAudio(chunks[j], gender, rate, j === 0 ? FIRST_CHUNK_TIMEOUT_MS : LATER_CHUNK_TIMEOUT_MS)
    }
  }
  for (let i = 0; i < chunks.length; i++) {
    for (let j = i; j <= i + PREFETCH_AHEAD; j++) prefetch(j)
    let url = await fetches[i]
    if (gen !== generation) return -1
    // Mid-passage, handing over to Web Speech means the voice audibly changes
    // halfway through the story, so one failed chunk gets a second try first.
    if (!url && i > 0) url = await fetchServerAudio(chunks[i], gender, rate, LATER_CHUNK_TIMEOUT_MS)
    if (gen !== generation) return -1
    if (!url) return i
    el.src = url
    try {
      await el.play()
    } catch {
      return i
    }
    if (gen !== generation) { el.pause(); return -1 }
    audioEl = el
    mode = 'audio'
    // An errored chunk is skipped rather than stalling the whole passage,
    // matching the Web Speech queue below.
    await new Promise((done) => {
      el.onended = done
      el.onerror = done
      interruptAudio = done
    })
    if (gen !== generation) return -1
  }
  audioEl = null
  mode = null
  return chunks.length
}

// Split on sentence-ending punctuation (keeping it), then hard-cap any runaway
// clause on a comma or space so no single chunk approaches the 15s limit.
// Closing quotes stay with their sentence — readings with dialogue end lines
// like «¿Cuánto es?». — and anything left with no letters is folded into the
// previous chunk: a neural voice handed a bare "»." improvises a word to say.
function chunkText(text) {
  const pieces = text.match(/[^.!?…]+[.!?…]*[»"”’')\]]*[.!?…]*/g) || [text]
  const chunks = []
  for (const raw of pieces) {
    let piece = raw.trim()
    if (!/[\p{L}\p{N}]/u.test(piece)) {
      if (chunks.length) chunks[chunks.length - 1] += piece
      continue
    }
    while (piece.length > 200) {
      let cut = piece.lastIndexOf(',', 200)
      if (cut < 100) cut = piece.lastIndexOf(' ', 200)
      if (cut < 100) cut = 200
      chunks.push(piece.slice(0, cut + 1).trim())
      piece = piece.slice(cut + 1).trim()
    }
    if (piece) chunks.push(piece)
  }
  return chunks.length ? chunks : [text]
}

function applyVoice(utterance, voice, confident, gender, rate) {
  utterance.lang = 'es-ES'
  // A confident, genuinely gendered voice is left at natural pitch/rate.
  // Otherwise apply the asymmetric fallback so the two options still sound
  // clearly different rather than identical. An explicit `rate` always wins
  // (slow/enunciated mode).
  utterance.pitch = confident ? 1.0 : (FALLBACK_PITCH[gender] ?? 1.0)
  const baseRate = rate ?? (confident ? 0.9 : (FALLBACK_RATE[gender] ?? 0.9))
  utterance.rate = confident ? baseRate : pitchCompensatedRate(baseRate, utterance.pitch)
  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang
  }
}

function playFromQueue(gen, voice, confident, gender, rate) {
  if (gen !== generation) return // a stop or newer play superseded this run
  if (queueIndex >= queue.length) {
    activeUtterance = null
    mode = null
    const done = queueOnEnd
    queueOnEnd = null
    done?.()
    return
  }
  // Trailing space keeps the engine from clipping the final word of the chunk.
  const utterance = new SpeechSynthesisUtterance(`${queue[queueIndex]} `)
  applyVoice(utterance, voice, confident, gender, rate)
  const advance = () => {
    if (gen !== generation) return
    queueIndex += 1
    playFromQueue(gen, voice, confident, gender, rate)
  }
  utterance.onend = advance
  utterance.onerror = advance // skip a failed chunk rather than stall the whole passage
  activeUtterance = utterance
  window.speechSynthesis.speak(utterance)
}

// `onEnd` (optional) fires once when the whole passage finishes OR errors out,
// so callers building a play/pause UI don't get stuck showing "playing" forever.
// `rate` (optional) forces the speech rate for this one call — a turtle button
// asking for slow audio regardless of the saved preference. Without it, the
// app-wide slow-speech preference decides.
export async function speak(text, gender = 'female', { onEnd, rate } = {}) {
  if (!text) { onEnd?.(); return }
  const effectiveRate = rate ?? (isSlowSpeechEnabled() ? SLOW_RATE : undefined)
  const gen = ++generation
  haltPlayback() // stop whichever engine was already playing

  const chunks = chunkText(text)
  const played = await playServerAudio(chunks, gen, gender, effectiveRate)
  if (played < 0 || gen !== generation) return // a stop or newer call superseded us
  if (played === chunks.length) { onEnd?.(); return }

  // Web Speech fallback — no TTS key, a provider failure, or blocked playback.
  // Picks up at the first chunk neural audio couldn't play, so a mid-passage
  // failure continues the reading instead of restarting it.
  if (!isSpeechSupported()) { onEnd?.(); return }
  const { voice, confident } = pickVoice(await loadVoices(), gender)
  if (gen !== generation) return // a newer call superseded us while voices loaded
  queue = chunks.slice(played)
  queueIndex = 0
  queueOnEnd = onEnd || null
  mode = 'speech'
  playFromQueue(gen, voice, confident, gender, effectiveRate)
}

// Halts both engines without invalidating callbacks — the shared teardown for
// starting a new passage. stopSpeaking() adds the generation bump on top.
function haltPlayback() {
  if (audioEl) { audioEl.pause(); audioEl = null }
  interruptAudio?.()
  interruptAudio = null
  mode = null
  if (isSpeechSupported()) {
    window.speechSynthesis.resume() // un-stick a paused engine so cancel takes effect
    window.speechSynthesis.cancel()
  }
}

// Pause / resume the current passage without restarting it. On neural audio
// this is just the media element. On Web Speech it's reliable because every
// queued chunk is short; playback picks up on the same chunk.
export function pauseSpeaking() {
  if (mode === 'audio') { audioEl?.pause(); return }
  if (isSpeechSupported()) window.speechSynthesis.pause()
}
export function resumeSpeaking() {
  if (mode === 'audio') { audioEl?.play().catch(() => {}); return }
  if (isSpeechSupported()) window.speechSynthesis.resume()
}

// Stops playback entirely and clears the queue — used by a listening-mode
// "stop" control to cut playback short without waiting for onend.
export function stopSpeaking() {
  generation++ // invalidate any in-flight chunk callbacks
  queue = []
  queueIndex = 0
  queueOnEnd = null
  activeUtterance = null
  haltPlayback()
}
