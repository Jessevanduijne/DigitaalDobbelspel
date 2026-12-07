import { test, assert, assertEqual } from './harness.js';
import { createSlotMachine } from '../js/ui/slot-machine.js';

const players = () => [
  { id: 'a', name: 'Oma Ria van der Berg-Jansen', color: '#d23a32', mark: false },
  { id: 'b', name: 'Lars', color: '#2f5fa7', mark: false },
  { id: 'c', name: 'Sam', color: '#e7b94a', mark: true },
];
function host() {
  const box = document.getElementById('sandbox');
  box.innerHTML = '<div style="width:900px;height:800px;position:relative"></div>';
  return box.firstChild;
}
const frame = () => new Promise(r => setTimeout(r, 60)); // rAF loopt niet in een verborgen tab

test('gokkast: lange teksten passen in de vakjes', async () => {
  const c = host();
  const m = createSlotMachine(c, { getPlayers: players, getActions: () => [{ face: 'x'.repeat(60) }, { face: 'ruilt een cadeau met' }], durationScale: 0.01 });
  await frame();
  const fits = [...c.querySelectorAll('.face .fit')];
  assert(fits.length > 0, 'geen vakjes');
  fits.forEach(f => {
    assert(f.scrollHeight <= f.clientHeight + 1, `te hoog: ${f.textContent}`);
    assert(f.scrollWidth <= f.clientWidth + 1, `te breed: ${f.textContent}`);
  });
  m.destroy();
});

test('gokkast: twee keer spin() tegelijk geeft één uitslag', async () => {
  const c = host();
  const m = createSlotMachine(c, { getPlayers: players, getActions: () => [{ face: 'ruilt een cadeau met' }], durationScale: 0.01 });
  await frame();
  const p1 = m.spin();
  const p2 = m.spin();
  assertEqual(await p2, null);
  const r1 = await p1;
  assert(r1 && r1.wie.id !== r1.met.id, 'geen geldige uitslag');
  assertEqual(r1.sentence, `${r1.wie.name} ruilt een cadeau met ${r1.met.name}!`);
  assertEqual(m.isSpinning(), false);
  m.destroy();
});

test('gokkast: vakje voor de uitslag staat na stoppen voor het venster', async () => {
  const c = host();
  const m = createSlotMachine(c, { getPlayers: players, getActions: () => [{ face: 'steelt een cadeau van' }, { face: 'geeft een cadeau aan' }], durationScale: 0.01 });
  await frame();
  for (let k = 0; k < 3; k++) {
    const r = await m.spin();
    const front = m._frontTexts();
    assertEqual(front[0], r.wie.name); assertEqual(front[1], r.actie.face); assertEqual(front[2], r.met.name);
  }
  m.destroy();
});

test('gokkast: korte namen en acties worden groot weergegeven (niet tot het minimum verkleind)', async () => {
  const c = host();
  const m = createSlotMachine(c, { getPlayers: () => [{ id: 'a', name: 'Sam', color: '#d23a32' }, { id: 'b', name: 'Lars', color: '#2f5fa7' }, { id: 'c', name: 'Oma', color: '#e7b94a' }],
    getActions: () => [{ face: 'ruilt een cadeau met' }], durationScale: 0.01 });
  await frame();
  const name = parseFloat(c.querySelector('[data-reel="0"] .fit').style.fontSize);
  const act = parseFloat(c.querySelector('[data-reel="1"] .fit').style.fontSize);
  assert(name >= 28, `naam te klein: ${name}px`);
  assert(act >= 22, `actie te klein: ${act}px`);
  m.destroy();
});

test('gokkast: kerstthema heet Santa Slots, met rendier en zonder paard of pepernoten', async () => {
  const c = host();
  const m = createSlotMachine(c, { getPlayers: players, getActions: () => [{ face: 'ruilt een cadeau met' }], durationScale: 0.01, theme: 'kerst' });
  await frame();
  assertEqual(c.querySelector('.sm-title').textContent, 'SANTA SLOTS');
  assert(c.classList.contains('sm-kerst'), 'geen kerstklasse');
  assert(c.querySelector('.reindeer') && c.querySelector('.sleigh') && c.querySelector('.sm-deco.elf') && c.querySelector('.sm-deco.tree'), 'kerstversiering ontbreekt');
  assertEqual(c.querySelectorAll('.sm-letter, .tr-nut, .tr-coin:not(.gold)').length, 0);
  assert(c.querySelectorAll('.tr-gift svg').length >= 3, 'geen getekende cadeautjes');
  m.destroy();
});

test('gokkast: zonder thema blijft het de Sint Slots', async () => {
  const c = host();
  const m = createSlotMachine(c, { getPlayers: players, getActions: () => [{ face: 'ruilt een cadeau met' }], durationScale: 0.01 });
  await frame();
  assertEqual(c.querySelector('.sm-title').textContent, 'SINT SLOTS');
  assert(!c.classList.contains('sm-kerst'), 'kerstklasse bij Sint');
  m.destroy();
});

import { celebrate } from '../js/ui/fx.js';
const fxPieces = () => [...document.body.querySelectorAll('div[aria-hidden="true"] > div')];
const isPepernoot = el => el.style.background.includes('#d4955a') || el.style.background.includes('212, 149, 90');
test('feestregen: kerst geeft kerstballen en geen pepernoten, Sint geeft pepernoten', () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  fxPieces().forEach(el => el.remove());
  celebrate({ count: 30, theme: 'kerst' });
  const kerst = fxPieces();
  assert(kerst.filter(el => el.querySelector('i')).length >= 8, 'te weinig kerstballen');
  assertEqual(kerst.filter(isPepernoot).length, 0);
  kerst.forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.remove(); });
  celebrate({ count: 30 });
  const sint = fxPieces();
  assert(sint.filter(isPepernoot).length >= 5, 'geen pepernoten bij Sint');
  assertEqual(sint.filter(el => el.querySelector('i')).length, 0);
  sint.forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.remove(); });
});
