// Hand-written grammar guide for each Grammar Lab tense. Deliberately static:
// this is reference teaching, so it is written once by a person, not generated.
//
// Every example carries the verb and person it demonstrates (`v`, `p`), and
// grammarGuide.test.js checks that the engine's form for that verb, tense and
// person appears in the sentence, so a guide can never show a wrong form.

export const TENSE_INFO = {
  present: { label: 'Present', blurb: 'Habits, facts and what is happening now.' },
  preterite: { label: 'Preterite', blurb: 'Completed past actions.' },
  imperfect: { label: 'Imperfect', blurb: 'Ongoing or habitual past, and scenes.' },
  future: { label: 'Future', blurb: 'What will happen.' },
  conditional: { label: 'Conditional', blurb: 'What would happen; polite requests.' },
  presentProgressive: { label: 'Present progressive', blurb: 'What is in progress right now.' },
  presentPerfect: { label: 'Present perfect', blurb: 'What has happened, up to now.' },
  pastPerfect: { label: 'Past perfect', blurb: 'What had already happened before another past moment.' },
  presentSubjunctive: { label: 'Present subjunctive', blurb: 'Wishes, doubts, emotions and commands.' },
  imperfectSubjunctive: { label: 'Imperfect subjunctive', blurb: 'The past subjunctive, and "if" hypotheticals.' },
}

export const TENSE_GROUPS = [
  { label: 'Simple tenses', tenses: ['present', 'preterite', 'imperfect', 'future', 'conditional'] },
  { label: 'Perfect and progressive', tenses: ['presentProgressive', 'presentPerfect', 'pastPerfect'] },
  { label: 'Subjunctive', tenses: ['presentSubjunctive', 'imperfectSubjunctive'] },
]

const REGULAR = { caption: 'Regular verbs', verbs: ['hablar', 'comer', 'vivir'] }

export const GUIDE = {
  present: {
    title: 'Present (presente)',
    summary: 'What is true or happening now, and what you do regularly.',
    uses: [
      'Habits and routines.',
      'Facts and general truths.',
      'What is happening right now. Spanish often uses the simple present where English says "is ___ing".',
      'Planned or near-future events, usually with a time word such as mañana.',
      'How long something has been going on, with desde or hace: Vivo aquí desde 2020.',
    ],
    formation: [
      'Drop -ar, -er or -ir and add the endings in the table.',
      'Stem-changing verbs change the stressed vowel in yo, tú, él and ellos, but not in nosotros, vosotros or vos: pensar → pienso, pensamos. The patterns are e → ie (pensar), o → ue (poder), e → i (pedir). Jugar changes u → ue.',
      'Many verbs are irregular only in yo: tener → tengo, hacer → hago, salir → salgo, conocer → conozco, saber → sé, ver → veo, dar → doy.',
      'Verbs ending in -uir add y (construyo, construyes, construye, construyen). Verbs ending in -ger or -gir change g to j in yo (escojo).',
      'Fully irregular: ser, estar, ir, dar and haber.',
    ],
    watch: [
      'Do not apply the stem change to nosotros: say pensamos, not piensamos.',
      'Spanish uses the simple present for routines. Estar + gerund is for what is happening at this moment.',
    ],
    regional: [
      'Vos uses -ás, -és and -ís with no stem change: vos pensás, vos podés, vos pedís.',
      'Vosotros (Spain) uses -áis, -éis and -ís.',
    ],
    tables: [
      REGULAR,
      { caption: 'Stem-changing and irregular-yo verbs', verbs: ['pensar', 'poder', 'pedir', 'tener'] },
      { caption: 'Fully irregular', verbs: ['ser', 'estar', 'ir'] },
    ],
    examples: [
      { es: 'Todos los días desayuno a las ocho.', en: 'Every day I have breakfast at eight.', v: 'desayunar', p: 'yo' },
      { es: 'Mi hermano duerme poco durante la semana.', en: 'My brother sleeps little during the week.', v: 'dormir', p: 'el' },
      { es: 'Nosotros pensamos viajar en verano.', en: 'We are thinking of traveling in the summer.', v: 'pensar', p: 'nosotros' },
      { es: 'Yo no conozco a tus padres.', en: "I don't know your parents.", v: 'conocer', p: 'yo' },
      { es: 'Mañana salgo temprano del trabajo.', en: 'Tomorrow I leave work early.', v: 'salir', p: 'yo' },
      { es: 'Vivimos aquí desde hace cinco años.', en: 'We have lived here for five years.', v: 'vivir', p: 'nosotros' },
      { es: 'Vos podés llegar antes de las ocho.', en: 'You can arrive before eight.', v: 'poder', p: 'vos' },
    ],
  },

  preterite: {
    title: 'Preterite (pretérito indefinido)',
    summary: 'Completed actions in the past, seen as a whole.',
    uses: [
      'A single completed action: Ayer compré pan.',
      'A sequence of completed actions in a story.',
      'An action with a stated beginning, end or length: Estudié durante dos horas.',
      'A change or reaction at a moment in time: De repente supe la verdad.',
    ],
    formation: [
      'Regular endings: -ar verbs take -é, -aste, -ó, -amos, -asteis, -aron. -er and -ir verbs take -í, -iste, -ió, -imos, -isteis, -ieron. Vos uses the same form as tú.',
      'Spelling changes in yo for -ar verbs keep the sound: -car → -qué (busqué), -gar → -gué (llegué), -zar → -cé (empecé), -guar → -güé (averigüé).',
      '-ir stem-changers change in él/ella/usted and ellos only: pedir → pidió, pidieron; dormir → durmió, durmieron. -ar and -er verbs do not change in the preterite.',
      'When the stem ends in a vowel (leer, creer, caer, oír, construir), the i becomes y in él and ellos: leyó, leyeron. In leer, creer, caer and oír the other forms carry an accent (leí, leíste, leímos); construir takes none (construiste).',
      'Irregular stems take the endings -e, -iste, -o, -imos, -isteis, -ieron with no accents. u-stems: estar estuv-, tener tuv-, poder pud-, poner pus-, saber sup-, andar anduv-, caber cup-, haber hub-. i-stems: hacer hic- (él hizo), querer quis-, venir vin-. j-stems: decir dij-, traer traj-, and every verb ending in -ducir (conduje). j-stems take -eron, not -ieron: dijeron.',
      'Ser and ir share one set of forms: fui, fuiste, fue, fuimos, fuisteis, fueron. Dar and ver take -i and -io endings with no accent: di, diste, dio; vi, viste, vio.',
    ],
    watch: [
      'Irregular stems are not just regular endings: say tuve, not tení.',
      'Nosotros is the same in the present and the preterite for -ar and -ir verbs (hablamos, vivimos). Context decides.',
      'Accents change meaning: hablo (I speak) and habló (he spoke).',
    ],
    regional: [],
    tables: [
      REGULAR,
      { caption: 'Irregular stems', verbs: ['tener', 'hacer', 'decir', 'poder'] },
      { caption: 'Stem change, ser/ir and dar', verbs: ['dormir', 'pedir', 'ir', 'dar'] },
    ],
    examples: [
      { es: 'Ayer compré pan en la panadería.', en: 'Yesterday I bought bread at the bakery.', v: 'comprar', p: 'yo' },
      { es: 'Anoche dormimos muy bien.', en: 'Last night we slept very well.', v: 'dormir', p: 'nosotros' },
      { es: 'Ella pidió un café con leche.', en: 'She ordered a coffee with milk.', v: 'pedir', p: 'el' },
      { es: 'El año pasado fuimos a Perú.', en: 'Last year we went to Peru.', v: 'ir', p: 'nosotros' },
      { es: 'Busqué las llaves durante diez minutos.', en: 'I looked for the keys for ten minutes.', v: 'buscar', p: 'yo' },
      { es: 'No pude dormir anoche.', en: "I couldn't sleep last night.", v: 'poder', p: 'yo' },
      { es: 'Ellos leyeron el contrato ayer.', en: 'They read the contract yesterday.', v: 'leer', p: 'ellos' },
      { es: 'Anoche vos dijiste algo importante.', en: 'Last night you said something important.', v: 'decir', p: 'vos' },
    ],
  },

  imperfect: {
    title: 'Imperfect (pretérito imperfecto)',
    summary: 'Ongoing, habitual or background actions in the past, with no stated end.',
    uses: [
      'Habits in the past, "used to" or "would": Cuando era niño, jugaba al fútbol todos los días.',
      'Descriptions and scene-setting: the weather, the time, age, feelings.',
      'An action in progress when something else happened: Mientras dormía, sonó el teléfono.',
      'Two things going on at the same time, usually joined by mientras.',
      'Polite or softened statements and reported speech: Quería preguntarte algo. Dijo que venía.',
    ],
    formation: [
      '-ar verbs take -aba, -abas, -aba, -ábamos, -abais, -aban. -er and -ir verbs take -ía, -ías, -ía, -íamos, -íais, -ían. Vos uses the same form as tú.',
      'Only three verbs are irregular: ser (era, eras, era, éramos, erais, eran), ir (iba, ibas, iba, íbamos, ibais, iban) and ver (veía, veías, veía, veíamos, veíais, veían).',
      'There are no stem changes and no spelling changes, so the imperfect is the easiest past tense to form.',
    ],
    watch: [
      'Preterite or imperfect? The preterite tells what happened, as a finished event. The imperfect describes what was going on or what used to happen: Mientras dormía (imperfect), sonó el teléfono (preterite).',
      'English "would" for a past habit is the imperfect, not the conditional: Cuando era niño, jugaba afuera.',
    ],
    regional: [],
    tables: [REGULAR, { caption: 'The three irregular verbs', verbs: ['ser', 'ir', 'ver'] }],
    examples: [
      { es: 'Cuando era niño, jugaba al fútbol todos los días.', en: 'When I was a child, I played soccer every day.', v: 'jugar', p: 'yo' },
      { es: 'Mi abuela cocinaba los domingos.', en: 'My grandmother used to cook on Sundays.', v: 'cocinar', p: 'el' },
      { es: 'Hacía mucho frío y llovía.', en: 'It was very cold and it was raining.', v: 'hacer', p: 'el' },
      { es: 'Mientras dormíamos, sonó el teléfono.', en: 'While we were sleeping, the phone rang.', v: 'dormir', p: 'nosotros' },
      { es: 'Íbamos a la playa todos los veranos.', en: 'We used to go to the beach every summer.', v: 'ir', p: 'nosotros' },
      { es: 'Quería pedirte un favor.', en: 'I wanted to ask you a favor.', v: 'querer', p: 'yo' },
      { es: 'Vos eras muy tímido de chico.', en: 'You were very shy as a kid.', v: 'ser', p: 'vos' },
    ],
  },

  future: {
    title: 'Future (futuro simple)',
    summary: 'What will happen.',
    uses: [
      'Plans and predictions: El año que viene viviremos en Madrid.',
      'Promises and commitments: Te llamaré esta noche.',
      'Guesses about the present, the "future of probability": ¿Dónde estará Marta? Estará en el trabajo.',
      'In conversation Spanish often uses ir a + infinitive or the present instead: Voy a llamarte. Mañana viajo.',
    ],
    formation: [
      'Add -é, -ás, -á, -emos, -éis, -án to the whole infinitive: hablar + é = hablaré. The endings are the same for -ar, -er and -ir verbs, and every one except -emos carries an accent. Vos uses the same form as tú.',
      'Twelve verbs use an irregular stem with the same endings: tener tendr-, poner pondr-, salir saldr-, venir vendr-, valer valdr-, poder podr-, saber sabr-, caber cabr-, haber habr-, querer querr-, hacer har-, decir dir-. Compounds follow: mantener → mantendré, proponer → propondré.',
    ],
    watch: [
      'Say tendrá, not tenerá: an irregular stem is part of the verb.',
      'After si ("if"), use the present, not the future: Si llueve, no saldremos.',
      'After cuando, en cuanto and hasta que about the future, use the present subjunctive: Te llamaré cuando llegue.',
    ],
    regional: [],
    tables: [REGULAR, { caption: 'Irregular stems', verbs: ['tener', 'hacer', 'decir', 'poder'] }],
    examples: [
      { es: 'Mañana hablaré con el director.', en: 'Tomorrow I will speak with the director.', v: 'hablar', p: 'yo' },
      { es: 'El año que viene viviremos en Madrid.', en: 'Next year we will live in Madrid.', v: 'vivir', p: 'nosotros' },
      { es: 'Te llamaré esta noche, lo prometo.', en: 'I will call you tonight, I promise.', v: 'llamar', p: 'yo' },
      { es: '¿Dónde estará Marta? Estará en el trabajo.', en: 'Where could Marta be? She must be at work.', v: 'estar', p: 'el' },
      { es: 'Tendremos que salir pronto.', en: 'We will have to leave soon.', v: 'tener', p: 'nosotros' },
      { es: 'Ellos vendrán a cenar el viernes.', en: 'They will come to dinner on Friday.', v: 'venir', p: 'ellos' },
      { es: 'Vos sabrás qué hacer cuando llegue el momento.', en: 'You will know what to do when the time comes.', v: 'saber', p: 'vos' },
    ],
  },

  conditional: {
    title: 'Conditional (condicional simple)',
    summary: 'What would happen, polite requests and hypotheticals.',
    uses: [
      'The result of a hypothetical "if" clause: Si tuviera tiempo, aprendería francés.',
      'Polite requests and suggestions: ¿Podrías ayudarme? Me gustaría un café.',
      'Advice: Yo en tu lugar hablaría con ella.',
      'The future seen from the past, "said he would": Dijo que vendría a las ocho.',
      'Guesses about the past: Serían las diez cuando llegó.',
    ],
    formation: [
      'Take the same stem as the future (the whole infinitive, or the irregular future stem) and add -ía, -ías, -ía, -íamos, -íais, -ían. The endings are the same for -ar, -er and -ir verbs, and every one carries an accent. Vos uses the same form as tú.',
      'The irregular stems match the future: tendría, pondría, saldría, vendría, valdría, podría, sabría, cabría, habría, querría, haría, diría.',
    ],
    watch: [
      'After si in a hypothetical, use the imperfect subjunctive, not the conditional: Si tuviera tiempo (not Si tendría).',
      'English "would" for a past habit is the imperfect, not the conditional: Cuando era niño, jugaba afuera.',
    ],
    regional: [],
    tables: [REGULAR, { caption: 'Irregular stems', verbs: ['tener', 'hacer', 'decir', 'poder'] }],
    examples: [
      { es: 'Me gustaría reservar una mesa para dos.', en: 'I would like to book a table for two.', v: 'gustar', p: 'el' },
      { es: '¿Podrías ayudarme con esto?', en: 'Could you help me with this?', v: 'poder', p: 'tu' },
      { es: 'Yo en tu lugar hablaría con ella.', en: 'In your place, I would talk to her.', v: 'hablar', p: 'yo' },
      { es: 'Dijo que vendría a las ocho.', en: 'He said he would come at eight.', v: 'venir', p: 'el' },
      { es: 'Con más dinero, viajaríamos todos los años.', en: 'With more money, we would travel every year.', v: 'viajar', p: 'nosotros' },
      { es: 'Si tuviera tiempo, aprendería francés.', en: 'If I had time, I would learn French.', v: 'aprender', p: 'yo' },
      { es: 'Serían las diez cuando llegó.', en: 'It must have been ten when he arrived.', v: 'ser', p: 'ellos' },
    ],
  },

  presentProgressive: {
    title: 'Present progressive (presente progresivo)',
    summary: 'An action in progress right now.',
    uses: [
      'Actions happening at this moment: Estoy cocinando.',
      'Temporary or developing situations around now: Estoy aprendiendo italiano.',
      'Spanish uses the simple present for routines, so reserve this tense for what is in progress.',
    ],
    formation: [
      'Use estar in the present, followed by the gerund. The gerund ends in -ando for -ar verbs and -iendo for -er and -ir verbs: estoy hablando, estás comiendo, estamos viviendo.',
      'The gerund never changes for person or gender.',
      '-ir verbs that change their stem in the preterite change in the gerund too: pedir → pidiendo, dormir → durmiendo, sentir → sintiendo, decir → diciendo, venir → viniendo, morir → muriendo. Poder becomes pudiendo.',
      'When the stem ends in a vowel, -iendo becomes -yendo: leer → leyendo, traer → trayendo, caer → cayendo, oír → oyendo, construir → construyendo. Ir becomes yendo.',
      'Pronouns go before estar or attach to the end of the gerund, which then takes an accent: Me estoy lavando or Estoy lavándome.',
    ],
    watch: [
      'Do not use it for habits. Say Trabajo aquí todos los días, not Estoy trabajando aquí todos los días.',
      'It does not express the near future. Say Mañana viajo or Voy a viajar, not Mañana estoy viajando.',
    ],
    regional: ['Vos uses estás, the same as tú: vos estás leyendo.'],
    tables: [
      REGULAR,
      { caption: 'Spelling changes in the gerund', verbs: ['dormir', 'leer', 'decir'] },
    ],
    examples: [
      { es: 'Ahora estoy cocinando para toda la familia.', en: 'Right now I am cooking for the whole family.', v: 'cocinar', p: 'yo' },
      { es: '¿Qué estás haciendo?', en: 'What are you doing?', v: 'hacer', p: 'tu' },
      { es: 'Mi hermana está durmiendo; no hagas ruido.', en: "My sister is sleeping; don't make noise.", v: 'dormir', p: 'el' },
      { es: 'Estamos aprendiendo mucho en esta clase.', en: 'We are learning a lot in this class.', v: 'aprender', p: 'nosotros' },
      { es: 'Ellos están pidiendo la cuenta.', en: 'They are asking for the check.', v: 'pedir', p: 'ellos' },
      { es: 'Me estoy lavando las manos.', en: 'I am washing my hands.', v: 'lavarse', p: 'yo' },
      { es: 'Vos estás leyendo muy rápido hoy.', en: 'You are reading very fast today.', v: 'leer', p: 'vos' },
    ],
  },

  presentPerfect: {
    title: 'Present perfect (pretérito perfecto)',
    summary: 'What has happened, with a link to the present.',
    uses: [
      'Experiences up to now: ¿Has estado en México?',
      'Recent events, or events inside a period that is not over: hoy, esta semana, este año.',
      'With ya and todavía no: Ya he escrito el informe. Todavía no hemos comido.',
      'Results that still matter now.',
    ],
    formation: [
      'Use haber in the present (he, has, ha, hemos, habéis, han) followed by the past participle. Vos uses has, the same as tú.',
      'The participle ends in -ado for -ar verbs and -ido for -er and -ir verbs: hablado, comido, vivido. After a vowel the i takes an accent: leído, oído, traído, caído, creído. Construido and huido take none.',
      'In this tense the participle does not change for gender or number: Ella ha comido. Ellas han comido.',
      'Irregular participles: abrir abierto, cubrir cubierto, decir dicho, escribir escrito, hacer hecho, morir muerto, poner puesto, romper roto, ver visto, volver vuelto. Compounds follow: descubrir descubierto, describir descrito, deshacer deshecho, devolver devuelto, resolver resuelto, satisfacer satisfecho, proponer propuesto.',
      'Pronouns and negatives go before haber, and nothing comes between haber and the participle: Me he levantado. No lo he visto.',
    ],
    watch: [
      'For something that is still going on, Spanish uses the present, not the present perfect: Vivo aquí desde hace cinco años, not He vivido aquí desde hace cinco años.',
      'Place an adverb before haber: Ya he comido, not He ya comido.',
    ],
    regional: [
      'In much of Spain, the present perfect is the normal tense for anything earlier today or recent: Hoy me he levantado a las siete. In much of Latin America people more often use the preterite for the same thing: Hoy me levanté a las siete. Both are correct; follow the region you are learning.',
      'Vosotros (Spain): habéis hecho, habéis comido.',
    ],
    tables: [
      REGULAR,
      { caption: 'Irregular participles', verbs: ['escribir', 'hacer', 'volver', 'ver'] },
    ],
    examples: [
      { es: '¿Has estado alguna vez en México?', en: 'Have you ever been to Mexico?', v: 'estar', p: 'tu' },
      { es: 'Hoy me he levantado muy temprano.', en: 'Today I got up very early.', v: 'levantarse', p: 'yo' },
      { es: 'Todavía no hemos comido.', en: "We haven't eaten yet.", v: 'comer', p: 'nosotros' },
      { es: 'Ya he escrito el informe.', en: 'I have already written the report.', v: 'escribir', p: 'yo' },
      { es: 'Ellos han vuelto de vacaciones.', en: 'They have come back from vacation.', v: 'volver', p: 'ellos' },
      { es: 'Mi madre ha dicho que sí.', en: 'My mother has said yes.', v: 'decir', p: 'el' },
      { es: 'Vosotros habéis hecho un gran trabajo.', en: 'You (all) have done great work.', v: 'hacer', p: 'vosotros' },
    ],
  },

  pastPerfect: {
    title: 'Past perfect (pretérito pluscuamperfecto)',
    summary: 'An action that was already finished before another moment in the past.',
    uses: [
      'Putting one past event before another: Cuando llegamos, la película ya había empezado.',
      'Reported speech: Me dijo que ya había comido.',
      'Reasons for something in the past: No fuimos porque no habíamos recibido la invitación.',
      'With nunca, ya and todavía no: Nunca había visto el mar hasta ese día.',
    ],
    formation: [
      'Use haber in the imperfect (había, habías, había, habíamos, habíais, habían) followed by the past participle. Vos uses habías, the same as tú.',
      'The participle is formed exactly as in the present perfect, including the irregular ones (escrito, hecho, visto, vuelto), and it does not change.',
      'Pronouns and negatives go before haber: Ya lo había visto.',
    ],
    watch: [
      'The other past moment is usually in the preterite or imperfect. The past perfect is the one that came first.',
      'When the order of events is already clear from the context, Spanish often uses the preterite instead.',
    ],
    regional: [],
    tables: [REGULAR, { caption: 'Irregular participles', verbs: ['escribir', 'hacer', 'ver'] }],
    examples: [
      { es: 'Cuando llegamos, la película ya había empezado.', en: 'When we arrived, the movie had already started.', v: 'empezar', p: 'el' },
      { es: 'Nunca había visto el mar hasta ese día.', en: 'I had never seen the sea until that day.', v: 'ver', p: 'yo' },
      { es: 'Me dijo que ya había comido.', en: 'He told me he had already eaten.', v: 'comer', p: 'el' },
      { es: 'No fuimos porque no habíamos recibido la invitación.', en: "We didn't go because we hadn't received the invitation.", v: 'recibir', p: 'nosotros' },
      { es: '¿Ya habías terminado cuando llamé?', en: 'Had you already finished when I called?', v: 'terminar', p: 'tu' },
      { es: 'Ellos habían salido antes de la tormenta.', en: 'They had left before the storm.', v: 'salir', p: 'ellos' },
      { es: 'Vos ya habías hecho la tarea cuando te llamé.', en: 'You had already done the homework when I called you.', v: 'hacer', p: 'vos' },
    ],
  },

  presentSubjunctive: {
    title: 'Present subjunctive (presente de subjuntivo)',
    summary: 'The mood for wishes, doubts, emotions and things not yet known to be true.',
    uses: [
      'Wishes and influence, with a different subject after que: Quiero que vengas. (Same subject uses the infinitive: Quiero venir.)',
      'Emotions: Me alegra que estés aquí.',
      'Doubt and denial: No creo que tengan tiempo. Creer and pensar take the indicative when affirmative.',
      'Impersonal opinions: Es importante que hablemos de esto.',
      'Things that are unknown or may not exist: Busco un restaurante que sirva comida vegetariana.',
      'After time words about the future: cuando, en cuanto, hasta que, antes de que, después de que. Te llamo cuando llegue.',
      'After para que, sin que, a menos que, con tal de que.',
      'Ojalá and quizás: Ojalá que no llueva.',
      'Formal commands and all negative commands: Hable más despacio. No hables tan rápido.',
    ],
    formation: [
      'Start from the yo form of the present, drop the -o, and add the "opposite" vowel. -ar verbs take -e, -es, -e, -emos, -éis, -en. -er and -ir verbs take -a, -as, -a, -amos, -áis, -an. Hablo → hable. Como → coma. Vivo → viva.',
      'So irregular yo forms carry over to every person: tengo → tenga, hago → haga, conozco → conozca, digo → diga, salgo → salga, construyo → construya, escojo → escoja.',
      'Stem-changers keep the change in yo, tú, él and ellos: piense, puedan. -ir verbs also change in nosotros and vosotros: durmamos, pidamos, sintamos. -ar and -er verbs do not: pensemos, podamos.',
      '-ar verbs spell to keep the sound: -car → -que (busque), -gar → -gue (llegue), -zar → -ce (empiece), -guar → -güe (averigüe).',
      'Six verbs are irregular: ser (sea), estar (esté), ir (vaya), saber (sepa), dar (dé) and haber (haya).',
    ],
    watch: [
      'Same subject, use the infinitive. Different subject, use que + subjunctive: Quiero ir. Quiero que vayas.',
      'The main verb chooses the tense: a present or future main verb takes the present subjunctive; a past or conditional main verb takes the imperfect subjunctive.',
      'Cuando about a habit or the past takes the indicative: Cuando llego, saludo. Cuando llegue (future) takes the subjunctive.',
    ],
    regional: [
      'Vos uses the tú form in the subjunctive: que vos vengas. Some regions use forms like vengás as well; they are informal and not taught here.',
      'Vosotros (Spain): -éis for -ar verbs, -áis for -er and -ir verbs.',
    ],
    tables: [
      REGULAR,
      { caption: 'Stem change, irregular yo and spelling', verbs: ['pensar', 'dormir', 'tener', 'conocer', 'buscar'] },
      { caption: 'Irregular', verbs: ['ser', 'estar', 'ir', 'saber', 'dar', 'haber'] },
    ],
    examples: [
      { es: 'Quiero que vengas a mi casa el sábado.', en: 'I want you to come to my house on Saturday.', v: 'venir', p: 'tu' },
      { es: 'Me alegra que estés aquí.', en: "I'm glad you are here.", v: 'estar', p: 'tu' },
      { es: 'No creo que tengan tiempo hoy.', en: "I don't think they have time today.", v: 'tener', p: 'ellos' },
      { es: 'Es importante que hablemos de esto.', en: 'It is important that we talk about this.', v: 'hablar', p: 'nosotros' },
      { es: 'Te llamo cuando llegue a casa.', en: "I'll call you when I get home.", v: 'llegar', p: 'yo' },
      { es: 'Busco un restaurante que sirva comida vegetariana.', en: 'I am looking for a restaurant that serves vegetarian food.', v: 'servir', p: 'el' },
      { es: 'Ojalá que no llueva mañana.', en: "I hope it doesn't rain tomorrow.", v: 'llover', p: 'el' },
      { es: 'No hables tan rápido, por favor.', en: "Don't speak so fast, please.", v: 'hablar', p: 'tu' },
      { es: 'Es mejor que durmamos temprano esta noche.', en: "It's better that we sleep early tonight.", v: 'dormir', p: 'nosotros' },
      { es: 'Quiero que vosotros me escuchéis.', en: 'I want you all to listen to me.', v: 'escuchar', p: 'vosotros' },
    ],
  },

  imperfectSubjunctive: {
    title: 'Imperfect subjunctive (imperfecto de subjuntivo)',
    summary: 'The past-tense subjunctive, and the verb of hypotheticals.',
    uses: [
      'The same triggers as the present subjunctive when the main verb is in the past or the conditional: Quería que vinieras. Dudaba que tuviera tiempo.',
      'Unlikely or contrary-to-fact "if" clauses, with the conditional in the result: Si tuviera tiempo, viajaría. Si yo fuera tú, hablaría con ella.',
      'Wishes about what is not so: Ojalá pudiéramos vivir en la playa.',
      'Como si ("as if") always takes it: Habla como si lo supiera todo.',
      'Polite requests with querer: Quisiera una mesa para dos.',
    ],
    formation: [
      'Take the ellos form of the preterite, drop -ron, and add -ra, -ras, -ra, -ramos, -rais, -ran: hablaron → hablara; comieron → comiera; tuvieron → tuviera; dijeron → dijera; fueron → fuera.',
      'Because it starts from the preterite, every irregular preterite carries over: estuvieron → estuviera, pudieron → pudiera, pusieron → pusiera, dieron → diera, vieron → viera, durmieron → durmiera.',
      'The nosotros form takes an accent on the vowel before -ramos: habláramos, comiéramos, tuviéramos, fuéramos.',
      'A second set ends in -se (hablase, comiese, tuviese) and means the same thing. It is more common in Spain and in writing. The -ra forms work everywhere, so they are the ones taught here.',
    ],
    watch: [
      'In an "if" sentence the imperfect subjunctive goes in the if-part and the conditional in the result: Si tuviera, viajaría. Never Si tendría.',
      'Present main verb, present subjunctive. Past or conditional main verb, imperfect subjunctive.',
    ],
    regional: [
      'Vos uses the tú form: vos hablaras.',
      'Vosotros (Spain): hablarais, comierais, vivierais.',
    ],
    tables: [
      REGULAR,
      { caption: 'Irregular preterites carry over', verbs: ['tener', 'ir', 'dar', 'decir', 'dormir'] },
    ],
    examples: [
      { es: 'Si tuviera más tiempo, viajaría por toda América.', en: 'If I had more time, I would travel all over America.', v: 'tener', p: 'yo' },
      { es: 'Si yo fuera tú, hablaría con ella.', en: 'If I were you, I would talk to her.', v: 'ser', p: 'yo' },
      { es: 'Mi madre quería que estudiara medicina.', en: 'My mother wanted me to study medicine.', v: 'estudiar', p: 'yo' },
      { es: 'Dudábamos que ellos llegaran a tiempo.', en: 'We doubted they would arrive on time.', v: 'llegar', p: 'ellos' },
      { es: 'Ojalá pudiéramos vivir en la playa.', en: 'I wish we could live at the beach.', v: 'poder', p: 'nosotros' },
      { es: 'Habla como si lo supiera todo.', en: 'He talks as if he knew everything.', v: 'saber', p: 'el' },
      { es: 'Quisiera una mesa para dos, por favor.', en: 'I would like a table for two, please.', v: 'querer', p: 'yo' },
      { es: 'Me pidió que le diera mi número.', en: 'She asked me to give her my number.', v: 'dar', p: 'yo' },
      { es: 'Esperaba que vosotros trajerais algo de beber.', en: 'I hoped you all would bring something to drink.', v: 'traer', p: 'vosotros' },
    ],
  },
}

// Rules that apply across tenses, shown on the guide's index page.
export const GENERAL = [
  {
    heading: 'Who the verb is about',
    body: [
      'Yo, tú, él/ella, nosotros and ellos/ellas are used everywhere. Usted (formal "you") and ustedes (plural "you") take the same verb forms as él and ellos.',
      'Vos replaces tú in Argentina, Uruguay and much of Central America. Its forms differ in the present (vos hablás, vos tenés, vos vivís) and in commands. Vosotros is the informal plural "you" in Spain only; elsewhere people say ustedes.',
      'The Lab shows tú, nosotros and ellos always, and lets you turn on vos and vosotros.',
    ],
  },
  {
    heading: 'The three verb families',
    body: [
      'Every infinitive ends in -ar, -er or -ir, and that ending decides which set of endings a regular verb takes. Remove it to find the stem: hablar → habl-, comer → com-, vivir → viv-.',
      '-er and -ir verbs share most endings. They differ only in the present for nosotros and vosotros (comemos / vivimos, coméis / vivís).',
    ],
  },
  {
    heading: 'Stem-changing verbs',
    body: [
      'In the present and the present subjunctive, the stressed stem vowel changes in yo, tú, él and ellos: e → ie (pensar → pienso), o → ue (poder → puedo), e → i (pedir → pido). Jugar changes u → ue.',
      'Nosotros and vosotros keep the original vowel (pensamos, pensáis), and so does vos (vos pensás).',
      '-ir stem-changers also change in the preterite (él and ellos only: pidió, durmieron), the gerund (pidiendo, durmiendo) and the present subjunctive nosotros (durmamos).',
    ],
  },
  {
    heading: 'Spelling changes',
    body: [
      'Spanish keeps the sound of the stem the same, so the spelling shifts before certain endings: buscar → busqué, llegar → llegué, empezar → empecé, escoger → escojo.',
      'The same changes appear in the present subjunctive of -ar verbs (busque, llegue, empiece).',
    ],
  },
  {
    heading: 'Verbs worth learning first',
    body: [
      'The most irregular and most useful verbs are ser, estar, ir, tener, hacer, decir, poder, querer, venir, poner, saber, dar and ver. Learn their preterite and present forms before the rest.',
    ],
  },
]
