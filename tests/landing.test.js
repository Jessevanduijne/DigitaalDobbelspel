import { test, assert } from './harness.js';
import { logoLidHTML } from '../js/ui/logo.js';

// De woorden op het deksel moeten binnen de doos passen en gecentreerd zijn, op elke breedte.
for (const w of [500, 420, 340, 300]) {
  test(`logo: titel past in een doos van ${w}px`, async () => {
    await document.fonts.ready;
    const box = document.getElementById('sandbox');
    box.innerHTML = `<div style="width:${w}px">${logoLidHTML()}</div>`;
    for (const span of box.querySelectorAll('.lid-title span')) {
      const r = document.createRange(); r.selectNodeContents(span);
      const text = r.getBoundingClientRect(), slot = span.getBoundingClientRect();
      assert(text.width <= slot.width + 1, `"${span.textContent}" te breed: ${Math.round(text.width)} > ${Math.round(slot.width)}`);
      assert(Math.abs((text.left - slot.left) - (slot.right - text.right)) <= 2, `"${span.textContent}" niet gecentreerd`);
    }
  });
}

// ---- terug naar de homepagina en verder spelen ----
import { mountLanding } from '../js/ui/landing.js';
import { defaultState } from '../js/core/store.js';
test('homepagina: "Verder spelen" als er een spel bezig is, en die gaat naar het spel', () => {
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  let shown = null;
  const st = { ...defaultState(), round: 2, players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }] };
  const cleanup = mountLanding(box.firstChild, { state: st, showScreen: n => { shown = n; } });
  const btn = box.querySelector('[data-continue]');
  assert(btn, 'geen Verder spelen-knop');
  btn.click();
  assert(shown === 'game', `ging naar ${shown}`);
  cleanup?.();
});
test('homepagina: geen "Verder spelen" zonder spelers', () => {
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  const cleanup = mountLanding(box.firstChild, { state: defaultState(), showScreen() {} });
  assert(!box.querySelector('[data-continue]'), 'knop hoort er niet te zijn');
  cleanup?.();
});
