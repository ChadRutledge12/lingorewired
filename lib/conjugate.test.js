import test from 'node:test'
import assert from 'node:assert/strict'
import { conjugate, conjugateAll, isInfinitive, nonFiniteForms, personsFor, PERSONS, TENSES } from './conjugate.js'

// [verb, tense, "yo tú vos él nosotros vosotros ellos"]
const CASES = [
  ['hablar', 'present', 'hablo hablas hablás habla hablamos habláis hablan'],
  ['hablar', 'preterite', 'hablé hablaste hablaste habló hablamos hablasteis hablaron'],
  ['hablar', 'imperfect', 'hablaba hablabas hablabas hablaba hablábamos hablabais hablaban'],
  ['hablar', 'future', 'hablaré hablarás hablarás hablará hablaremos hablaréis hablarán'],
  ['hablar', 'conditional', 'hablaría hablarías hablarías hablaría hablaríamos hablaríais hablarían'],
  ['comer', 'present', 'como comes comés come comemos coméis comen'],
  ['comer', 'preterite', 'comí comiste comiste comió comimos comisteis comieron'],
  ['vivir', 'present', 'vivo vives vivís vive vivimos vivís viven'],
  ['pensar', 'present', 'pienso piensas pensás piensa pensamos pensáis piensan'],
  ['empezar', 'present', 'empiezo empiezas empezás empieza empezamos empezáis empiezan'],
  ['empezar', 'preterite', 'empecé empezaste empezaste empezó empezamos empezasteis empezaron'],
  ['dormir', 'present', 'duermo duermes dormís duerme dormimos dormís duermen'],
  ['dormir', 'preterite', 'dormí dormiste dormiste durmió dormimos dormisteis durmieron'],
  ['pedir', 'present', 'pido pides pedís pide pedimos pedís piden'],
  ['pedir', 'preterite', 'pedí pediste pediste pidió pedimos pedisteis pidieron'],
  ['sentir', 'preterite', 'sentí sentiste sentiste sintió sentimos sentisteis sintieron'],
  ['jugar', 'present', 'juego juegas jugás juega jugamos jugáis juegan'],
  ['jugar', 'preterite', 'jugué jugaste jugaste jugó jugamos jugasteis jugaron'],
  ['buscar', 'preterite', 'busqué buscaste buscaste buscó buscamos buscasteis buscaron'],
  ['llegar', 'preterite', 'llegué llegaste llegaste llegó llegamos llegasteis llegaron'],
  ['averiguar', 'preterite', 'averigüé averiguaste averiguaste averiguó averiguamos averiguasteis averiguaron'],
  ['leer', 'preterite', 'leí leíste leíste leyó leímos leísteis leyeron'],
  ['caer', 'present', 'caigo caes caés cae caemos caéis caen'],
  ['caer', 'preterite', 'caí caíste caíste cayó caímos caísteis cayeron'],
  ['construir', 'present', 'construyo construyes construís construye construimos construís construyen'],
  ['construir', 'preterite', 'construí construiste construiste construyó construimos construisteis construyeron'],
  ['huir', 'preterite', 'hui huiste huiste huyó huimos huisteis huyeron'],
  ['conocer', 'present', 'conozco conoces conocés conoce conocemos conocéis conocen'],
  ['conducir', 'present', 'conduzco conduces conducís conduce conducimos conducís conducen'],
  ['conducir', 'preterite', 'conduje condujiste condujiste condujo condujimos condujisteis condujeron'],
  ['vencer', 'present', 'venzo vences vencés vence vencemos vencéis vencen'],
  ['escoger', 'present', 'escojo escoges escogés escoge escogemos escogéis escogen'],
  ['corregir', 'present', 'corrijo corriges corregís corrige corregimos corregís corrigen'],
  ['seguir', 'present', 'sigo sigues seguís sigue seguimos seguís siguen'],
  ['seguir', 'preterite', 'seguí seguiste seguiste siguió seguimos seguisteis siguieron'],
  ['teñir', 'preterite', 'teñí teñiste teñiste tiñó teñimos teñisteis tiñeron'],
  ['oír', 'present', 'oigo oyes oís oye oímos oís oyen'],
  ['oír', 'preterite', 'oí oíste oíste oyó oímos oísteis oyeron'],
  ['reír', 'present', 'río ríes reís ríe reímos reís ríen'],
  ['reír', 'preterite', 'reí reíste reíste rio reímos reísteis rieron'],
  ['sonreír', 'preterite', 'sonreí sonreíste sonreíste sonrió sonreímos sonreísteis sonrieron'],
  ['reír', 'future', 'reiré reirás reirás reirá reiremos reiréis reirán'],
  ['enviar', 'present', 'envío envías enviás envía enviamos enviáis envían'],
  ['continuar', 'present', 'continúo continúas continuás continúa continuamos continuáis continúan'],
  ['estudiar', 'present', 'estudio estudias estudiás estudia estudiamos estudiáis estudian'],
  ['oler', 'present', 'huelo hueles olés huele olemos oléis huelen'],
  ['ser', 'present', 'soy eres sos es somos sois son'],
  ['ser', 'imperfect', 'era eras eras era éramos erais eran'],
  ['ser', 'preterite', 'fui fuiste fuiste fue fuimos fuisteis fueron'],
  ['ser', 'future', 'seré serás serás será seremos seréis serán'],
  ['estar', 'present', 'estoy estás estás está estamos estáis están'],
  ['estar', 'preterite', 'estuve estuviste estuviste estuvo estuvimos estuvisteis estuvieron'],
  ['ir', 'present', 'voy vas vas va vamos vais van'],
  ['ir', 'preterite', 'fui fuiste fuiste fue fuimos fuisteis fueron'],
  ['ir', 'imperfect', 'iba ibas ibas iba íbamos ibais iban'],
  ['ir', 'future', 'iré irás irás irá iremos iréis irán'],
  ['dar', 'present', 'doy das das da damos dais dan'],
  ['dar', 'preterite', 'di diste diste dio dimos disteis dieron'],
  ['ver', 'present', 'veo ves ves ve vemos veis ven'],
  ['ver', 'preterite', 'vi viste viste vio vimos visteis vieron'],
  ['ver', 'imperfect', 'veía veías veías veía veíamos veíais veían'],
  ['prever', 'present', 'preveo prevés prevés prevé prevemos prevéis prevén'],
  ['prever', 'preterite', 'preví previste previste previó previmos previsteis previeron'],
  ['tener', 'present', 'tengo tienes tenés tiene tenemos tenéis tienen'],
  ['tener', 'preterite', 'tuve tuviste tuviste tuvo tuvimos tuvisteis tuvieron'],
  ['tener', 'future', 'tendré tendrás tendrás tendrá tendremos tendréis tendrán'],
  ['tener', 'conditional', 'tendría tendrías tendrías tendría tendríamos tendríais tendrían'],
  ['mantener', 'present', 'mantengo mantienes mantenés mantiene mantenemos mantenéis mantienen'],
  ['venir', 'present', 'vengo vienes venís viene venimos venís vienen'],
  ['venir', 'preterite', 'vine viniste viniste vino vinimos vinisteis vinieron'],
  ['venir', 'future', 'vendré vendrás vendrás vendrá vendremos vendréis vendrán'],
  ['poner', 'present', 'pongo pones ponés pone ponemos ponéis ponen'],
  ['poner', 'preterite', 'puse pusiste pusiste puso pusimos pusisteis pusieron'],
  ['proponer', 'future', 'propondré propondrás propondrás propondrá propondremos propondréis propondrán'],
  ['hacer', 'present', 'hago haces hacés hace hacemos hacéis hacen'],
  ['hacer', 'preterite', 'hice hiciste hiciste hizo hicimos hicisteis hicieron'],
  ['hacer', 'future', 'haré harás harás hará haremos haréis harán'],
  ['satisfacer', 'preterite', 'satisfice satisficiste satisficiste satisfizo satisficimos satisficisteis satisficieron'],
  ['decir', 'present', 'digo dices decís dice decimos decís dicen'],
  ['decir', 'preterite', 'dije dijiste dijiste dijo dijimos dijisteis dijeron'],
  ['decir', 'future', 'diré dirás dirás dirá diremos diréis dirán'],
  ['bendecir', 'future', 'bendeciré bendecirás bendecirás bendecirá bendeciremos bendeciréis bendecirán'],
  ['traer', 'present', 'traigo traes traés trae traemos traéis traen'],
  ['traer', 'preterite', 'traje trajiste trajiste trajo trajimos trajisteis trajeron'],
  ['salir', 'present', 'salgo sales salís sale salimos salís salen'],
  ['salir', 'future', 'saldré saldrás saldrás saldrá saldremos saldréis saldrán'],
  ['saber', 'present', 'sé sabes sabés sabe sabemos sabéis saben'],
  ['saber', 'preterite', 'supe supiste supiste supo supimos supisteis supieron'],
  ['saber', 'future', 'sabré sabrás sabrás sabrá sabremos sabréis sabrán'],
  ['poder', 'present', 'puedo puedes podés puede podemos podéis pueden'],
  ['poder', 'preterite', 'pude pudiste pudiste pudo pudimos pudisteis pudieron'],
  ['poder', 'future', 'podré podrás podrás podrá podremos podréis podrán'],
  ['querer', 'present', 'quiero quieres querés quiere queremos queréis quieren'],
  ['querer', 'preterite', 'quise quisiste quisiste quiso quisimos quisisteis quisieron'],
  ['querer', 'future', 'querré querrás querrás querrá querremos querréis querrán'],
  ['caber', 'present', 'quepo cabes cabés cabe cabemos cabéis caben'],
  ['andar', 'preterite', 'anduve anduviste anduviste anduvo anduvimos anduvisteis anduvieron'],
  ['volver', 'present', 'vuelvo vuelves volvés vuelve volvemos volvéis vuelven'],
  ['lavarse', 'present', 'me lavo te lavas te lavás se lava nos lavamos os laváis se lavan'],
  ['irse', 'present', 'me voy te vas te vas se va nos vamos os vais se van'],
  ['ponerse', 'present', 'me pongo te pones te ponés se pone nos ponemos os ponéis se ponen'],
  ['sentarse', 'present', 'me siento te sientas te sentás se sienta nos sentamos os sentáis se sientan'],
  ['hablar', 'presentProgressive', 'estoy hablando estás hablando estás hablando está hablando estamos hablando estáis hablando están hablando'],
  ['dormir', 'presentProgressive', 'estoy durmiendo estás durmiendo estás durmiendo está durmiendo estamos durmiendo estáis durmiendo están durmiendo'],
  ['leer', 'presentProgressive', 'estoy leyendo estás leyendo estás leyendo está leyendo estamos leyendo estáis leyendo están leyendo'],
  ['ir', 'presentProgressive', 'estoy yendo estás yendo estás yendo está yendo estamos yendo estáis yendo están yendo'],
  ['lavarse', 'presentProgressive', 'me estoy lavando te estás lavando te estás lavando se está lavando nos estamos lavando os estáis lavando se están lavando'],
  ['hablar', 'presentPerfect', 'he hablado has hablado has hablado ha hablado hemos hablado habéis hablado han hablado'],
  ['escribir', 'presentPerfect', 'he escrito has escrito has escrito ha escrito hemos escrito habéis escrito han escrito'],
  ['volver', 'presentPerfect', 'he vuelto has vuelto has vuelto ha vuelto hemos vuelto habéis vuelto han vuelto'],
  ['hacer', 'presentPerfect', 'he hecho has hecho has hecho ha hecho hemos hecho habéis hecho han hecho'],
  ['lavarse', 'presentPerfect', 'me he lavado te has lavado te has lavado se ha lavado nos hemos lavado os habéis lavado se han lavado'],
  ['comer', 'pastPerfect', 'había comido habías comido habías comido había comido habíamos comido habíais comido habían comido'],
  ['ver', 'pastPerfect', 'había visto habías visto habías visto había visto habíamos visto habíais visto habían visto'],
  ['romper', 'pastPerfect', 'había roto habías roto habías roto había roto habíamos roto habíais roto habían roto'],
  ['hablar', 'presentSubjunctive', 'hable hables hables hable hablemos habléis hablen'],
  ['comer', 'presentSubjunctive', 'coma comas comas coma comamos comáis coman'],
  ['vivir', 'presentSubjunctive', 'viva vivas vivas viva vivamos viváis vivan'],
  ['tener', 'presentSubjunctive', 'tenga tengas tengas tenga tengamos tengáis tengan'],
  ['pensar', 'presentSubjunctive', 'piense pienses pienses piense pensemos penséis piensen'],
  ['poder', 'presentSubjunctive', 'pueda puedas puedas pueda podamos podáis puedan'],
  ['dormir', 'presentSubjunctive', 'duerma duermas duermas duerma durmamos durmáis duerman'],
  ['pedir', 'presentSubjunctive', 'pida pidas pidas pida pidamos pidáis pidan'],
  ['sentir', 'presentSubjunctive', 'sienta sientas sientas sienta sintamos sintáis sientan'],
  ['ir', 'presentSubjunctive', 'vaya vayas vayas vaya vayamos vayáis vayan'],
  ['ser', 'presentSubjunctive', 'sea seas seas sea seamos seáis sean'],
  ['estar', 'presentSubjunctive', 'esté estés estés esté estemos estéis estén'],
  ['dar', 'presentSubjunctive', 'dé des des dé demos deis den'],
  ['saber', 'presentSubjunctive', 'sepa sepas sepas sepa sepamos sepáis sepan'],
  ['haber', 'presentSubjunctive', 'haya hayas hayas haya hayamos hayáis hayan'],
  ['conocer', 'presentSubjunctive', 'conozca conozcas conozcas conozca conozcamos conozcáis conozcan'],
  ['buscar', 'presentSubjunctive', 'busque busques busques busque busquemos busquéis busquen'],
  ['llegar', 'presentSubjunctive', 'llegue llegues llegues llegue lleguemos lleguéis lleguen'],
  ['empezar', 'presentSubjunctive', 'empiece empieces empieces empiece empecemos empecéis empiecen'],
  ['jugar', 'presentSubjunctive', 'juegue juegues juegues juegue juguemos juguéis jueguen'],
  ['averiguar', 'presentSubjunctive', 'averigüe averigües averigües averigüe averigüemos averigüéis averigüen'],
  ['construir', 'presentSubjunctive', 'construya construyas construyas construya construyamos construyáis construyan'],
  ['seguir', 'presentSubjunctive', 'siga sigas sigas siga sigamos sigáis sigan'],
  ['escoger', 'presentSubjunctive', 'escoja escojas escojas escoja escojamos escojáis escojan'],
  ['oír', 'presentSubjunctive', 'oiga oigas oigas oiga oigamos oigáis oigan'],
  ['ver', 'presentSubjunctive', 'vea veas veas vea veamos veáis vean'],
  ['hacer', 'presentSubjunctive', 'haga hagas hagas haga hagamos hagáis hagan'],
  ['decir', 'presentSubjunctive', 'diga digas digas diga digamos digáis digan'],
  ['venir', 'presentSubjunctive', 'venga vengas vengas venga vengamos vengáis vengan'],
  ['salir', 'presentSubjunctive', 'salga salgas salgas salga salgamos salgáis salgan'],
  ['enviar', 'presentSubjunctive', 'envíe envíes envíes envíe enviemos enviéis envíen'],
  ['lavarse', 'presentSubjunctive', 'me lave te laves te laves se lave nos lavemos os lavéis se laven'],
  ['hablar', 'imperfectSubjunctive', 'hablara hablaras hablaras hablara habláramos hablarais hablaran'],
  ['comer', 'imperfectSubjunctive', 'comiera comieras comieras comiera comiéramos comierais comieran'],
  ['tener', 'imperfectSubjunctive', 'tuviera tuvieras tuvieras tuviera tuviéramos tuvierais tuvieran'],
  ['ir', 'imperfectSubjunctive', 'fuera fueras fueras fuera fuéramos fuerais fueran'],
  ['ser', 'imperfectSubjunctive', 'fuera fueras fueras fuera fuéramos fuerais fueran'],
  ['dar', 'imperfectSubjunctive', 'diera dieras dieras diera diéramos dierais dieran'],
  ['ver', 'imperfectSubjunctive', 'viera vieras vieras viera viéramos vierais vieran'],
  ['decir', 'imperfectSubjunctive', 'dijera dijeras dijeras dijera dijéramos dijerais dijeran'],
  ['dormir', 'imperfectSubjunctive', 'durmiera durmieras durmieras durmiera durmiéramos durmierais durmieran'],
  ['pedir', 'imperfectSubjunctive', 'pidiera pidieras pidieras pidiera pidiéramos pidierais pidieran'],
  ['leer', 'imperfectSubjunctive', 'leyera leyeras leyeras leyera leyéramos leyerais leyeran'],
  ['estar', 'imperfectSubjunctive', 'estuviera estuvieras estuvieras estuviera estuviéramos estuvierais estuvieran'],
  ['poder', 'imperfectSubjunctive', 'pudiera pudieras pudieras pudiera pudiéramos pudierais pudieran'],
  ['hacer', 'imperfectSubjunctive', 'hiciera hicieras hicieras hiciera hiciéramos hicierais hicieran'],
  ['querer', 'imperfectSubjunctive', 'quisiera quisieras quisieras quisiera quisiéramos quisierais quisieran'],
  ['traer', 'imperfectSubjunctive', 'trajera trajeras trajeras trajera trajéramos trajerais trajeran'],
  ['conducir', 'imperfectSubjunctive', 'condujera condujeras condujeras condujera condujéramos condujerais condujeran'],
  ['andar', 'imperfectSubjunctive', 'anduviera anduvieras anduvieras anduviera anduviéramos anduvierais anduvieran'],
]

for (const [verb, tense, expected] of CASES) {
  test(`${verb} ${tense}`, () => {
    const got = conjugate(verb, tense)
    assert.ok(got, 'conjugate returned null')
    assert.equal(PERSONS.map((p) => got[p]).join(' ').replace(/\s+/g, ' '), expected.replace(/\s+/g, ' '))
  })
}

const GERUNDS = {
  hablar: 'hablando', comer: 'comiendo', vivir: 'viviendo', dormir: 'durmiendo', pedir: 'pidiendo',
  leer: 'leyendo', caer: 'cayendo', traer: 'trayendo', oír: 'oyendo', construir: 'construyendo',
  ir: 'yendo', decir: 'diciendo', venir: 'viniendo', poder: 'pudiendo', reír: 'riendo',
  sonreír: 'sonriendo', teñir: 'tiñendo', ver: 'viendo', ser: 'siendo', tener: 'teniendo',
  seguir: 'siguiendo', morir: 'muriendo', estar: 'estando', jugar: 'jugando',
}
const PARTICIPLES = {
  hablar: 'hablado', comer: 'comido', vivir: 'vivido', leer: 'leído', oír: 'oído', caer: 'caído',
  traer: 'traído', creer: 'creído', construir: 'construido', huir: 'huido', abrir: 'abierto',
  cubrir: 'cubierto', descubrir: 'descubierto', decir: 'dicho', predecir: 'predicho',
  escribir: 'escrito', describir: 'descrito', hacer: 'hecho', deshacer: 'deshecho',
  satisfacer: 'satisfecho', morir: 'muerto', poner: 'puesto', proponer: 'propuesto',
  romper: 'roto', ver: 'visto', prever: 'previsto', volver: 'vuelto', devolver: 'devuelto',
  resolver: 'resuelto', ser: 'sido', ir: 'ido', bendecir: 'bendecido', reír: 'reído', freír: 'frito',
  sofreír: 'sofrito',
}

for (const [verb, gerund] of Object.entries(GERUNDS)) {
  test(`gerund of ${verb}`, () => assert.equal(nonFiniteForms(verb).gerund, gerund))
}
for (const [verb, participle] of Object.entries(PARTICIPLES)) {
  test(`participle of ${verb}`, () => assert.equal(nonFiniteForms(verb).participle, participle))
}

test('every tense returns all seven persons for a regular and an irregular verb', () => {
  for (const verb of ['hablar', 'tener', 'ir']) {
    for (const tense of TENSES) {
      const forms = conjugate(verb, tense)
      assert.deepEqual(Object.keys(forms), PERSONS, `${verb} ${tense}`)
      for (const p of PERSONS) assert.ok(forms[p], `${verb} ${tense} ${p}`)
    }
  }
})

test('nonFiniteForms is null for non-verbs', () => {
  assert.equal(nonFiniteForms('casa'), null)
})

test('non-verbs return null', () => {
  for (const bad of ['casa', 'tener que', '', '  ', 'pase', null, undefined, 42]) {
    assert.equal(conjugate(bad, 'present'), null, String(bad))
    assert.equal(isInfinitive(bad), false, String(bad))
  }
})

test('unknown tense returns null', () => {
  assert.equal(conjugate('hablar', 'subjunctive'), null)
  assert.equal(conjugate('hablar', 'bogus'), null)
})

test('compounds only match their real prefixes', () => {
  // volver ends in "ver" and guardar ends in "dar" but are not compounds of them
  assert.equal(conjugate('volver', 'preterite').yo, 'volví')
  assert.equal(conjugate('guardar', 'present').yo, 'guardo')
  assert.equal(conjugate('guardar', 'preterite').el, 'guardó')
})

test('input is trimmed and case-insensitive', () => {
  assert.equal(conjugate('  Hablar ', 'present').yo, 'hablo')
})

test('conjugateAll returns every tense', () => {
  const all = conjugateAll('hablar')
  assert.deepEqual(Object.keys(all), TENSES)
})

test('personsFor hides vos and vosotros unless asked', () => {
  assert.deepEqual(personsFor(), ['yo', 'tu', 'el', 'nosotros', 'ellos'])
  assert.deepEqual(personsFor({ vos: true }), ['yo', 'tu', 'vos', 'el', 'nosotros', 'ellos'])
  assert.deepEqual(personsFor({ vosotros: true }), ['yo', 'tu', 'el', 'nosotros', 'vosotros', 'ellos'])
})
