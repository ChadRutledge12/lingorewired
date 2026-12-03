// Deterministic Spanish conjugation: rules plus a table of irregular families.
//
// This is deliberately not AI-generated. A grammar tool that teaches a wrong
// form is worse than no tool, so Claude writes sentences and feedback while
// every verb form it is checked against comes from here.
//
// Covers ten tenses (simple, perfect, progressive and subjunctive) for all
// seven output persons. `vos` and `vosotros` are always computed; callers decide
// which to show (see `personsFor`). Anything that is not a recognisable
// infinitive returns null so callers can filter a mixed deck without catching.

export const TENSES = [
  'present',
  'preterite',
  'imperfect',
  'future',
  'conditional',
  'presentProgressive',
  'presentPerfect',
  'pastPerfect',
  'presentSubjunctive',
  'imperfectSubjunctive',
]
export const PERSONS = ['yo', 'tu', 'vos', 'el', 'nosotros', 'vosotros', 'ellos']

export const PERSON_LABELS = {
  yo: 'yo',
  tu: 'tú',
  vos: 'vos',
  el: 'él / ella / usted',
  nosotros: 'nosotros',
  vosotros: 'vosotros',
  ellos: 'ellos / ustedes',
}

const REFLEXIVE_PRONOUNS = ['me', 'te', 'te', 'se', 'nos', 'os', 'se']

// tú, él and ustedes are always shown; vos and vosotros are opt-in because
// which of them a learner needs depends on region.
export function personsFor({ vos = false, vosotros = false } = {}) {
  return PERSONS.filter((p) => (p === 'vos' ? vos : p === 'vosotros' ? vosotros : true))
}

// Index order matches PERSONS.
const ENDINGS = {
  present: {
    ar: ['o', 'as', 'ás', 'a', 'amos', 'áis', 'an'],
    er: ['o', 'es', 'és', 'e', 'emos', 'éis', 'en'],
    ir: ['o', 'es', 'ís', 'e', 'imos', 'ís', 'en'],
  },
  preterite: {
    ar: ['é', 'aste', 'aste', 'ó', 'amos', 'asteis', 'aron'],
    er: ['í', 'iste', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
    strong: ['e', 'iste', 'iste', 'o', 'imos', 'isteis', 'ieron'],
    strongJ: ['e', 'iste', 'iste', 'o', 'imos', 'isteis', 'eron'],
    // -aer/-eer/-oír: the i takes an accent and 3rd person turns to y
    hiatus: ['í', 'íste', 'íste', 'yó', 'ímos', 'ísteis', 'yeron'],
    // -uir: same y, but ui is a diphthong so no accents
    uir: ['í', 'iste', 'iste', 'yó', 'imos', 'isteis', 'yeron'],
  },
  imperfect: {
    ar: ['aba', 'abas', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
    er: ['ía', 'ías', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  },
  future: ['é', 'ás', 'ás', 'á', 'emos', 'éis', 'án'],
  conditional: ['ía', 'ías', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  // -er and -ir share the "opposite vowel" endings
  subjunctive: {
    ar: ['e', 'es', 'es', 'e', 'emos', 'éis', 'en'],
    er: ['a', 'as', 'as', 'a', 'amos', 'áis', 'an'],
  },
  imperfectSubjunctive: ['ra', 'ras', 'ras', 'ra', 'ramos', 'rais', 'ran'],
}

const ESTAR_PRESENT = ['estoy', 'estás', 'estás', 'está', 'estamos', 'estáis', 'están']
const HABER_PRESENT = ['he', 'has', 'has', 'ha', 'hemos', 'habéis', 'han']
const HABER_IMPERFECT = ['había', 'habías', 'habías', 'había', 'habíamos', 'habíais', 'habían']

// Verbs whose stressed stem vowel changes (everyone except nosotros/vosotros/vos).
const STEM_CHANGE = {}
function registerChange(type, list) {
  for (const verb of list.split(/\s+/)) STEM_CHANGE[verb] = type
}
registerChange(
  'e>ie',
  `acertar apretar atravesar calentar cerrar comenzar confesar despertar empezar encerrar
   enterrar fregar gobernar helar manifestar merendar negar nevar pensar recomendar regar
   segar sembrar sentar temblar tropezar atender defender descender encender entender
   extender perder tender verter advertir convertir divertir herir hervir invertir mentir
   preferir referir sentir sugerir`,
)
registerChange(
  'e>i',
  `pedir servir repetir seguir conseguir perseguir proseguir vestir medir competir despedir
   impedir expedir derretir gemir rendir teñir reñir ceñir concebir corregir elegir regir
   embestir revestir`,
)
registerChange(
  'o>ue',
  `acordar acostar almorzar apostar aprobar colgar comprobar contar costar demostrar
   encontrar forzar mostrar poblar probar recordar renovar rogar sonar soñar volar volcar
   devolver doler envolver llover morder mover resolver soler torcer volver cocer promover
   conmover dormir morir`,
)
registerChange('u>ue', 'jugar')
registerChange('i>ie', 'adquirir inquirir')
registerChange('o>hue', 'oler')

// -iar / -uar verbs whose i or u carries the stress (envío, continúo) in the
// persons that take the stem-change stress. Most -iar verbs (estudiar) do not.
const ACCENTED_IAR = new Set(
  `enviar guiar confiar fiar criar variar ampliar esquiar liar rociar vaciar enfriar
   resfriar espiar expiar fotografiar ansiar contrariar desviar extraviar aliar
   amnistiar telegrafiar`.split(/\s+/),
)
const ACCENTED_UAR = new Set(
  `continuar actuar graduar evaluar situar acentuar efectuar insinuar valuar habituar
   puntuar`.split(/\s+/),
)

// -cer/-cir after a vowel is -zco; these few go to plain -zo like the
// consonant case.
const YO_ZO = new Set(['cocer', 'recocer', 'escocer', 'mecer', 'remecer'])

// Irregular families. `prefixes` are the real compounds; matching the suffix
// alone would wrongly catch verbs like volver ("ver") or guardar ("dar").
const FAMILIES = [
  {
    base: 'ser',
    prefixes: [''],
    present: ['soy', 'eres', 'sos', 'es', 'somos', 'sois', 'son'],
    pretFull: ['fui', 'fuiste', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    impFull: ['era', 'eras', 'eras', 'era', 'éramos', 'erais', 'eran'],
    subjFull: ['sea', 'seas', 'seas', 'sea', 'seamos', 'seáis', 'sean'],
  },
  {
    base: 'ir',
    prefixes: [''],
    present: ['voy', 'vas', 'vas', 'va', 'vamos', 'vais', 'van'],
    pretFull: ['fui', 'fuiste', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
    impFull: ['iba', 'ibas', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'],
    subjFull: ['vaya', 'vayas', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'],
    gerund: 'yendo',
  },
  {
    base: 'dar',
    prefixes: [''],
    present: ['doy', 'das', 'das', 'da', 'damos', 'dais', 'dan'],
    pretFull: ['di', 'diste', 'diste', 'dio', 'dimos', 'disteis', 'dieron'],
    subjFull: ['dé', 'des', 'des', 'dé', 'demos', 'deis', 'den'],
  },
  {
    base: 'estar',
    prefixes: [''],
    present: ['estoy', 'estás', 'estás', 'está', 'estamos', 'estáis', 'están'],
    pret: { stem: 'estuv', kind: 'u' },
    subjFull: ['esté', 'estés', 'estés', 'esté', 'estemos', 'estéis', 'estén'],
  },
  {
    base: 'haber',
    prefixes: [''],
    present: ['he', 'has', 'has', 'ha', 'hemos', 'habéis', 'han'],
    pret: { stem: 'hub', kind: 'u' },
    fut: 'habr',
    subjFull: ['haya', 'hayas', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan'],
  },
  { base: 'andar', prefixes: [''], pret: { stem: 'anduv', kind: 'u' } },
  {
    base: 'saber',
    prefixes: [''],
    yoForm: 'sé',
    pret: { stem: 'sup', kind: 'u' },
    fut: 'sabr',
    subjStem: 'sep',
  },
  { base: 'caber', prefixes: [''], yo: 'quep', pret: { stem: 'cup', kind: 'u' }, fut: 'cabr' },
  {
    base: 'poder',
    prefixes: [''],
    change: 'o>ue',
    pret: { stem: 'pud', kind: 'u' },
    fut: 'podr',
    gerund: 'pudiendo',
  },
  {
    base: 'querer',
    prefixes: [''],
    change: 'e>ie',
    pret: { stem: 'quis', kind: 'i' },
    fut: 'querr',
  },
  {
    base: 'tener',
    prefixes: ['', 'abs', 'con', 'de', 'entre', 'man', 'ob', 're', 'sos'],
    change: 'e>ie',
    yo: 'teng',
    pret: { stem: 'tuv', kind: 'u' },
    fut: 'tendr',
  },
  {
    base: 'venir',
    prefixes: ['', 'a', 'con', 'contra', 'de', 'inter', 'pre', 'pro', 're', 'sobre'],
    change: 'e>ie',
    yo: 'veng',
    pret: { stem: 'vin', kind: 'i' },
    fut: 'vendr',
  },
  {
    base: 'poner',
    prefixes: [
      '', 'com', 'contra', 'de', 'dis', 'ex', 'im', 'inter', 'op', 'pos', 'pro', 're',
      'sobre', 'su', 'super', 'trans', 'yuxta',
    ],
    yo: 'pong',
    pret: { stem: 'pus', kind: 'u' },
    fut: 'pondr',
    participle: 'puesto',
  },
  {
    base: 'hacer',
    prefixes: ['', 'contra', 'des', 'mal', 're'],
    yo: 'hag',
    pret: { stem: 'hic', kind: 'i' },
    fut: 'har',
    participle: 'hecho',
  },
  {
    base: 'facer',
    prefixes: ['satis'],
    yo: 'fag',
    pret: { stem: 'fic', kind: 'i' },
    fut: 'far',
    participle: 'fecho',
  },
  {
    base: 'decir',
    prefixes: ['', 'contra', 'des', 'pre'],
    change: 'e>i',
    yo: 'dig',
    pret: { stem: 'dij', kind: 'j' },
    fut: 'dir',
    participle: 'dicho',
  },
  {
    // same as decir except the future and conditional stay regular
    base: 'decir',
    prefixes: ['ben', 'mal'],
    change: 'e>i',
    yo: 'dig',
    pret: { stem: 'dij', kind: 'j' },
  },
  {
    base: 'traer',
    prefixes: ['', 'abs', 'a', 'con', 'dis', 'ex', 're', 'sus'],
    yo: 'traig',
    pret: { stem: 'traj', kind: 'j' },
  },
  { base: 'caer', prefixes: ['', 'de', 're'], yo: 'caig' },
  { base: 'salir', prefixes: ['', 'sobre'], yo: 'salg', fut: 'saldr' },
  { base: 'valer', prefixes: ['', 'equi'], yo: 'valg', fut: 'valdr' },
  {
    base: 'ver',
    prefixes: ['', 'entre', 'pre', 're'],
    yoForm: 'veo',
    impStem: 've',
    participle: 'visto',
  },
  { base: 'oír', prefixes: ['', 'des', 'entre'], yo: 'oig', bootStem: 'oy' },
  { base: 'reír', prefixes: ['', 'son'], bootStem: 'rí', laugh: 'r', gerund: 'riendo' },
  {
    base: 'freír',
    prefixes: ['', 'so'],
    bootStem: 'frí',
    laugh: 'fr',
    gerund: 'friendo',
    participle: 'frito',
  },
  // Irregular only in the past participle
  { base: 'morir', prefixes: [''], participle: 'muerto' },
  { base: 'romper', prefixes: [''], participle: 'roto' },
  { base: 'abrir', prefixes: ['', 'entre', 're'], participle: 'abierto' },
  { base: 'cubrir', prefixes: ['', 'des', 'en', 're'], participle: 'cubierto' },
  {
    base: 'scribir',
    prefixes: ['e', 'de', 'in', 'su', 'tran', 'pre', 'pro', 'ree'],
    participle: 'scrito',
  },
]

// Written with an accent only because they are two syllables; as single
// syllables the modern spelling drops it. Compared as whole words, so
// "prevéis" and "preví" are untouched.
const MONOSYLLABLE = {
  véis: 'veis',
  vés: 'ves',
  ví: 'vi',
  vió: 'vio',
  huí: 'hui',
  fié: 'fie',
  lié: 'lie',
  guié: 'guie',
  rió: 'rio',
  frió: 'frio',
  guió: 'guio',
  lió: 'lio',
  fió: 'fio',
}

function parse(raw) {
  if (typeof raw !== 'string') return null
  let inf = raw.trim().toLowerCase().normalize('NFC')
  let reflexive = false
  if (inf.length >= 4 && inf.endsWith('se')) {
    reflexive = true
    inf = inf.slice(0, -2)
  }
  if (!/^[a-záéíóúüñ]*(ar|er|ir|ír)$/.test(inf)) return null

  const type = inf.slice(-2).replace('ír', 'ir')
  const stem = inf.slice(0, -2)
  const plainInfinitive = stem + type

  let family = null
  let prefix = ''
  for (const f of FAMILIES) {
    if (!inf.endsWith(f.base)) continue
    const p = inf.slice(0, inf.length - f.base.length)
    if (f.prefixes.includes(p)) {
      family = f
      prefix = p
      break
    }
  }

  return {
    inf,
    reflexive,
    type,
    stem,
    plainInfinitive,
    accentedIr: inf.endsWith('ír'),
    family,
    prefix,
    change: family?.change ?? STEM_CHANGE[inf] ?? null,
  }
}

function replaceLast(str, find, repl) {
  const i = str.lastIndexOf(find)
  return i === -1 ? str : str.slice(0, i) + repl + str.slice(i + find.length)
}

function applyChange(stem, change) {
  const [from, to] = change.split('>')
  return replaceLast(stem, from, to)
}

const isUir = (c) => c.type === 'ir' && /[^gq]u$/.test(c.stem)

function bootStem(c) {
  if (c.family?.bootStem) return c.prefix + c.family.bootStem
  if (c.change) return applyChange(c.stem, c.change)
  if (isUir(c)) return `${c.stem}y`
  if (c.type === 'ar') {
    if (ACCENTED_IAR.has(c.inf)) return `${c.stem.slice(0, -1)}í`
    if (ACCENTED_UAR.has(c.inf)) return `${c.stem.slice(0, -1)}ú`
  }
  return c.stem
}

function yoPresent(c, boot) {
  const f = c.family
  if (f?.yoForm) return c.prefix + f.yoForm
  if (f?.yo) return `${c.prefix}${f.yo}o`
  const end = c.plainInfinitive.slice(-3)
  if (end === 'ger' || end === 'gir') return `${boot.slice(0, -1)}jo`
  if (end === 'uir' && /gu$/.test(boot)) return `${boot.slice(0, -1)}o`
  if (end === 'uir' && /qu$/.test(boot)) return `${boot.slice(0, -2)}co`
  if (end === 'cer' || end === 'cir') {
    if (YO_ZO.has(c.inf)) return `${boot.slice(0, -1)}zo`
    const before = boot[boot.length - 2]
    return /[aeiouáéíóú]/.test(before) ? `${boot.slice(0, -1)}zco` : `${boot.slice(0, -1)}zo`
  }
  return `${boot}o`
}

function present(c) {
  const f = c.family
  if (f?.present) return f.present.map((x) => c.prefix + x)

  const boot = bootStem(c)
  const ends = [...ENDINGS.present[c.type]]
  if (c.accentedIr) {
    ends[4] = 'ímos'
  }
  const forms = PERSONS.map((p, i) => {
    if (p === 'yo') return yoPresent(c, boot)
    const useBoot = p === 'tu' || p === 'el' || p === 'ellos'
    return (useBoot ? boot : c.stem) + ends[i]
  })
  // reír/freír: nosotros reímos, vosotros/vos reís, while the stressed stem is rí-
  if (f?.laugh) {
    const root = c.prefix + f.laugh
    forms[2] = `${root}eís`
    forms[4] = `${root}eímos`
    forms[5] = `${root}eís`
  }
  // ver has no written accents (ves, ve, ven); its compounds do (prevés, prevé, prevén)
  if (f?.base === 'ver' && c.prefix) {
    forms[1] = `${c.prefix}vés`
    forms[3] = `${c.prefix}vé`
    forms[6] = `${c.prefix}vén`
  }
  return forms
}

// Third-person stem shift in -ir verbs: pedir→pidió, dormir→durmió.
function pretThirdStem(c) {
  if (c.type !== 'ir' || !c.change) return c.stem
  const [from] = c.change.split('>')
  if (c.change === 'i>ie' || c.change === 'u>ue') return c.stem
  if (from === 'e') return replaceLast(c.stem, 'e', 'i')
  if (from === 'o') return replaceLast(c.stem, 'o', 'u')
  return c.stem
}

function strongPreterite(c, { stem, kind }) {
  const ends = kind === 'j' ? ENDINGS.preterite.strongJ : ENDINGS.preterite.strong
  const root = c.prefix + stem
  return ends.map((e) => {
    // hacer→hizo: c becomes z before o
    if (e === 'o' && root.endsWith('c')) return `${root.slice(0, -1)}zo`
    return root + e
  })
}

function preterite(c) {
  const f = c.family
  if (f?.pretFull) return f.pretFull.map((x) => c.prefix + x)
  if (f?.pret) return strongPreterite(c, f.pret)
  if (c.inf.endsWith('ducir')) {
    return strongPreterite(c, { stem: `${c.inf.slice(0, -3)}j`, kind: 'j' })
  }

  if (f?.laugh) {
    const root = c.prefix + f.laugh
    return [
      `${root}eí`, `${root}eíste`, `${root}eíste`, `${root}ió`,
      `${root}eímos`, `${root}eísteis`, `${root}ieron`,
    ]
  }

  if (c.type === 'ar') {
    const ends = ENDINGS.preterite.ar
    return PERSONS.map((p, i) => {
      if (p !== 'yo') return c.stem + ends[i]
      if (c.stem.endsWith('gu')) return `${c.stem.slice(0, -1)}üé`
      if (c.stem.endsWith('c')) return `${c.stem.slice(0, -1)}qué`
      if (c.stem.endsWith('g')) return `${c.stem}ué`
      if (c.stem.endsWith('z')) return `${c.stem.slice(0, -1)}cé`
      return `${c.stem}é`
    })
  }

  const third = pretThirdStem(c)
  let ends = ENDINGS.preterite.er
  if (/[aeo]$/.test(c.stem)) ends = ENDINGS.preterite.hiatus
  else if (isUir(c)) ends = ENDINGS.preterite.uir
  return PERSONS.map((p, i) => {
    const useThird = p === 'el' || p === 'ellos'
    const s = useThird ? third : c.stem
    if (useThird && /(ñ|ll)$/.test(s)) return s + (p === 'el' ? 'ó' : 'eron')
    return s + ends[i]
  })
}

function imperfect(c) {
  const f = c.family
  if (f?.impFull) return f.impFull.map((x) => c.prefix + x)
  const stem = f?.impStem ? c.prefix + f.impStem : c.stem
  const ends = c.type === 'ar' ? ENDINGS.imperfect.ar : ENDINGS.imperfect.er
  return ends.map((e) => stem + e)
}

function futureStem(c) {
  return c.family?.fut ? c.prefix + c.family.fut : c.plainInfinitive
}

function gerundOf(c) {
  const f = c.family
  if (f?.gerund) return c.prefix + f.gerund
  if (c.type === 'ar') return `${c.stem}ando`
  const s = c.type === 'ir' ? pretThirdStem(c) : c.stem
  if (/[aeo]$/.test(s) || isUir(c)) return `${s}yendo`
  if (/(ñ|ll)$/.test(s)) return `${s}endo`
  return `${s}iendo`
}

function participleOf(c) {
  const f = c.family
  if (f?.participle) return c.prefix + f.participle
  // volver, devolver, resolver, envolver...
  if (c.inf.endsWith('olver')) return `${c.inf.slice(0, -5)}uelto`
  if (c.type === 'ar') return `${c.stem}ado`
  return /[aeo]$/.test(c.stem) ? `${c.stem}ído` : `${c.stem}ido`
}

// The stem every subjunctive form is built from: the yo form minus its -o.
// Persons that don't take a stem change (nosotros, vosotros) start from the
// unchanged stem, except -ir verbs, which shift instead (durmamos).
function subjunctiveStems(c) {
  const f = c.family
  if (f?.subjStem) return [c.prefix + f.subjStem, c.prefix + f.subjStem]
  const drop = (form) => form.slice(0, -1)
  const boot = drop(yoPresent(c, bootStem(c)))
  let plain
  if (c.type === 'ir' && isUir(c)) plain = boot
  else if (c.type === 'ir' && c.change) plain = drop(yoPresent(c, pretThirdStem(c)))
  else plain = drop(yoPresent(c, c.stem))
  return [boot, plain]
}

// -ar verbs take -e endings, so the stem spells to keep its sound.
function respell(stem) {
  if (stem.endsWith('gu')) return `${stem.slice(0, -1)}ü`
  if (stem.endsWith('c')) return `${stem.slice(0, -1)}qu`
  if (stem.endsWith('g')) return `${stem}u`
  if (stem.endsWith('z')) return `${stem.slice(0, -1)}c`
  return stem
}

function presentSubjunctive(c) {
  const f = c.family
  if (f?.subjFull) return f.subjFull.map((x) => c.prefix + x)
  if (f?.laugh) {
    const root = c.prefix + f.laugh
    return ['ía', 'ías', 'ías', 'ía', 'iamos', 'iais', 'ían'].map((e) => root + e)
  }
  const [boot, plain] = subjunctiveStems(c)
  const ends = c.type === 'ar' ? ENDINGS.subjunctive.ar : ENDINGS.subjunctive.er
  return PERSONS.map((p, i) => {
    const stem = p === 'nosotros' || p === 'vosotros' ? plain : boot
    return (c.type === 'ar' ? respell(stem) : stem) + ends[i]
  })
}

const ACCENTED = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }

// Built from the ellos preterite, so every irregular preterite carries over.
function imperfectSubjunctive(c) {
  const stem = preterite(c)[6].slice(0, -3)
  return ENDINGS.imperfectSubjunctive.map((e, i) =>
    PERSONS[i] === 'nosotros' ? `${stem.slice(0, -1)}${ACCENTED[stem.slice(-1)]}${e}` : stem + e,
  )
}

const FORMS = {
  present,
  preterite,
  imperfect,
  future: (c) => ENDINGS.future.map((e) => futureStem(c) + e),
  conditional: (c) => ENDINGS.conditional.map((e) => futureStem(c) + e),
  presentProgressive: (c) => ESTAR_PRESENT.map((e) => `${e} ${gerundOf(c)}`),
  presentPerfect: (c) => HABER_PRESENT.map((h) => `${h} ${participleOf(c)}`),
  pastPerfect: (c) => HABER_IMPERFECT.map((h) => `${h} ${participleOf(c)}`),
  presentSubjunctive,
  imperfectSubjunctive,
}

// Returns { yo, tu, vos, el, nosotros, vosotros, ellos } or null if `verb` is
// not a recognisable infinitive or `tense` is unknown. Reflexive infinitives
// (lavarse) come back with the pronoun attached ("me lavo").
export function conjugate(verb, tense) {
  const make = FORMS[tense]
  if (!make) return null
  const c = parse(verb)
  if (!c) return null

  const out = {}
  make(c).forEach((form, i) => {
    const fixed = MONOSYLLABLE[form] ?? form
    out[PERSONS[i]] = c.reflexive ? `${REFLEXIVE_PRONOUNS[i]} ${fixed}` : fixed
  })
  return out
}

export function conjugateAll(verb, tenses = TENSES) {
  if (!parse(verb)) return null
  return Object.fromEntries(tenses.map((t) => [t, conjugate(verb, t)]))
}

// The two non-finite forms used by the compound tenses, or null for non-verbs.
export function nonFiniteForms(verb) {
  const c = parse(verb)
  return c ? { gerund: gerundOf(c), participle: participleOf(c) } : null
}

// Cheap check for filtering a deck down to its verbs.
export function isInfinitive(verb) {
  return parse(verb) !== null
}
