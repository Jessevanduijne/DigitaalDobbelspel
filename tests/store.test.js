import { test, assertEqual } from './harness.js';
import { defaultState, loadState, saveState, STORAGE_KEY } from '../js/core/store.js';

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
  assertEqual(st.actions.length, 8);
  assertEqual(st.jokers.length, 16);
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
  assertEqual(defaultState().actions.length, 8);
});

test('store: oude slotmachine-jokertekst wordt omgezet', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: ['Draai aan de gokkast!', 'Tornado!'] }) }));
  assertEqual(st.jokers, ['Sint Slots!', 'Tornado!']);
});
test('store: ook de tussentijdse naam "Sint Slotmachine!" wordt omgezet', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, jokers: ['Sint Slotmachine!'] }) }));
  assertEqual(st.jokers, ['Sint Slots!']);
});
