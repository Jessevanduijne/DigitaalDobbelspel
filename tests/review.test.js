// Tests naar aanleiding van de eindreview.
import { test, assert, assertEqual } from './harness.js';
import { createSlotMachine, linesNeeded } from '../js/ui/slot-machine.js';
import { createClipPlayer } from '../js/core/clips.js';
import { setEnabled, isEnabled } from '../js/core/sound.js';
import { mountHourglass } from '../js/ui/hourglass.js';
import { mountSetup } from '../js/ui/setup.js';
import { fakeAudioCtx } from './clips.test.js';
import { defaultState } from '../js/core/store.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
function host(w = 900, h = 800) {
  const box = document.getElementById('sandbox');
  box.innerHTML = `<div style="width:${w}px;height:${h}px;position:relative"></div>`;
  return box.firstChild;
}
const players = () => [
  { id: 'a', name: 'Oma Ria van der Berg-Jansen', color: '#d23a32', mark: false },
  { id: 'b', name: 'Lars', color: '#2f5fa7', mark: false },
  { id: 'c', name: 'Sam', color: '#e7b94a', mark: false },
];

test('review 1: lange teksten passen echt (geklemde .txt loopt niet over)', async () => {
  const c = host();
  const m = createSlotMachine(c, { getPlayers: players, getActions: () => [{ face: 'x'.repeat(60) }, { face: 'pakt een cadeau voor', sub: 'van de stapel of van iemand anders' }], durationScale: 0.01 });
  await sleep(60);
  const txts = [...c.querySelectorAll('.face .txt')];
  assert(txts.length > 0);
  txts.forEach(t => assert(linesNeeded(t) <= 2 && t.scrollWidth <= t.clientWidth + 1, `afgekapt: ${t.textContent} (${linesNeeded(t)} regels)`));
  m.destroy();
});

test('review 2: geluid uitzetten stopt een spelend fragment', async () => {
  const ac = fakeAudioCtx(18);
  const store = { available: true, list: async () => [{ id: 1, name: 'a', group: 'both' }], get: async () => new Blob(['a']) };
  const player = createClipPlayer(store, { getAudioContext: () => ac });
  await player.refresh();
  setEnabled(true);
  await player.playRandom('joker');
  ac.calls.length = 0;
  setEnabled(false);
  const stopped = ac.calls.some(c => c[0] === 'gain:ramp' && c[1] < 0.01);
  setEnabled(true);
  assert(stopped, 'fragment niet gestopt');
  assert(isEnabled());
});

test('review 5: uitslag met twee regels + toelichting past in de container', async () => {
  const c = host(900, 600);
  const m = createSlotMachine(c, { getPlayers: players, getActions: () => [{ face: 'pakt een cadeau voor', sub: 'van de stapel of van iemand anders' }], durationScale: 0.01 });
  await sleep(60);
  await m.spin();
  await sleep(60);
  const stage = c.querySelector('.sm-stage').getBoundingClientRect(), box = c.getBoundingClientRect();
  assert(stage.bottom <= box.bottom + 1, `uitslag valt eraf: ${Math.round(stage.bottom)} > ${Math.round(box.bottom)}`);
  m.destroy();
});

test('review 4a: zandloper loopt door na opnieuw tonen van het spelscherm', async () => {
  const ctx = { state: { ...defaultState(), timer: { enabled: true, minutes: 20 } }, save() {} };
  const box = document.getElementById('sandbox'); box.innerHTML = '<div id="h1"></div><div id="h2"></div>';
  const h1 = mountHourglass(box.querySelector('#h1'), ctx);
  box.querySelector('#h1 [data-toggle]').click();
  await sleep(1300);
  h1.destroy();
  mountHourglass(box.querySelector('#h2'), ctx);
  const txt = box.querySelector('#h2 .hg-time').textContent;
  assert(txt !== '20:00', `klok teruggezet: ${txt}`);
  ctx.hourglassCountdown?.pause();
});

test('review 4b: spelers aanpassen midden in het spel houdt de ronde', () => {
  const st = { ...defaultState(), round: 3, players: players() };
  let shown = null;
  const ctx = { state: st, save() {}, showScreen(n) { shown = n; }, setupFrom: 'game' };
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  mountSetup(box.firstChild, ctx);
  assert(box.querySelector('[data-back-game]'), 'geen knop terug naar het spel');
  box.querySelector('[data-start]').click();
  assertEqual(shown, 'game');
  assertEqual(st.round, 3);
});

// ---- eigen tijd in de zandloper ----
test('zandloper: zelf een tijd invoeren (minuten en seconden)', async () => {
  const ctx = { state: { ...defaultState(), timer: { enabled: true, minutes: 20, seconds: 0, hidden: false } }, save() {} };
  ctx.hourglassCountdown = null;
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  mountHourglass(box.firstChild, ctx);
  const mm = box.querySelector('[data-set-min]'), ss = box.querySelector('[data-set-sec]');
  assert(mm && ss, 'geen invoervelden');
  mm.value = '7'; ss.value = '30';
  mm.dispatchEvent(new Event('change', { bubbles: true }));
  assertEqual(box.querySelector('.hg-time').textContent, '07:30');
  assertEqual(ctx.state.timer.minutes, 7); assertEqual(ctx.state.timer.seconds, 30);
  ctx.hourglassCountdown?.pause();
});

test('klaarzetten: een eigen zandlopertijd (3:45) blijft staan als je het minutenveld niet aanraakt', () => {
  const st = { ...defaultState(), players: players(), timer: { enabled: true, minutes: 3, seconds: 45, hidden: false } };
  const ctx = { state: st, save() {}, showScreen() {}, setupFrom: 'game' };
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  mountSetup(box.firstChild, ctx);
  box.querySelector('[data-start]').click();
  assertEqual([st.timer.minutes, st.timer.seconds], [3, 45]);
});
