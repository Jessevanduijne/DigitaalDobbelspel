import { test, assert, assertEqual } from './harness.js';
import { ROUNDS, DEFAULT_ACTIONS, DEFAULT_JOKERS, SLOT_JOKER_TEXT, LIMITS, PAWN_COLORS, EXCLAMATIONS, THEMES, INFO_JOKER, slotName, themeText, themeMusic, defaultThemeFor } from '../js/data/defaults.js';

test('drie rondes met elk zes regels', () => {
  assertEqual(ROUNDS.length, 3);
  ROUNDS.forEach(r => assertEqual(r.rules.length, 6));
});
test('regel 1 is joker en regel 6 gokkast in elke ronde', () => {
  ROUNDS.forEach(r => { assertEqual(r.rules[0], 'Trek een jokerkaart'); assertEqual(r.rules[5], 'Sint Slots'); });
});
test('ronde 1 regel 3 zonder drank', () => assertEqual(ROUNDS[0].rules[2], 'Helaas, niks'));
test('10 acties, 20 jokers, één gokkastjoker', () => {
  assertEqual(DEFAULT_ACTIONS.length, 10);
  assertEqual(DEFAULT_JOKERS.length, 21);
  assertEqual(DEFAULT_JOKERS.filter(j => j === SLOT_JOKER_TEXT).length, 1);
});
test('limieten', () => assertEqual(LIMITS, { minPlayers: 3, maxPlayers: 20 }));
test('10 pionkleuren en 5 uitroepen', () => { assertEqual(PAWN_COLORS.length, 10); assertEqual(EXCLAMATIONS, ['Hoera!', 'Jippie!', 'Wow!', 'Leuk!', 'Yes!']); });

test('slotmachine-joker heet Sint Slots', () => assertEqual(SLOT_JOKER_TEXT, 'Sint Slots!'));

// ---- balans (simulatie 5 dec) ----
test('slotmachine: geen "alle cadeaus" meer, maar "twee cadeaus"', () => {
  const faces = DEFAULT_ACTIONS.map(a => a.face);
  assert(!faces.some(f => f.includes('alle')), faces.join('|'));
  assert(faces.includes('geeft twee cadeaus aan')); assert(faces.includes('krijgt twee cadeaus van'));
});
test('joker: jackpot met alle cadeaus', () => assert(DEFAULT_JOKERS.includes('Jackpot! Je krijgt alle cadeaus van iemand naar keuze.')));
test('ronde 2 regel 3 gaat door als je niets meer ingepakt hebt', () =>
  assertEqual(ROUNDS[1].rules[2], 'Pak een van je eigen cadeaus uit. Niets meer ingepakt? Wijs iemand aan die mag uitpakken.'));
test('ronde 3 heeft een afsluiting', () =>
  assertEqual(ROUNDS[2].ending, 'Wie niets heeft, krijgt een cadeau van degene met de meeste.'));

// ---- acties per ronde ----
test('acties per ronde: "pakt een cadeau voor" alleen ronde 1, "pakt een cadeau uit met" alleen ronde 2', () => {
  const voor = DEFAULT_ACTIONS.find(a => a.face === 'pakt een cadeau voor');
  const uit = DEFAULT_ACTIONS.find(a => a.face === 'pakt een cadeau uit met');
  assertEqual(voor.rounds, [1]);
  assertEqual(uit.rounds, [2]); assertEqual(uit.sub, 'allebei een eigen cadeau');
  assertEqual(DEFAULT_ACTIONS.filter(a => a.rounds).length, 3);
});

// ---- steel-jokers en ronde-3-actie ----
test('jokers: vijf steel-jokers, de oude "je krijgt het grootste/kleinste" zijn vervangen', () => {
  ['Steel het meest gewilde cadeau. Wijs samen aan welk dat is.', 'Steel het duurste cadeau. Twijfel? De groep beslist.',
   'Steel het zachtste cadeau. Voelen mag!', 'Steel het kleinste cadeau.', 'Steel het grootste cadeau.']
    .forEach(t => assert(DEFAULT_JOKERS.includes(t), t));
  assert(!DEFAULT_JOKERS.some(j => j.startsWith('Je krijgt het grootste') || j.startsWith('Je krijgt het kleinste')));
});
test('Sint Slots: "steelt het favoriete cadeau van" alleen in ronde 3', () => {
  const a = DEFAULT_ACTIONS.find(x => x.face === 'steelt het favoriete cadeau van');
  assertEqual(a.rounds, [3]); assertEqual(a.sub, 'het cadeau waar die het blijst mee is');
});

// ---- thema's ----
test('themas: Sinterklaas en Kerst beschikbaar, Algemeen binnenkort', () => {
  assertEqual(THEMES.map(t => t.id), ['sint', 'kerst', 'algemeen']);
  assertEqual(THEMES.map(t => t.available), [true, true, false]);
  assertEqual(THEMES.map(t => t.name), ['Sinterklaas', 'Kerst', 'Algemeen']);
});
test('gokkastnaam per thema: Sint Slots, Santa Slots bij kerst', () => {
  assertEqual(slotName('sint'), 'Sint Slots');
  assertEqual(slotName('kerst'), 'Santa Slots');
  assertEqual(slotName('onbekend'), 'Sint Slots');
  assertEqual(themeText(SLOT_JOKER_TEXT, 'kerst'), 'Santa Slots!');
  assertEqual(themeText(ROUNDS[0].rules[5], 'sint'), 'Sint Slots');
});
test('standaardmuziek: kerst heeft Het groene vilt, Sint heeft niets', () => {
  assertEqual(themeMusic('kerst').map(m => m.url), ['assets/audio/het-groene-vilt.mp3']);
  assertEqual(themeMusic('kerst')[0].id, 'assets/audio/het-groene-vilt.mp3');
  assertEqual(themeMusic('sint'), []);
});
test('standaardthema per datum: Sint 1 nov t/m 5 dec, Kerst 6 dec t/m 1 jan, anders Algemeen (nog niet klaar, dus Sint)', () => {
  const on = (y, m, d) => defaultThemeFor(new Date(y, m - 1, d));
  assertEqual(on(2026, 10, 31), 'sint'); // Algemeen is nog niet beschikbaar
  assertEqual(on(2026, 11, 1), 'sint');
  assertEqual(on(2026, 12, 5), 'sint');
  assertEqual(on(2026, 12, 6), 'kerst');
  assertEqual(on(2026, 12, 31), 'kerst');
  assertEqual(on(2027, 1, 1), 'kerst');
  assertEqual(on(2027, 1, 2), 'sint');
  assertEqual(on(2027, 7, 15), 'sint');
});
test('ronde 3: de 4 draait het spel niet meer om, dat doet nu een joker', () => {
  assertEqual(ROUNDS[2].rules[3], 'Wijs twee spelers aan die een cadeau met elkaar ruilen');
  assert(!ROUNDS.some(r => r.rules.some(t => /draait om/i.test(t))), 'omdraaien staat nog op de spelregelkaart');
  assert(DEFAULT_JOKERS.includes('Omgekeerd! Vanaf nu gaat de beurt de andere kant op.'), 'omgekeerd-joker ontbreekt');
});
// ---- infobordje joker ----
test('infobordje joker: één korte regel over steel-jokers, geen dubbele stapel-regel', () => {
  assert(INFO_JOKER.includes('Steel-joker: ligt het cadeau nog op de stapel? Pak het daar, anders steel je het.'));
  assert(!INFO_JOKER.some(i => i.startsWith('Stapel leeg?')));
});
