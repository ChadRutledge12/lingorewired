import test from 'node:test'
import assert from 'node:assert/strict'
import { buildItems, gradeBlank, gradeTranslation, shuffle } from './labPractice.js'

const verbs = [{ id: 'a', word: 'pedir', translation: 'to ask for' }]
const sentences = {
  a: {
    present: [
      { person: 'yo', form: 'pido', es: 'Siempre pido un café.', en: 'I always order a coffee.' },
      { person: 'vos', form: 'pedís', es: 'Vos pedís la cuenta.', en: 'You ask for the check.' },
      { person: 'el', form: 'pide', es: 'Ella come.', en: 'She eats.' },
    ],
  },
}

test('buildItems splits around the form and skips unselected persons and mismatches', () => {
  const items = buildItems(verbs, sentences, ['present', 'preterite'], ['yo', 'el'])
  assert.equal(items.length, 1)
  assert.equal(items[0].before, 'Siempre ')
  assert.equal(items[0].after, ' un café.')
  assert.equal(items[0].tense, 'present')
})

test('gradeBlank separates correct, accent-only and wrong', () => {
  assert.equal(gradeBlank(' Habló ', 'habló'), 'correct')
  assert.equal(gradeBlank('hablo', 'habló'), 'accent')
  assert.equal(gradeBlank('hablé', 'habló'), 'wrong')
  assert.equal(gradeBlank('', 'habló'), 'wrong')
})

test('gradeTranslation checks the target form and a model match', () => {
  const item = { form: 'pido', es: 'Siempre pido un café.' }
  assert.deepEqual(gradeTranslation('siempre pido un cafe', item), { usedForm: true, sameAsModel: true })
  assert.deepEqual(gradeTranslation('Yo pedí un café', item), { usedForm: false, sameAsModel: false })
})

test('shuffle keeps every item', () => {
  assert.deepEqual(shuffle([1, 2, 3, 4]).sort(), [1, 2, 3, 4])
})
