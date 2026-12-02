// POST /api/tts → MP3 bytes for a piece of Spanish text (LR-13).
//
// POST rather than GET-with-query on purpose: the text can be a document the
// learner pasted in (LR-7's import flow handles things like official letters),
// and that has no business sitting in a URL, a server log, or a referrer.
// The cost is that <audio src> can't point straight at it — the client fetches
// a blob instead, which lib/speech.js handles.
//
// A 501 here is a normal, expected answer, not a failure: it means no TTS key
// is configured, and the client should keep using the browser's Web Speech
// voice exactly as it did before.
import { after } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  isTtsConfigured,
  synthesizeSpeech,
  audioCacheKey,
  audioMatchesText,
  TTS_MAX_CHARS,
} from '@/lib/tts'

const BUCKET = 'tts-audio'

// Audio for a given word never changes, so it's immutable to any cache that
// sees it. This is what stops a re-reviewed card from costing anything twice.
const CACHE_HEADERS = {
  'Content-Type': 'audio/mpeg',
  'Cache-Control': 'private, max-age=31536000, immutable',
}

// Persistent cache across users and devices. Optional by design: without
// SUPABASE_SERVICE_ROLE_KEY (LR-24) the feature still works, it just re-pays
// the provider for audio it has generated before, and the browser's own HTTP
// cache absorbs the repeat plays within a session.
function storage() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return null
  try {
    return createAdminClient().storage.from(BUCKET)
  } catch {
    return null
  }
}

export async function POST(request) {
  // Auth-gated: synthesis costs money per call, so it isn't an open endpoint.
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Not signed in' }, { status: 401 })

  if (!isTtsConfigured()) {
    return Response.json({ error: 'Neural audio is not configured' }, { status: 501 })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const text = typeof body.text === 'string' ? body.text.trim() : ''
  const gender = body.gender === 'male' ? 'male' : 'female'
  const rate = typeof body.rate === 'number' ? body.rate : undefined

  // Bare punctuation counts as nothing: a generative voice handed "»." makes
  // up something to say rather than staying silent.
  if (!/[\p{L}\p{N}]/u.test(text)) return Response.json({ error: 'Nothing to speak' }, { status: 400 })
  if (text.length > TTS_MAX_CHARS) {
    return Response.json({ error: 'Text is too long to read aloud' }, { status: 413 })
  }

  const key = audioCacheKey(text, gender, rate)
  const path = `${key}.mp3`
  const bucket = storage()

  if (bucket) {
    const { data } = await bucket.download(path)
    if (data) return new Response(await data.arrayBuffer(), { headers: CACHE_HEADERS })
  }

  let audio
  try {
    audio = await synthesizeSpeech(text, { gender, rate })
  } catch (err) {
    console.error('TTS synthesis failed:', err.message)
    // 502 tells the client this was a provider problem rather than a
    // configuration one, but the client falls back to Web Speech either way.
    return Response.json({ error: 'Could not generate audio' }, { status: 502 })
  }

  // Verified, then cached, after the response is sent — the learner hears
  // this take immediately either way, and never waits on the check. A take
  // that fails verification (see audioMatchesText) just isn't cached, so the
  // next play gets a fresh one. A failed upload likewise only costs a
  // re-synthesis later.
  if (bucket) {
    const toCache = audio.slice(0) // the response body below owns `audio`
    after(async () => {
      if (!(await audioMatchesText(toCache, text))) {
        console.warn(`TTS take failed verification; not cached (${text.length} chars)`)
        return
      }
      const { error } = await bucket.upload(path, toCache, {
        contentType: 'audio/mpeg',
        upsert: true,
      })
      if (error) console.error('TTS cache write failed:', error.message)
    })
  }

  return new Response(audio, { headers: CACHE_HEADERS })
}
