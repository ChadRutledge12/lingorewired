import test from 'node:test'
import assert from 'node:assert/strict'
import { conjugate, conjugateAll, isInfinitive, personsFor, PERSONS } from './conjugate.js'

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
]

for (const [verb, tense, expected] of CASES) {
  test(`${verb} ${tense}`, () => {
    const got = conjugate(verb, tense)
    assert.ok(got, 'conjugate returned null')
    assert.equal(PERSONS.map((p) => got[p]).join(' ').replace(/\s+/g, ' '), expected.replace(/\s+/g, ' '))
  })
}

test('non-verbs return null', () => {
  for (const bad of ['casa', 'tener que', '', '  ', 'pase', null, undefined, 42]) {
    assert.equal(conjugate(bad, 'present'), null, String(bad))
    assert.equal(isInfinitive(bad), false, String(bad))
  }
})

test('unknown tense returns null', () => {
  assert.equal(conjugate('hablar', 'subjunctive'), null)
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
  assert.deepEqual(Object.keys(all), ['present', 'preterite', 'imperfect', 'future', 'conditional'])
})

test('personsFor hides vos and vosotros unless asked', () => {
  assert.deepEqual(personsFor(), ['yo', 'tu', 'el', 'nosotros', 'ellos'])
  assert.deepEqual(personsFor({ vos: true }), ['yo', 'tu', 'vos', 'el', 'nosotros', 'ellos'])
  assert.deepEqual(personsFor({ vosotros: true }), ['yo', 'tu', 'el', 'nosotros', 'vosotros', 'ellos'])
})
