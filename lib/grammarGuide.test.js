import test from 'node:test'
import assert from 'node:assert/strict'
import { conjugate, TENSES, PERSONS, isInfinitive } from './conjugate.js'
import { splitAtForm } from './labSentences.js'
import { GUIDE, TENSE_INFO, TENSE_GROUPS } from './grammarGuide.js'

test('every engine tense has info, a guide, and a group', () => {
  const grouped = TENSE_GROUPS.flatMap((g) => g.tenses)
  for (const t of TENSES) {
    assert.ok(TENSE_INFO[t], `info for ${t}`)
    assert.ok(GUIDE[t], `guide for ${t}`)
    assert.ok(grouped.includes(t), `group for ${t}`)
  }
  assert.equal(new Set(grouped).size, TENSES.length)
})

test('every guide example uses the engine form for its verb, tense and person', () => {
  for (const tense of TENSES) {
    const { examples } = GUIDE[tense]
    assert.ok(examples.length >= 6, `${tense} has examples`)
    for (const ex of examples) {
      assert.ok(PERSONS.includes(ex.p), `${tense}: bad person ${ex.p}`)
      assert.ok(ex.es && ex.en, `${tense}: missing text`)
      const form = conjugate(ex.v, tense)?.[ex.p]
      assert.ok(form, `${tense}: engine has no ${ex.v}/${ex.p}`)
      assert.ok(splitAtForm(ex.es, form), `${tense}: "${ex.es}" lacks "${form}" (${ex.v}, ${ex.p})`)
    }
  }
})

test('every model-table verb is a verb the engine can conjugate', () => {
  for (const tense of TENSES) {
    for (const table of GUIDE[tense].tables) {
      for (const v of table.verbs) {
        assert.ok(isInfinitive(v), `${v} is an infinitive`)
        assert.ok(conjugate(v, tense), `${tense}: ${v}`)
      }
    }
  }
})
