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
