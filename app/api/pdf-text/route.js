import { createClient } from '@/lib/supabase/server'
import { extractPdfText, PDF_MAX_BYTES } from '@/lib/pdfText'

// Reads the text out of an uploaded PDF so the existing extract flow can turn
// it into cards. Nothing is stored. Scanned (image-only) PDFs have no text
// layer and come back empty — that is reported, not guessed at.
export async function POST(request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Not authenticated' }, { status: 401 })

  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  if (!file || typeof file === 'string') {
    return Response.json({ error: 'Choose a PDF to upload.' }, { status: 400 })
  }
  if (file.size > PDF_MAX_BYTES) {
    return Response.json({ error: 'That PDF is over 5 MB. Try a shorter one.' }, { status: 413 })
  }

  try {
    const { text, totalPages, truncated } = await extractPdfText(await file.arrayBuffer())
    if (text.length < 40) {
      return Response.json(
        { error: "Couldn't find text in that PDF. If it's a scan or photo, paste the text instead." },
        { status: 422 },
      )
    }
    return Response.json({ text, totalPages, truncated })
  } catch (err) {
    return Response.json({ error: err.message }, { status: err.status || 500 })
  }
}
