// =====================================================================
// COPY EN ESPAÑOL. Único archivo de textos en español (trato de usted).
// Debe tener exactamente la misma forma que en.ts (lo valida TypeScript).
// =====================================================================
import type { Copy } from './en';

export const es: Copy = {
  lang: 'es',
  htmlLang: 'es',
  other: { lang: 'en', label: 'English', short: 'EN' },
  meta: {
    title: 'NUBARIA at PANABI · Un santuario en la ladera andina',
    description:
      'Un santuario en la ladera de PANABI, Salento, Quindío. Una historia de bosque, agua y montaña.',
  },
  brand: {
    name: 'NUBARIA',
    endorsement: 'at PANABI',
    descriptor: 'Santuario andino de bienestar',
    status: '',
    workingName: 'Nombre e identidad de trabajo. No definitivos.',
    credit: 'Desarrollado por Xcala Labs',
  },
  nav: {
    skip: 'Saltar al contenido',
    home: 'Volver al inicio',
    clockLabel: 'Ahora en Salento',
    chapters: {
      opening: 'Salento, Quindío',
      land: 'El terreno',
      light: 'Un día de luz',
      lineage: 'El lugar',
      experiences: 'Experiencias',
      ecosystem: 'El ecosistema',
      proposal: 'La propuesta',
      close: 'El dossier',
    },
  },
  bar: { dossier: 'Solicitar el dossier', whatsapp: 'WhatsApp' },

  opening: {
    kicker: 'Salento, Quindío · montañas cafeteras de Colombia',
    title: ['La montaña', '{se abre despacio.}'],
    phrases: ['La montaña se abre despacio.', 'Sigue el agua hacia adentro.', 'Deja que el día suelte el paso.', 'Otra forma de llegar.'],
    elements: ['Tierra', 'Agua', 'Aire', 'Fuego', 'Éter', 'Tierra'],
    lede: 'Un santuario en la ladera de PANABI, entre bosque, agua y rituales para quedarse.',
    cue: 'Descender',
  },
  welcome: { label: 'Bienvenido a NUBARIA', line: 'Donde el paisaje se vuelve ritual.', spa: 'El santuario comienza con otra manera de estar aquí.' },

  land: {
    title: ['Una ladera, un río,', '{una vía.}'],
    intro:
      'El parque asciende por la ladera. Siga la línea dibujada ladera abajo: unos 66 metros separan la parte alta del borde inferior.',
    steps: [
      { id: 'valley', title: 'El valle', text: 'El río Quindío corre por el valle de abajo y la vía hacia el pueblo pasa cerca.' },
      { id: 'park', title: 'El parque', text: 'Cerca de 25.488 m² (≈ 2,5 ha) dentro de un perímetro de 647 m: una ladera con bosque y una parte más plana arriba.' },
      { id: 'upper', title: 'El lote superior', text: 'Un lote despejado sobre el parque. Adquirirlo hace parte de la propuesta, y llegar a él exigiría abrir una vía trasera. Ambas cosas son supuestos en estudio.' },
      { id: 'fall', title: 'El desnivel', text: 'De 1.671 a 1.605 metros sobre el nivel del mar. Unos 66 metros de descenso, dibujados mientras baja.' },
    ],
    facts: [
      { label: 'Parque', value: '≈ 25.488 m²' },
      { label: 'Perímetro', value: '647 m' },
      { label: 'Altitud', value: '1.605–1.671 m' },
    ],
    labels: {
      river: 'Río Quindío',
      road: 'Vía al pueblo',
      park: 'Parque PANABI',
      upper: 'Lote superior · propuesto',
      access: 'Posible acceso trasero · por estudiar',
      section: 'Corte',
    },
    altitude: 'Altitud',
    descent: 'Descenso',
    unit: 'm',
    profileTop: 'Parte plana alta',
    profileBottom: 'Borde inferior',
    schematic: 'Mapa ilustrado del parque y su entorno en el valle.',
  },

  light: {
    title: ['Un día,', 'contado por {la luz.}'],
    intro:
      'Seis momentos de un día en la montaña. La niebla, la ladera y las sombras largas transforman el mismo paisaje.',
    railLabel: 'Hora en Salento',
    moments: [
      { id: 'dawn', time: '05:50', name: 'Primera luz', text: 'La niebla descansa en el valle. Las cordilleras aparecen una a una, primero las más lejanas.' },
      { id: 'morning', time: '08:00', name: 'Mañana', text: 'La niebla se levanta de la ladera. Pájaros, hojas mojadas y capas de verde que aparecen.' },
      { id: 'noon', time: '12:00', name: 'Cenit', text: 'La luz alta cae casi vertical. Las sombras se recogen al pie de los árboles.' },
      { id: 'golden', time: '16:30', name: 'Hora dorada', text: 'Una luz cálida se tiende sobre la ladera. Buena hora para la mesa.' },
      { id: 'blue', time: '18:10', name: 'Hora azul', text: 'El valle se vuelve azul. Abajo, en el pueblo, se encienden las luces; aquí arriba la tarde va más despacio.' },
      { id: 'night', time: '21:00', name: 'Noche', text: 'Un ritual en silencio. En el sotobosque aparecen luces suaves de gusanos bioluminiscentes.' },
    ],
  },

  lineage: {
    title: ['Una ladera', '{por descubrir.}'],
    intro: 'Una mirada al parque desde la ladera, el bosque y el agua, con el Paisaje Cultural Cafetero como contexto regional.',
    chapters: [
      { id: 'slope', when: 'El terreno', title: 'La ladera', role: 'Relieve', text: 'El parque recorre una ladera boscosa con vistas cambiantes desde la parte alta hasta el valle.' },
      { id: 'forest', when: 'El parque vivo', title: 'El bosque', role: 'Ecología', text: 'La flora y las aves le dan textura al lugar. Las fotografías muestran una primera mirada a su paisaje vivo.' },
      { id: 'water', when: 'El valle', title: 'El agua', role: 'Paisaje', text: 'El agua y el río Quindío forman parte del entorno del valle alrededor del parque.' },
      { id: 'region', when: 'La región', title: 'Paisaje Cultural Cafetero', role: 'Contexto', text: 'Salento se encuentra en un paisaje cultural marcado por la historia regional. Es contexto del territorio, no una afirmación de cultivos de café en el parque.' },
    ],
  },

  experiences: {
    title: ['Cinco maneras', '{de entrar al lugar.}'],
    intro: 'Cinco maneras de quedarse con el bosque: silencio, aromas, agua, una mesa regional y un jardín.',
    spaNote: 'Cada camino conduce a un ritual más íntimo dentro del santuario.',
    hintPointer: 'Pase sobre un nombre',
    hintTouch: 'Toque un nombre',
    items: [
      { id: 'calm', name: 'Calma', latin: 'quies', text: 'Salas silenciosas frente al bosque, hechas para hacer muy poco.' },
      { id: 'aroma', name: 'Aroma', latin: 'aroma', text: 'Las plantas aromáticas y los aromas del bosque podrían ser el hilo de la visita.' },
      { id: 'water', name: 'Agua', latin: 'aqua', text: 'Agua quieta y agua tibia, puestas en la ladera donde el terreno lo permita.' },
      { id: 'table', name: 'Mesa', latin: 'mensa', text: 'Una mesa sin prisa, pensada alrededor de los productos de la región.' },
      { id: 'garden', name: 'Jardín', latin: 'hortus', text: 'Senderos por el borde del bosque, con sus plantas nombradas y explicadas.' },
    ],
    waterVideo: 'Video sin sonido de una quebrada de montaña',
    waterVideoAlt: 'Primer plano sin sonido del agua sobre la roca con musgo',
  },

  spa: {
    title: ['Experiencias', '{del santuario.}'],
    intro: 'Una secuencia de tacto, agua, aroma, calor y silencio. Cada ritual se imagina en diálogo con el paisaje.',
    heroAlt: 'Sala de masaje abierta hacia la cordillera, imagen de propuesta',
    coda: 'El paisaje se queda contigo: en el calor de la piedra, el aroma de las hojas y la pausa antes de volver.',
    items: [
      { id: '01', title: 'Una sala abierta a la montaña', text: 'Un masaje privado en una sala abierta, con la cordillera a la vista.', alt: 'Sala de masaje propuesta frente a la montaña' },
      { id: '02', title: 'El ritual del aroma', text: 'Aceites botánicos y una secuencia pausada de aromaterapia.', alt: 'Aceites botánicos y hojas aromáticas' },
      { id: '03', title: 'Piedra volcánica tibia', text: 'El peso y el calor de la piedra acompañan un tacto sin prisa.', alt: 'Piedras volcánicas preparadas para un masaje' },
      { id: '04', title: 'Aguas del bosque', text: 'Agua tibia, aire fresco y el sonido del valle en un circuito privado de hidroterapia.', alt: 'Agua y vapor en el santuario del bosque' },
      { id: '05', title: 'Infusiones al caer la tarde', text: 'Hierbas de la región servidas despacio mientras cambia la luz.', alt: 'Infusión regional servida en cerámica' },
      { id: '06', title: 'Un paseo hacia el bosque', text: 'Un baño de bosque guiado entre hojas, sombra y sonidos de la ladera.', alt: 'Sendero guiado dentro del bosque del santuario' },
      { id: '07', title: 'La sala del silencio', text: 'Un lugar para descansar entre experiencias, sin pedirle nada a la hora.', alt: 'Sala de silencio con madera, luz suave y vista al bosque' },
      { id: '08', title: 'La mesa de origen', text: 'Una mesa regional que sigue la temporada y le da al recorrido su última nota.', alt: 'Mesa editorial con ingredientes de la región' },
    ],
  },

  video: {
    kicker: 'PANABI en video',
    title: 'El lugar en movimiento.',
    intro: 'Una mirada cercana al parque, su paisaje y el agua que lo rodea.',
    pending: 'Un retrato audiovisual del parque se sumará a esta historia.',
    posterAlt: 'Montañas andinas con niebla y ladera verde cerca de PANABI',
  },

  ecosystem: {
    title: ['Un círculo,', '{tres partes.}'],
    intro:
      'El parque da forma a las experiencias. Una app podría conectar visitas y eventos; una comunidad podría crecer alrededor del lugar.',
    nodes: {
      park: { name: 'El parque', text: 'Bosque, agua y senderos' },
      sanctuary: { name: 'El santuario', text: 'Experiencias en el terreno' },
      app: { name: 'La app', text: 'Reservas, beneficios, invitaciones, eventos, contenido' },
      guest: 'La comunidad',
    },
    flows: ['paisaje', 'visitas', 'comunidad'],
    invest: 'El santuario, el parque, la app y su comunidad nacen del mismo paisaje.',
    appNote: 'Las reservas todavía no están abiertas.',
    compare: {
      title: ['Hoy y', '{propuesta.}'],
      today: 'Hoy',
      proposed: 'Propuesta',
      todayCaption: 'La ladera boscosa fotografiada tal como está hoy.',
      proposedCaption: 'Un pabellón propuesto sobre la ladera fotografiada.',
      valleyCaption: 'La vista al valle tal como está hoy.',
      renderAlt: 'Propuesta arquitectónica alineada con la fotografía real del paisaje',
      disclaimer: 'Una propuesta conceptual. No define el diseño arquitectónico final.',
      viewTitle: 'El valle, de otra manera.',
      viewIntro: 'La misma vista, con un posible mirador entre los helechos.',
      handle: 'Arrastre para comparar hoy y propuesta',
    },
  },

  vision: {
    label: 'Lo que podría llegar a ser',
    title: ['Un lugar que nace', '{de la tierra.}'],
    intro: 'El terreno y su ecología viva marcan el camino. Senderos, espacios y jardines podrían surgir de la ladera, sujetos a diseño y estudio.',
    today: 'Hoy existe',
    todayText: 'El parque tiene ladera boscosa, flora, aves, agua y vistas. Las fotografías muestran el paisaje tal como es.',
    imagined: 'Lo que podría crecer aquí',
    items: [
      { title: 'Una secuencia de sentidos', text: 'Los recorridos podrían enlazar silencio, aroma, agua, una mesa regional y un jardín. Cada espacio respondería a la ladera y al bosque.' },
      { title: 'Una compañía entre visitas', text: 'Una app podría reunir reservas, beneficios, invitaciones y eventos en una relación cuidada con los visitantes.' },
      { title: 'Una comunidad alrededor del lugar', text: 'Caminatas, encuentros y cuidado compartido del parque podrían mantener conectados a los visitantes.' },
      { title: 'Tiempo para quedarse', text: 'Residencias pequeñas o retiros de bienestar podrían permitir una visita más pausada, si el diseño y las autorizaciones futuras lo permiten.' },
      { title: 'Un ecoparque vivo', text: 'Los recorridos podrían acercar la flora y fauna del parque, con su ecología como guía y no como telón de fondo.' },
    ],
  },

  proposal: {
    title: ['La propuesta,', 'en {una tarjeta.}'],
    card: [
      { k: 'Qué es', v: 'Un santuario sensorial de bienestar y su app, dentro del parque PANABI en Salento, Quindío.' },
      { k: 'Qué incluye', v: 'El santuario y la app. La propuesta contempla además adquirir el terreno del parque y el lote superior.' },
      { k: 'Siguiente paso', v: 'Solicitar el dossier y acordar una conversación.' },
    ],
    phasesTitle: 'Fases, no promesas',
    phases: [
      { id: 'concept', name: 'Concepto', text: 'El terreno, la experiencia y los aliados.' },
      { id: 'design', name: 'Diseño', text: 'Arquitectura, paisaje y app, con estudios del terreno y del acceso.' },
      { id: 'build', name: 'Construcción', text: 'Obra por etapas, una vez existan los permisos.' },
      { id: 'open', name: 'Apertura', text: 'Primeros huéspedes y la app en uso.' },
    ],
    here: 'Estamos aquí',
    note: 'Los tiempos dependen de los estudios, el diseño y los aliados.',
    cta: 'Solicitar el dossier',
    legal:
      'Este sitio presenta un concepto. No es una oferta de valores, una solicitud ni una asesoría de inversión. La adquisición de predios, el acceso, el uso del suelo, los permisos y los plazos son supuestos en estudio.',
  },

  close: {
    title: ['Solicite', 'el {dossier.}'],
    lede: 'Un documento breve en inglés y español con el terreno, la visión y los siguientes pasos. Cuéntenos quién es y le responderemos personalmente.',
    who: 'Usted es',
    roles: [
      { id: 'investor', name: 'Inversionista', text: 'Capital privado o familiar' },
      { id: 'partner', name: 'Aliado', text: 'Operador, arquitecto, marca o servicio' },
    ],
    fields: { name: 'Nombre', email: 'Correo', country: 'País', message: 'Algo que debamos saber (opcional)' },
    consent: 'Acepto que mis datos se usen solo para responder esta solicitud.',
    submit: 'Solicitar el dossier',
    back: 'Volver',
    prototype: 'Prototipo: este formulario todavía no envía nada.',
    thanks: 'Gracias. En el sitio real, esta solicitud llegaría directamente al equipo.',
    thanksNote: 'Prototipo: no se envió nada.',
    whatsapp: 'Hablar por WhatsApp',
    year: 'Presentación conceptual · 2026',
    top: 'Volver al inicio',
  },

  holdingFooter: {
    ariaLabel: 'Pie de página Natuaroma',
    eyebrow: 'Ecosistema Natuaroma',
    brand: 'Natuaroma',
    intro: 'Tres formas de hacer espacio para lo que se siente bien.',
    projectsLabel: 'Proyectos Natuaroma',
    currentTag: 'Sitio actual',
    newTabNote: 'abre en una pestaña nueva',
    projects: [
      {
        id: 'store',
        name: 'Tienda Natuaroma',
        href: 'https://www.natuaroma.shop',
        description: 'Productos para sus rituales cotidianos.',
        current: false,
      },
      {
        id: 'app',
        name: 'App Balance',
        href: 'https://www.natuaroma.shop/app',
        description: 'Guías, rituales y hábitos en su celular.',
        current: false,
      },
      {
        id: 'nubaria',
        name: 'NUBARIA at PANABI',
        href: 'https://nubaria.natuaroma.shop',
        description: 'Una experiencia de naturaleza y pausa.',
        current: true,
      },
    ],
    linksLabel: 'Enlaces de Natuaroma',
    links: [
      { label: 'Nosotros', href: 'https://www.natuaroma.shop/nosotros', external: true },
      { label: 'Contacto', href: 'mailto:hola@natuaroma.co', external: false },
      { label: 'Instagram', href: 'https://instagram.com/natuaroma', external: true },
      { label: 'Política de datos', href: 'https://www.natuaroma.shop/politica-de-datos', external: true },
    ],
    legal: '© 2026 Natuaroma. Hecho en Colombia.',
  },
};
