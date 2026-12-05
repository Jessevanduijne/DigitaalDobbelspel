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
