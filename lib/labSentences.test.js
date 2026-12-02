import test from 'node:test'
import assert from 'node:assert/strict'
import { validateSentences, splitAtForm } from './labSentences.js'

const good = (person, form, es) => ({ person, form, es, en: 'translation' })

test('keeps sentences whose form matches the engine and appears in the sentence', () => {
  const out = validateSentences(
    [good('yo', 'dormí', 'Anoche dormí muy bien.'), good('el', 'durmió', 'Ella durmió tarde.')],
    'dormir',
    'preterite',
  )
  assert.deepEqual(out.map((s) => s.person), ['yo', 'el'])
  assert.equal(out[1].form, 'durmió')
})

test('drops a sentence whose claimed form is misconjugated', () => {
  const out = validateSentences([good('el', 'dormió', 'Ella dormió tarde.')], 'dormir', 'preterite')
  assert.deepEqual(out, [])
})

test('drops a sentence that claims the right form but does not use it', () => {
  const out = validateSentences([good('yo', 'dormí', 'Anoche descansé muy bien.')], 'dormir', 'preterite')
  assert.deepEqual(out, [])
})

test('does not match the form inside a longer word', () => {
  // "como" must not be found inside "cómo" or "comoda"
  assert.equal(splitAtForm('¿Cómo estás?', 'como'), null)
  assert.equal(splitAtForm('Una silla comoda.', 'como'), null)
  assert.deepEqual(splitAtForm('Yo como pan.', 'como'), ['Yo ', 'como', ' pan.'])
})

test('matches regardless of capitalisation', () => {
  assert.deepEqual(splitAtForm('Dormí poco.', 'dormí'), ['', 'Dormí', ' poco.'])
})

test('handles reflexive forms', () => {
  const out = validateSentences([good('yo', 'me lavo', 'Todos los días me lavo las manos.')], 'lavarse', 'present')
  assert.equal(out.length, 1)
})

test('keeps one sentence per person and orders them canonically', () => {
  const out = validateSentences(
    [good('ellos', 'hablan', 'Ellos hablan.'), good('yo', 'hablo', 'Yo hablo.'), good('yo', 'hablo', 'Hablo otra vez.')],
    'hablar',
    'present',
  )
  assert.deepEqual(out.map((s) => s.person), ['yo', 'ellos'])
  assert.equal(out[0].es, 'Yo hablo.')
})

test('rejects unknown persons, empty text and bad input', () => {
  assert.deepEqual(validateSentences([good('usted', 'habla', 'Usted habla.')], 'hablar', 'present'), [])
  assert.deepEqual(validateSentences([{ person: 'yo', form: 'hablo', es: '', en: 'x' }], 'hablar', 'present'), [])
  assert.deepEqual(validateSentences(null, 'hablar', 'present'), [])
  assert.deepEqual(validateSentences([good('yo', 'hablo', 'Yo hablo.')], 'casa', 'present'), [])
})
