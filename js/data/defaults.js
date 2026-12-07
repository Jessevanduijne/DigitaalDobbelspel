// Standaardinhoud van het spel. Teksten volgens het ontwerp (§4, §5, §6).

export const ROUNDS = [
  {
    title: 'Tot de cadeaus op zijn',
    rules: [
      'Trek een jokerkaart',
      'Pak een cadeau, maar pak het nog niet uit',
      'Helaas, niks',
      'Kies een cadeau uit voor iemand anders (nog niet uitpakken)',
      'Ruil een cadeau met een ander. Heb je niks? Steel er dan een.',
      'Sint Slots',
    ],
  },
  {
    title: 'Tot alle cadeaus uitgepakt zijn',
    rules: [
      'Trek een jokerkaart',
      'Gooi nog een keer',
      'Pak een van je eigen cadeaus uit. Niets meer ingepakt? Wijs iemand aan die mag uitpakken.',
      'Iedereen geeft een cadeau door naar rechts',
      'Wijs iemand aan die een cadeau mag uitpakken',
      'Sint Slots',
    ],
  },
  {
    title: 'Tot de tijd op is of de tafel stopt',
    ending: 'Wie niets heeft, krijgt een cadeau van degene met de meeste.',
    rules: [
      'Trek een jokerkaart',
      'Alle cadeaus gaan naar links of rechts. Jij bepaalt!',
      'Steel een cadeau van iemand',
      'Wijs twee spelers aan die een cadeau met elkaar ruilen',
      'Geef een cadeau aan degene met de minste cadeaus',
      'Sint Slots',
    ],
  },
];

// rounds: in welke rondes de actie op de Sint Slots kan vallen (geen rounds = altijd)
export const DEFAULT_ACTIONS = [
  { face: 'pakt een cadeau voor', sub: 'van de stapel of van iemand anders', rounds: [1] },
  { face: 'pakt een cadeau uit met', sub: 'allebei een eigen cadeau', rounds: [2] },
  { face: 'ruilt een cadeau met' },
  { face: 'steelt een cadeau van' },
  { face: 'steelt het favoriete cadeau van', sub: 'het cadeau waar die het blijst mee is', rounds: [3] },
  { face: 'geeft een cadeau aan' },
  { face: 'wisselt van plek met' },
  { face: 'slaat een beurt over', sub: 'samen met', verb: 'slaat een beurt over samen met' },
  { face: 'geeft twee cadeaus aan' },
  { face: 'krijgt twee cadeaus van' },
];

export const SLOT_JOKER_TEXT = 'Sint Slots!';
// oudere teksten van dezelfde kaart (bewaarde spellen)
export const LEGACY_SLOT_JOKER_TEXTS = ['Draai aan de gokkast!', 'Sint Slotmachine!'];

const REVERSE_JOKER = 'Omgekeerd! Vanaf nu gaat de beurt de andere kant op.';

export const DEFAULT_JOKERS = [
  'Steel een cadeau. Dat cadeau is beschermd tot de volgende joker.',
  'Je krijgt het cadeau waarvan iedereen samen vindt dat het het best bij je past.',
  'Steel het grootste cadeau.',
  'Steel het kleinste cadeau.',
  'Steel het meest gewilde cadeau. Wijs samen aan welk dat is.',
  'Steel het duurste cadeau. Twijfel? De groep beslist.',
  'Steel het zachtste cadeau. Voelen mag!',
  'Raad wat er in een ingepakt cadeau zit (van de stapel, of van iemand anders als de stapel op is). Klopt het? Dan mag je het houden.',
  'Niemand mag jouw cadeaus afpakken tot je volgende beurt (geldt niet voor doorgeven naar links of rechts).',
  'Tornado! Alle cadeaus schuiven drie plekken naar links.',
  REVERSE_JOKER,
  'Ruil twee cadeaus tussen twee andere spelers. Jij bepaalt wie.',
  SLOT_JOKER_TEXT,
  "Stem met z'n allen welk cadeau verplaatst wordt, en naar wie.",
  'Je krijgt een cadeau van degene met de meeste cadeaus.',
  'Steel een cadeau terug dat eerder van jou is gestolen. Is dat niet gebeurd? Dan gebeurt er niks.',
  'Geef een cadeau aan iemand die het echt verdiend heeft, en vertel waarom.',
  'Overtuig de rest dat je een bepaald cadeau echt nodig hebt. Niet overtuigd? Geen cadeau.',
  'Wissel van plek met iemand naar keuze. De cadeaus blijven liggen.',
  'Je krijgt van allebei je buren een cadeau!',
  'Jackpot! Je krijgt alle cadeaus van iemand naar keuze.',
];

// Standaardlijsten van vóór 5 december. Een bewaard spel dat precies deze lijst heeft
// (dus nooit zelf aangepast), krijgt automatisch de nieuwe standaard.
const NEW_STEAL_JOKERS = ['Steel het meest gewilde cadeau. Wijs samen aan welk dat is.', 'Steel het duurste cadeau. Twijfel? De groep beslist.', 'Steel het zachtste cadeau. Voelen mag!'];
// v3 = de 20 jokers van 7 december (zonder de omgekeerd-joker)
export const LEGACY_DEFAULT_JOKERS_V3 = DEFAULT_JOKERS.filter(j => j !== REVERSE_JOKER);
// v2 = de 17 jokers van 5 december (met jackpot, nog "je krijgt het grootste/kleinste")
export const LEGACY_DEFAULT_JOKERS_V2 = LEGACY_DEFAULT_JOKERS_V3.filter(j => !NEW_STEAL_JOKERS.includes(j)).map(j =>
  j === 'Steel het grootste cadeau.' ? 'Je krijgt het grootste cadeau (van de stapel of van iemand anders).'
  : j === 'Steel het kleinste cadeau.' ? 'Je krijgt het kleinste cadeau (van de stapel of van iemand anders).' : j);
// v1 = de oorspronkelijke 16 jokers
export const LEGACY_DEFAULT_JOKERS_V1 = LEGACY_DEFAULT_JOKERS_V2.filter(j => !j.startsWith('Jackpot!'));
// v2 = de 8 acties van 5 december (met "twee cadeaus", nog zonder rondes)
// v3 = de 9 acties met rondes (zonder 'steelt het favoriete cadeau van')
export const LEGACY_DEFAULT_ACTIONS_V3 = DEFAULT_ACTIONS.filter(a => a.face !== 'steelt het favoriete cadeau van');
export const LEGACY_DEFAULT_ACTIONS_V2 = LEGACY_DEFAULT_ACTIONS_V3.filter(a => a.face !== 'pakt een cadeau uit met').map(({ rounds, ...a }) => a);
// v1 = de oorspronkelijke 8 acties (met "alle cadeaus")
export const LEGACY_DEFAULT_ACTIONS_V1 = LEGACY_DEFAULT_ACTIONS_V2.map(a => ({ ...a,
  face: a.face === 'geeft twee cadeaus aan' ? 'geeft alle cadeaus aan' : a.face === 'krijgt twee cadeaus van' ? 'krijgt alle cadeaus van' : a.face }));

export const EXCLAMATIONS = ['Hoera!', 'Jippie!', 'Wow!', 'Leuk!', 'Yes!'];

export const PAWN_COLORS = ['#d23a32', '#2f5fa7', '#e7b94a', '#3a8a5c', '#8b3fa1', '#f08a24', '#1fa3a8', '#e05a9a', '#6b4a2b', '#5b6b7a'];

export const LIMITS = { minPlayers: 3, maxPlayers: 20 };

// Infobordjes 'Goed om te weten' naast de Sint Slots en de joker
export const INFO_SLOT = [
  'Wisselen van plek: de cadeaus blijven liggen. Je krijgt dus de stapel van de ander.',
  '"Pakt een cadeau voor": de eerste speler kiest een cadeau en geeft het aan de tweede.',
  'Stelen, krijgen of ruilen? Je kiest zelf welk cadeau.',
  'Heeft iemand te weinig cadeaus? Dan geef je wat je hebt, of er gebeurt niks.',
  'Daarna gaat de beurt gewoon door naar de volgende speler.',
];
export const INFO_JOKER = [
  '"Jij" is degene die de joker trok.',
  'Stelen: je kiest zelf welk cadeau, tenzij de kaart iets anders zegt.',
  'Steel-joker: ligt het cadeau nog op de stapel? Pak het daar, anders steel je het.',
  'Wisselen van plek: de cadeaus blijven liggen.',
  'Twijfel over het grootste, duurste of zachtste cadeau? De groep beslist samen.',
];

// Thema's. Sinterklaas en Kerst zijn uitgewerkt; Algemeen volgt later.
export const THEMES = [
  { id: 'sint', name: 'Sinterklaas', available: true, slotName: 'Sint Slots' },
  { id: 'kerst', name: 'Kerst', available: true, slotName: 'Santa Slots',
    music: [{ name: 'Het groene vilt', url: 'assets/audio/het-groene-vilt.mp3' }] },
  { id: 'algemeen', name: 'Algemeen', available: false },
];

/**
 * Standaardthema op deze datum: Sinterklaas van 1 november t/m 5 december, Kerst van 6 december t/m 1 januari, anders Algemeen.
 * Is dat thema nog niet beschikbaar, dan wordt het Sinterklaas.
 */
export function defaultThemeFor(date = new Date()) {
  const month = date.getMonth() + 1, day = date.getDate();
  const id = month === 11 || (month === 12 && day <= 5) ? 'sint'
    : month === 12 || (month === 1 && day === 1) ? 'kerst'
    : 'algemeen';
  return THEMES.some(t => t.id === id && t.available) ? id : THEMES[0].id;
}

/** Naam van de gokkast in het gekozen thema. */
export function slotName(theme) {
  return (THEMES.find(t => t.id === theme) || THEMES[0]).slotName || THEMES[0].slotName;
}

/**
 * Standaardmuziek van het thema, voor als er geen eigen muziek is gekozen.
 * Elk nummer heeft zijn url als id.
 */
export function themeMusic(theme) {
  const t = THEMES.find(x => x.id === theme);
  return (t?.music || []).map(m => ({ ...m, id: m.url, group: 'both' }));
}

/** Vervangt 'Sint Slots' in een standaardtekst door de gokkastnaam van het thema. */
export function themeText(text, theme) {
  return String(text).replaceAll(THEMES[0].slotName, slotName(theme));
}
