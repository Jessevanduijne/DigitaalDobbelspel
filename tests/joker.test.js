import { test, assert, assertEqual } from './harness.js';
import { mountJokerDeck } from '../js/ui/joker-deck.js';
import { DEFAULT_JOKERS } from '../js/data/defaults.js';

function mkCtx() {
  return {
    state: { jokers: DEFAULT_JOKERS.slice(), namedJokers: true, players: [{ id: 'a', name: 'Oma', color: '#d23a32' }, { id: 'b', name: 'Lars', color: '#2f5fa7' }, { id: 'c', name: 'Sam', color: '#e7b94a' }] },
    busy: false,
    setBusy(b) { this.busy = b; },
  };
}

test('joker: trekken tijdens de animatie wordt genegeerd', async () => {
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  const ctx = mkCtx();
  const deck = mountJokerDeck(box.firstChild, ctx, { animScale: 0.01 });
  const p1 = deck.draw();
  const p2 = deck.draw();
  assertEqual(await p2, null);
  const c1 = await p1;
  assert(c1 && typeof c1.text === 'string' && c1.text.length > 0, 'geen kaart');
  assertEqual(ctx.busy, false);
  assertEqual(deck.isDrawing(), false);
  document.querySelectorAll('.stage-overlay').forEach(o => o.remove());
});

test('joker: kaarttekst staat op de omgedraaide kaart', async () => {
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  const deck = mountJokerDeck(box.firstChild, mkCtx(), { animScale: 0.01 });
  const c = await deck.draw();
  const front = document.querySelector('.stage-overlay .jk-front .jk-text');
  assertEqual(front.textContent, c.text);
  document.querySelectorAll('.stage-overlay').forEach(o => o.remove());
});

test('joker: sluiten tijdens het trekken kan, en zet bezig terug', async () => {
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  const ctx = mkCtx();
  const deck = mountJokerDeck(box.firstChild, ctx, { animScale: 0.2 });
  const p = deck.draw();
  await new Promise(r => setTimeout(r, 20));
  document.querySelector('.stage-overlay .stage-close').click();
  assertEqual(document.querySelectorAll('.stage-overlay').length, 0, 'overlay niet gesloten');
  assertEqual(await p, null);
  assertEqual(ctx.busy, false);
  assertEqual(deck.isDrawing(), false);
});

// ---- feedback: sluitknop en spanning ----
import { openStage } from '../js/ui/stage.js';
test('overlay: sluitknop is gecentreerd zonder transform (anders verspringt hij bij indrukken)', () => {
  const close = openStage(document.createElement('div'), {});
  const btn = document.querySelector('.stage-overlay .stage-close');
  assertEqual(getComputedStyle(btn).transform, 'none');
  close(true);
});
test('joker: schudden duurt lang genoeg voor spanning (minstens 3 s bij normale snelheid)', async () => {
  const box = document.getElementById('sandbox'); box.innerHTML = '<div></div>';
  const deck = mountJokerDeck(box.firstChild, mkCtx(), { animScale: 0.1 });
  const t0 = performance.now();
  await deck.draw();
  const ms = performance.now() - t0;
  assert(ms >= 300, `te kort: ${Math.round(ms)} ms bij animScale 0.1`);
  document.querySelectorAll('.stage-overlay').forEach(o => o.remove());
});

test('overlay: infobordje "Goed om te weten" met punten', () => {
  const close = openStage(document.createElement('div'), { info: { title: 'Goed om te weten', items: ['Bij wisselen blijven de cadeaus liggen.', 'Tweede punt'] } });
  const board = document.querySelector('.stage-overlay .info-board');
  assert(board, 'geen infobordje');
  assertEqual(board.querySelectorAll('li').length, 2);
  assert(board.textContent.includes('Bij wisselen blijven de cadeaus liggen.'));
  close(true);
});
