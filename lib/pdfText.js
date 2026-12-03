import { extractText, getDocumentProxy } from 'unpdf'

export const PDF_MAX_BYTES = 5 * 1024 * 1024
export const PDF_MAX_PAGES = 10

// Only the opening pages are read: the extract endpoint caps how much text it
// uses anyway, so parsing a 300-page PDF would be work thrown away.
export async function extractPdfText(bytes) {
  const u8 = new Uint8Array(bytes)
  // Check the magic number rather than trusting the filename or MIME type.
  if (u8.length < 5 || String.fromCharCode(...u8.slice(0, 5)) !== '%PDF-') {
    const err = new Error('That file is not a PDF.')
    err.status = 400
    throw err
  }
  let pdf
  try {
    pdf = await getDocumentProxy(u8)
  } catch {
    const err = new Error('Could not open that PDF. It may be damaged or password-protected.')
    err.status = 400
    throw err
  }
  const totalPages = pdf.numPages
  // mergePages joins pages; per-page text lets us stop at the page limit.
  const { text } = await extractText(pdf, { mergePages: false })
  const pages = (Array.isArray(text) ? text : [text]).slice(0, PDF_MAX_PAGES)
  const joined = pages.join('\n\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  return { text: joined, totalPages, truncated: totalPages > PDF_MAX_PAGES }
}
