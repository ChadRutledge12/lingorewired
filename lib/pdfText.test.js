import test from 'node:test'
import assert from 'node:assert/strict'
import { jsPDF } from 'jspdf'
import { extractPdfText, PDF_MAX_PAGES } from './pdfText.js'

function makePdf(pages) {
  const doc = new jsPDF()
  pages.forEach((t, i) => {
    if (i) doc.addPage()
    doc.text(t, 10, 10)
  })
  return doc.output('arraybuffer')
}

test('reads text from a PDF', async () => {
  const { text, totalPages, truncated } = await extractPdfText(makePdf(['La reunion es manana en la oficina']))
  assert.match(text, /reunion es manana/)
  assert.equal(totalPages, 1)
  assert.equal(truncated, false)
})

test('stops at the page limit and says so', async () => {
  const pages = Array.from({ length: PDF_MAX_PAGES + 2 }, (_, i) => `pagina${i}`)
  const { text, truncated } = await extractPdfText(makePdf(pages))
  assert.ok(text.includes('pagina0'))
  assert.ok(!text.includes(`pagina${PDF_MAX_PAGES}`))
  assert.equal(truncated, true)
})

test('rejects non-PDF bytes', async () => {
  await assert.rejects(() => extractPdfText(new TextEncoder().encode('hello world').buffer), { status: 400 })
})
