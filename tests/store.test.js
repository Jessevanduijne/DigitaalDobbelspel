import { test, assert, assertEqual } from './harness.js';
import { defaultState, loadState, saveState, STORAGE_KEY } from '../js/core/store.js';
import { DEFAULT_JOKERS, DEFAULT_ACTIONS, LEGACY_DEFAULT_JOKERS_V1, LEGACY_DEFAULT_JOKERS_V3 } from '../js/data/defaults.js';
test('store: de 20 standaardjokers van vóór de omgekeerd-joker worden de nieuwe standaard', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: LEGACY_DEFAULT_JOKERS_V3 }) }));
  assertEqual(st.jokers, DEFAULT_JOKERS);
});

function fake(init = {}) {
  const data = { ...init };
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}

test('store: sleutel', () => assertEqual(STORAGE_KEY, 'dds_state_v1'));
test('store: lege opslag geeft standaardstate', () => assertEqual(loadState(fake()), defaultState()));
test('store: kapotte JSON geeft standaardstate', () => assertEqual(loadState(fake({ dds_state_v1: '{kapot' })), defaultState()));
test('store: gooiende opslag → standaard laden, bewaren false', () => {
  const boom = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  assertEqual(loadState(boom), defaultState());
  assertEqual(saveState(defaultState(), boom), false);
});
test('store: null-opslag werkt', () => {
  assertEqual(loadState(null), defaultState());
  assertEqual(saveState(defaultState(), null), false);
});
test('store: bewaarde velden winnen, ontbrekende aangevuld', () => {
  const s = fake({ dds_state_v1: JSON.stringify({ version: 1, players: [{ id: 'p1', name: 'Lars', color: '#2f5fa7', mark: false }], round: 2 }) });
  const st = loadState(s);
  assertEqual(st.players[0].name, 'Lars');
  assertEqual(st.round, 2);
  assertEqual(st.sound, defaultState().sound);
});
test('store: ongeldige waarden hersteld', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, round: 7, actions: [], jokers: 'x', players: [{ foo: 1 }, { name: 'Sam' }] }) }));
  assertEqual(st.round, 1);
  assertEqual(st.actions.length, DEFAULT_ACTIONS.length);
  assertEqual(st.jokers.length, DEFAULT_JOKERS.length);
  assertEqual(st.players.map(p => p.name), ['Sam']);
});
test('store: opslaan en laden geeft hetzelfde', () => {
  const s = fake();
  const st = { ...defaultState(), round: 3 };
  assertEqual(saveState(st, s), true);
  assertEqual(loadState(s), st);
});
test('store: standaardstate is een verse kopie', () => {
  const a = defaultState(); a.actions.push({ face: 'x' });
  assertEqual(defaultState().actions.length, DEFAULT_ACTIONS.length);
});

test('store: oude slotmachine-jokertekst wordt omgezet', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: ['Draai aan de gokkast!', 'Tornado!'] }) }));
  assertEqual(st.jokers, ['Sint Slots!', 'Tornado!']);
});
test('store: ook de tussentijdse naam "Sint Slotmachine!" wordt omgezet', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: ['Sint Slotmachine!'] }) }));
  assertEqual(st.jokers, ['Sint Slots!']);
});

// de standaardlijst van vóór 5 december (16 jokers, slotmachinekaart nog met de oude naam)
const OLD_JOKERS = LEGACY_DEFAULT_JOKERS_V1.map(j => j === 'Sint Slots!' ? 'Draai aan de gokkast!' : j);
// de oorspronkelijke 8 standaardacties (vóór 5 december: 'alle cadeaus', zonder rondes)
const NIEUWE_ACTIES = ['pakt een cadeau uit met', 'steelt het favoriete cadeau van'];
const OLD_ACTIONS = DEFAULT_ACTIONS.filter(a => !NIEUWE_ACTIES.includes(a.face)).map(({ rounds, ...a }) => ({ ...a, face: a.face.replace('geeft twee cadeaus aan', 'geeft alle cadeaus aan').replace('krijgt twee cadeaus van', 'krijgt alle cadeaus van') }));
test('store: nooit aangepaste (oude standaard)jokers worden de nieuwe standaard', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: OLD_JOKERS }) }));
  assertEqual(st.jokers, DEFAULT_JOKERS);
});
test('store: zelf aangepaste jokers blijven staan (ook als je er alleen een paar weghaalde)', () => {
  const kort = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: OLD_JOKERS.slice(0, 5) }) }));
  assertEqual(kort.jokers.length, 5);
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: ['Mijn eigen joker!', 'Tornado! Alle cadeaus schuiven drie plekken naar links.'] }) }));
  assertEqual(st.jokers, ['Mijn eigen joker!', 'Tornado! Alle cadeaus schuiven drie plekken naar links.']);
});
test('store: nooit aangepaste (oude standaard)acties worden de nieuwe standaard', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, actions: OLD_ACTIONS }) }));
  assertEqual(st.actions, DEFAULT_ACTIONS);
});
test('store: zelf aangepaste acties blijven staan', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, actions: [{ face: 'danst met' }] }) }));
  assertEqual(st.actions, [{ face: 'danst met' }]);
});

// ---- reset vanuit het spelregelboekje ----
import { resetState } from '../js/core/store.js';
test('resetState: spelers weg, ronde 1, standaardregels, geluidsinstelling blijft', () => {
  const st = { ...defaultState(), players: [{ id: 'a', name: 'Oma' }], round: 3, jokers: ['Eigen'], actions: [{ face: 'danst met' }],
    namedJokers: false, timer: { enabled: true, minutes: 7, hidden: true }, sound: { effects: false, volume: 0.3 }, screen: 'game' };
  const same = resetState(st);
  assert(same === st, 'moet hetzelfde object aanpassen');
  assertEqual(st.players, []); assertEqual(st.round, 1);
  assertEqual(st.jokers, DEFAULT_JOKERS); assertEqual(st.actions, DEFAULT_ACTIONS); assertEqual(st.namedJokers, true);
  assertEqual(st.timer, defaultState().timer);
  assertEqual(st.sound, { effects: false, volume: 0.3 });
});

test('store: rondes bij acties worden bewaard en opgeschoond', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, actions: [{ face: 'x', rounds: [3, 1, 1, 9, 'a'] }, { face: 'y', rounds: [] }] }) }));
  assertEqual(st.actions, [{ face: 'x', rounds: [1, 3] }, { face: 'y' }]);
});
test('store: standaardacties van vóór de rondes (8 stuks, "twee cadeaus") worden de nieuwe standaard', () => {
  const v2 = DEFAULT_ACTIONS.filter(a => !NIEUWE_ACTIES.includes(a.face)).map(({ rounds, ...a }) => a);
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, actions: v2 }) }));
  assertEqual(st.actions, DEFAULT_ACTIONS);
});

test('store: standaardjokers van 5 december (17) en standaardacties met rondes (9) worden de nieuwe standaard', () => {
  const j17 = ['Steel een cadeau. Dat cadeau is beschermd tot de volgende joker.', 'Je krijgt het cadeau waarvan iedereen samen vindt dat het het best bij je past.',
    'Je krijgt het grootste cadeau (van de stapel of van iemand anders).', 'Je krijgt het kleinste cadeau (van de stapel of van iemand anders).',
    ...LEGACY_DEFAULT_JOKERS_V3.filter(j => !j.startsWith('Steel het ') && j !== 'Steel een cadeau. Dat cadeau is beschermd tot de volgende joker.' && j !== 'Je krijgt het cadeau waarvan iedereen samen vindt dat het het best bij je past.')];
  assertEqual(j17.length, 17);
  const a9 = DEFAULT_ACTIONS.filter(a => a.face !== 'steelt het favoriete cadeau van');
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: j17, actions: a9 }) }));
  assertEqual(st.jokers, DEFAULT_JOKERS);
  assertEqual(st.actions, DEFAULT_ACTIONS);
});

const NOV = new Date(2026, 10, 20), DEC10 = new Date(2026, 11, 10), MAR = new Date(2027, 2, 3);
const saved = obj => fake({ dds_state_v1: JSON.stringify({ version: 1, ...obj }) });

test('store: zonder eigen keuze volgt het thema de datum', () => {
  assertEqual(defaultState(NOV).theme, 'sint');
  assertEqual(defaultState(DEC10).theme, 'kerst');
  assertEqual(defaultState(NOV).themeChosen, false);
  // eerder bewaard zonder eigen keuze: bij een nieuw bezoek telt de datum
  assertEqual(loadState(saved({ theme: 'sint' }), DEC10).theme, 'kerst');
  assertEqual(loadState(saved({ theme: 'kerst' }), NOV).theme, 'sint');
});
test('store: een zelf gekozen thema blijft staan, ook na de datumgrens', () => {
  const st = loadState(saved({ theme: 'sint', themeChosen: true }), DEC10);
  assertEqual(st.theme, 'sint');
  assertEqual(st.themeChosen, true);
  assertEqual(loadState(saved({ theme: 'kerst', themeChosen: true }), NOV).theme, 'kerst');
});
test('store: een spel dat nog bezig is houdt zijn thema (pakjesavond na middernacht)', () => {
  assertEqual(loadState(saved({ theme: 'sint', screen: 'game' }), DEC10).theme, 'sint');
});
test('store: onbekend of nog niet beschikbaar thema wordt het datumthema', () => {
  assertEqual(loadState(saved({ theme: 'piraten', themeChosen: true }), DEC10).theme, 'kerst');
  assertEqual(loadState(saved({ theme: 'algemeen', themeChosen: true }), NOV).theme, 'sint');
});
test('resetState: zelf gekozen thema blijft staan, anders het datumthema', () => {
  const chosen = { ...defaultState(NOV), theme: 'kerst', themeChosen: true }; resetState(chosen);
  assertEqual(chosen.theme, 'kerst'); assertEqual(chosen.themeChosen, true);
  const auto = { ...defaultState(NOV), theme: 'algemeen-oud', themeChosen: false }; resetState(auto);
  assertEqual(auto.theme, defaultState().theme); assertEqual(auto.themeChosen, false);
});
test('store: zandloper-seconden worden bewaard (0-59), anders 0', () => {
  assertEqual(loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, timer: { enabled: true, minutes: 7, seconds: 30 } }) })).timer.seconds, 30);
  assertEqual(loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, timer: { minutes: 7, seconds: 99 } }) })).timer.seconds, 0);
  assertEqual(defaultState().timer.seconds, 0);
});
