// =====================================================================
// COPY EN INGLÉS (idioma principal). Único archivo de textos en inglés.
// Reglas: sin cifras de retorno, sin claims de salud, todo como concepto.
// Los datos del terreno vienen de Jhon (Google Earth, 2 dic 2026).
// Para cambiar el nombre de la marca: edite `brand` aquí y en es.ts.
// =====================================================================

export const en = {
  lang: 'en',
  htmlLang: 'en',
  other: { lang: 'es', label: 'Español', short: 'ES' },
  meta: {
    title: 'NUBARIA at PANABI · An Andean hillside sanctuary',
    description:
      'A hillside sanctuary at PANABI in Salento, Quindío. A story of forest, water and the mountain.',
  },
  brand: {
    name: 'NUBARIA',
    endorsement: 'at PANABI',
    descriptor: 'Andean wellness sanctuary',
    status: '',
    workingName: 'Working name and identity. Not final.',
    credit: 'Developed by Xcala Labs',
  },
  nav: {
    skip: 'Skip to content',
    home: 'Back to the top',
    clockLabel: 'Now in Salento',
    chapters: {
      opening: 'Salento, Quindío',
      land: 'The land',
      light: 'A day of light',
      lineage: 'The place',
      experiences: 'Experiences',
      ecosystem: 'The ecosystem',
      proposal: 'The proposal',
      close: 'The dossier',
    },
  },
  bar: { dossier: 'Request the dossier', whatsapp: 'WhatsApp' },

  opening: {
    kicker: 'Salento, Quindío · Colombian coffee mountains',
    title: ['The mountain', '{opens slowly.}'],
    phrases: ['The mountain opens slowly.', 'Follow the water deeper.', 'Let the day loosen its hold.', 'A quieter kind of arrival.'],
    elements: ['Earth', 'Water', 'Air', 'Fire', 'Ether', 'Earth'],
    lede: 'A hillside sanctuary within PANABI, shaped by forest, water and the rituals of staying.',
    cue: 'Descend',
  },
  welcome: { label: 'Welcome to NUBARIA', line: 'Where the landscape becomes a ritual.', spa: 'The sanctuary begins with a slower way of being here.' },

  land: {
    title: ['A slope, a river,', '{a road.}'],
    intro:
      'The park rises along the hillside. Follow the drawn line down the slope: about 66 metres separate its upper shelf from the lower edge.',
    steps: [
      { id: 'valley', title: 'The valley', text: 'The Quindío River runs through the valley below, and the road to town passes close by.' },
      { id: 'park', title: 'The park', text: 'About 25,488 m² (≈ 2.5 ha) inside a 647 m perimeter: a forested slope with a flatter shelf at the top.' },
      { id: 'upper', title: 'The upper lot', text: 'A cleared lot above the park. Acquiring it is part of the proposal, and reaching it would need a new rear track. Both are assumptions under study.' },
      { id: 'fall', title: 'The fall', text: 'From 1,671 m down to 1,605 m above sea level. About 66 metres of descent, drawn as you scroll.' },
    ],
    facts: [
      { label: 'Park', value: '≈ 25,488 m²' },
      { label: 'Perimeter', value: '647 m' },
      { label: 'Altitude', value: '1,605–1,671 m' },
    ],
    labels: {
      river: 'Quindío River',
      road: 'Road to town',
      park: 'PANABI park',
      upper: 'Upper lot · proposed',
      access: 'Possible rear access · to be studied',
      section: 'Section',
    },
    altitude: 'Altitude',
    descent: 'Descent',
    unit: 'm',
    profileTop: 'Top shelf',
    profileBottom: 'Lower edge',
    schematic: 'Illustrated map of the park and its valley setting.',
  },

  light: {
    title: ['A day,', 'told by {the light.}'],
    intro:
      'Six moments across a mountain day. Mist, slope and long shadows change the same landscape.',
    railLabel: 'Hour in Salento',
    moments: [
      { id: 'dawn', time: '05:50', name: 'First light', text: 'Mist rests in the valley. The ridges appear one by one, the farthest first.' },
      { id: 'morning', time: '08:00', name: 'Morning', text: 'The mist lifts off the slope. Birdsong, wet leaves and layers of green coming into view.' },
      { id: 'noon', time: '12:00', name: 'Zenith', text: 'High light falls almost straight down. Shadows shrink to the base of the trees.' },
      { id: 'golden', time: '16:30', name: 'Golden hour', text: 'Warm light lies along the slope. A good hour for the table.' },
      { id: 'blue', time: '18:10', name: 'Blue hour', text: 'The valley turns blue. Down in town the lights come on; up here the evening is slower.' },
      { id: 'night', time: '21:00', name: 'Night', text: 'A quiet ritual after dark. The forest holds a soft light: bioluminescent worms in the undergrowth.' },
    ],
  },

  lineage: {
    title: ['A hillside', '{to discover.}'],
    intro: 'A reading of the park through its slope, forest, water and the wider Coffee Cultural Landscape of the region.',
    chapters: [
      { id: 'slope', when: 'The terrain', title: 'The hillside', role: 'Relief', text: 'The park follows a wooded slope with changing views from its upper edge to the valley below.' },
      { id: 'forest', when: 'The living park', title: 'The forest', role: 'Ecology', text: 'Flora and birds give the place its texture. The photographs offer a first look at its living landscape.' },
      { id: 'water', when: 'The valley', title: 'The water', role: 'Landscape', text: 'Water and the Quindío River belong to the valley setting around the park.' },
      { id: 'region', when: 'The region', title: 'Coffee Cultural Landscape', role: 'Context', text: 'Salento sits within a cultural landscape shaped by the region’s history. This is regional context, not a claim of coffee cultivation in the park.' },
    ],
  },

  experiences: {
    title: ['Five ways', '{into the place.}'],
    intro: 'Five ways to linger with the forest: quiet, scent, water, a regional table and a garden.',
    spaNote: 'Each way leads into a more intimate ritual inside the sanctuary.',
    hintPointer: 'Move over a name',
    hintTouch: 'Tap a name',
    items: [
      { id: 'calm', name: 'Calm', latin: 'quies', text: 'Quiet rooms facing the forest, made for doing very little.' },
      { id: 'aroma', name: 'Aroma', latin: 'aroma', text: 'Aromatic plants and the scents of the forest could thread the visit together.' },
      { id: 'water', name: 'Water', latin: 'aqua', text: 'Still water and warm water, set into the slope wherever the ground allows.' },
      { id: 'table', name: 'Table', latin: 'mensa', text: 'A slow table built around the produce of the region.' },
      { id: 'garden', name: 'Garden', latin: 'hortus', text: 'Paths along the forest edge, with its plants named and explained.' },
    ],
    waterVideo: 'Silent film of a mountain stream',
    waterVideoAlt: 'Silent close view of water passing over mossy rock',
  },

  spa: {
    title: ['Sanctuary', '{experiences.}'],
    intro: 'A considered sequence of touch, water, scent, warmth and quiet. Each ritual is imagined in conversation with the landscape.',
    heroAlt: 'Open massage room overlooking the mountain landscape, proposal image',
    coda: 'The landscape stays with you: in the warmth of stone, the scent of leaves and the pause before returning.',
    items: [
      { id: '01', title: 'A room open to the mountains', text: 'A private massage in an open room, with the ridgeline held in view.', alt: 'Proposed open massage room facing the mountains' },
      { id: '02', title: 'The scent ritual', text: 'Botanical oils and a slow aromatherapy sequence, chosen for the moment.', alt: 'Botanical oils and aromatic leaves' },
      { id: '03', title: 'Warm volcanic stone', text: 'The weight and warmth of stone meet a patient, unhurried touch.', alt: 'Volcanic stones laid out for a massage ritual' },
      { id: '04', title: 'Waters of the forest', text: 'Warm water, cool air and the sound of the valley in a private hydrotherapy circuit.', alt: 'Water and steam in the forest sanctuary' },
      { id: '05', title: 'Tea at the edge of the day', text: 'Regional herbs steeped slowly, served as the light changes.', alt: 'Regional herbal infusion served in ceramic cups' },
      { id: '06', title: 'A walk into the forest', text: 'A guided passage among leaves, shade and the small sounds of the hillside.', alt: 'Guided forest path in the sanctuary' },
      { id: '07', title: 'The room of quiet', text: 'A place to rest between experiences, with nothing to ask of the hour.', alt: 'Quiet room with wood, soft light and a forest view' },
      { id: '08', title: 'The table of origin', text: 'A regional table that follows the season and gives the visit its final note.', alt: 'Editorial table with regional ingredients' },
    ],
  },

  video: {
    kicker: 'PANABI on film',
    title: 'The place, in motion.',
    intro: 'A closer look at the park, its landscape and the water around it.',
    pending: 'A film portrait of the park will join this story.',
    posterAlt: 'Misty Andean ridges and green hillside near PANABI',
  },

  ecosystem: {
    title: ['One circle,', '{three parts.}'],
    intro:
      'The park shapes the experiences. A companion app could connect visits and events; a community could grow around the place.',
    nodes: {
      park: { name: 'The park', text: 'Forest, water and paths' },
      sanctuary: { name: 'The sanctuary', text: 'Experiences on the land' },
      app: { name: 'The app', text: 'Bookings, benefits, invitations, events, content' },
      guest: 'The community',
    },
    flows: ['landscape', 'visits', 'community'],
    invest: 'The sanctuary, the park, the app and its community grow from the same landscape.',
    appNote: 'Bookings are not open.',
    compare: {
      title: ['Today and', '{proposed.}'],
      today: 'Today',
      proposed: 'Proposed',
      todayCaption: 'The wooded hillside, photographed as it stands today.',
      proposedCaption: 'A proposed pavilion set into the photographed hillside.',
      valleyCaption: 'The valley view as it stands today.',
      renderAlt: 'Architectural proposal aligned with the real landscape photograph',
      disclaimer: 'A conceptual proposal. It does not define the final architectural design.',
      viewTitle: 'The valley, seen anew.',
      viewIntro: 'The same view, with a possible lookout among the ferns.',
      handle: 'Drag to compare today and proposed',
    },
  },

  vision: {
    label: 'What could become',
    title: ['A place shaped', '{by the land.}'],
    intro: 'The terrain and its living ecology set the terms. Paths, rooms and gardens could grow from the slope, subject to design and study.',
    today: 'What exists today',
    todayText: 'The park has a wooded hillside, flora, birds, water and views. The photographs show the landscape as it is.',
    imagined: 'What could grow here',
    items: [
      { title: 'A sequence of senses', text: 'Paths could move between quiet, aroma, water, a regional table and a garden. Each space would respond to the slope and the forest.' },
      { title: 'A companion beyond the visit', text: 'An app could bring bookings, benefits, invitations and events into one considered relationship with guests.' },
      { title: 'A community around the place', text: 'Walks, gatherings and shared care for the park could give visitors ways to stay connected.' },
      { title: 'Time to stay', text: 'Small residencies or wellbeing retreats could allow a slower encounter with the place, if the eventual design and approvals allow.' },
      { title: 'A living ecopark', text: 'The park’s flora and fauna could be woven into gentle walks, with its ecology as a guide rather than a backdrop.' },
    ],
  },

  proposal: {
    title: ['The proposal,', 'on {one card.}'],
    card: [
      { k: 'What it is', v: 'A sensory wellness sanctuary and its companion app, inside the PANABI park in Salento, Quindío.' },
      { k: 'What it includes', v: 'The sanctuary and the app. The proposal also contemplates acquiring the park land and the upper lot.' },
      { k: 'Next step', v: 'Request the dossier and arrange a conversation.' },
    ],
    phasesTitle: 'Phases, not promises',
    phases: [
      { id: 'concept', name: 'Concept', text: 'The land, the experience and the partners.' },
      { id: 'design', name: 'Design', text: 'Architecture, landscape and app, with studies of the land and access.' },
      { id: 'build', name: 'Construction', text: 'Building in stages, once permits are in place.' },
      { id: 'open', name: 'Opening', text: 'First guests, and the app in use.' },
    ],
    here: 'We are here',
    note: 'Timing follows the studies, the design and the partners.',
    cta: 'Request the dossier',
    legal:
      'This website presents a concept. It is not an offer of securities, a solicitation or investment advice. Land acquisition, access, land use, permits and timing are assumptions under study.',
  },

  close: {
    title: ['Request', 'the {dossier.}'],
    lede: 'A short document in English and Spanish with the land, the vision and the next steps. Tell us who you are and we will reply personally.',
    who: 'You are',
    roles: [
      { id: 'investor', name: 'Investor', text: 'Private or family capital' },
      { id: 'partner', name: 'Partner', text: 'Operator, architect, brand or service' },
    ],
    fields: { name: 'Name', email: 'Email', country: 'Country', message: 'Anything we should know (optional)' },
    consent: 'I agree that my details are used only to answer this request.',
    submit: 'Request the dossier',
    back: 'Back',
    prototype: 'Prototype: this form does not send anything yet.',
    thanks: 'Thank you. On the live site this request would reach the team directly.',
    thanksNote: 'Prototype: nothing was sent.',
    whatsapp: 'Talk on WhatsApp',
    year: 'Concept presentation · 2026',
    top: 'Back to the top',
  },

  holdingFooter: {
    ariaLabel: 'Natuaroma footer',
    eyebrow: 'Natuaroma ecosystem',
    brand: 'Natuaroma',
    intro: 'Three ways to make space for what feels good.',
    projectsLabel: 'Natuaroma projects',
    currentTag: 'You are here',
    newTabNote: 'opens in a new tab',
    projects: [
      {
        id: 'store',
        name: 'Natuaroma Store',
        href: 'https://www.natuaroma.shop',
        description: 'Botanical products for everyday rituals.',
        current: false,
      },
      {
        id: 'app',
        name: 'Balance App',
        href: 'https://www.natuaroma.shop/app',
        description: 'Guides, rituals and habits on your phone.',
        current: false,
      },
      {
        id: 'nubaria',
        name: 'NUBARIA at PANABI',
        href: 'https://nubaria.natuaroma.shop',
        description: 'An experience of nature and pause.',
        current: true,
      },
    ],
    linksLabel: 'Natuaroma links',
    links: [
      { label: 'About us', href: 'https://www.natuaroma.shop/nosotros', external: true },
      { label: 'Contact', href: 'mailto:hola@natuaroma.co', external: false },
      { label: 'Instagram', href: 'https://instagram.com/natuaroma', external: true },
      { label: 'Data policy', href: 'https://www.natuaroma.shop/politica-de-datos', external: true },
    ],
    legal: '© 2026 Natuaroma. Made in Colombia.',
  },
};

export type Copy = typeof en;
