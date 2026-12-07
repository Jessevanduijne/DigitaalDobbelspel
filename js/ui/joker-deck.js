// De stapel jokerkaarten: schudden, één kaart trekken en omdraaien.
import { createDeck } from '../core/deck.js';
import { INFO_JOKER, slotName, themeText } from '../data/defaults.js';
import { sfx, unlock } from '../core/sound.js';
import { celebrate } from './fx.js';
import { openStage } from './stage.js';
import { fitText } from './slot-machine.js';
import { dieSvg } from './dice.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const isReduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// tijden (ms) voor de spanning bij het trekken: ~3,7 s in totaal
const SHUFFLE_ROUNDS = 3, SHUFFLE_ROUND_MS = 780, HOLD_MS = 700, FLIP_MS = 700;

const backHTML = '<div class="jk-back"><span>JOKER</span></div>';

export function mountJokerDeck(slotEl, ctx, { animScale = 1, onOverlay = () => {} } = {}) {
  const { state } = ctx;
  let deck = null;
  let drawing = false;
  let closeStage = null;
  let scene = null;
  const reduced = isReduced();
  const t = ms => Math.max(1, ms * animScale * (reduced ? 0.3 : 1));

  slotEl.innerHTML = `
    <button class="pic-btn" data-draw aria-label="Joker: trek een jokerkaart">
      <span class="pic-frame"><img src="assets/img/${state.theme === 'kerst' ? 'kerst-joker' : 'joker'}.jpg" alt="" width="778" height="900" draggable="false"></span>
      <span class="pic-cap">${dieSvg(1, { label: false, pip: '#b8302a' })}<span>Gooi je een 1?</span></span>
    </button>`;

  function rebuild() {
    deck = createDeck({ jokers: state.jokers, players: state.players, named: state.namedJokers });
  }
  rebuild();

  function setDisabled(b) { slotEl.querySelectorAll('[data-draw]').forEach(el => { el.disabled = b; }); }

  function ensureScene() {
    if (scene && document.contains(scene)) return scene;
    scene = document.createElement('div');
    scene.className = 'jk-scene';
    scene.innerHTML = `
      <div class="jk-table">
        <div class="jk-pile"><div class="jk-card-back p1">${backHTML}</div><div class="jk-card-back p2">${backHTML}</div><div class="jk-card-back p3">${backHTML}</div></div>
        <div class="jk-card" aria-live="polite">
          <div class="jk-face jk-back-face">${backHTML}</div>
          <div class="jk-face jk-front">
            <div class="jk-head">${dieSvg(1, { pip: '#b8302a', label: false })}<span>JOKER</span>${dieSvg(1, { pip: '#b8302a', label: false })}</div>
            <div class="jk-text"></div>
            <div class="jk-foot">digitaaldobbelspel.nl</div>
          </div>
        </div>
      </div>
      <div class="jk-actions"></div>`;
    closeStage = openStage(scene, {
      label: 'Jokerkaart',
      info: { title: 'Goed om te weten', items: INFO_JOKER },
      // sluiten mag altijd, ook midden in het trekken; het geluidje fade dan rustig weg
      onClose: () => { scene = null; closeStage = null; ctx.clips?.stop?.(); },
    });
    onOverlay(closeStage);
    return scene;
  }

  async function draw() {
    if (drawing || ctx.busy) return null;
    drawing = true;
    ctx.setBusy?.(true);
    setDisabled(true);
    unlock();
    try {
      const sc = ensureScene();
      const card = sc.querySelector('.jk-card');
      const actions = sc.querySelector('.jk-actions');
      actions.innerHTML = '';
      card.classList.remove('flipped', 'out');
      card.style.setProperty('--flip', t(FLIP_MS) + 'ms');
      sc.style.setProperty('--shuffle', t(SHUFFLE_ROUND_MS) + 'ms');

      ctx.clips?.playRandom?.('joker');
      // spanning: een paar keer schudden, dan de kaart even laten hangen, dan langzaam omdraaien
      for (let round = 0; round < SHUFFLE_ROUNDS; round++) {
        sc.classList.remove('shuffling'); void sc.offsetWidth; sc.classList.add('shuffling');
        sfx.shuffle();
        await sleep(t(SHUFFLE_ROUND_MS + 40));
        if (scene !== sc) return null; // tussentijds gesloten
      }
      sc.classList.remove('shuffling');

      const c = deck.draw();
      const textEl = sc.querySelector('.jk-front .jk-text');
      textEl.textContent = c.kind === 'slot' ? themeText(c.text, state.theme) : c.text;
      card.classList.add('out', 'tease');
      await sleep(t(HOLD_MS));
      if (scene !== sc) return null;
      card.classList.remove('tease');
      card.classList.add('flipped');
      sfx.flip();
      fitText(textEl, 34, 16);
      await sleep(t(FLIP_MS + 40));
      if (scene !== sc) return null;

      if (animScale >= 1) { celebrate({ count: 40, theme: state.theme }); sfx.win(); }
      renderActions(actions, c);
      return c;
    } finally {
      drawing = false;
      ctx.setBusy?.(false);
      setDisabled(false);
    }
  }

  function renderActions(actions, c) {
    const btns = [];
    if (c.kind === 'named') btns.push('<button class="btn btn-gold" data-again>Ben jij het zelf? Trek opnieuw</button>');
    if (c.kind === 'slot') btns.push(`<button class="btn" data-toslot>${dieSvg(6, { label: false, cls: 'die btn-die', pip: '#b8302a' })} Naar de ${slotName(state.theme)}!</button>`);
    btns.push('<button class="btn btn-ghost" data-done>Klaar</button>');
    actions.innerHTML = btns.join('');
    actions.querySelector('[data-again]')?.addEventListener('click', () => draw());
    actions.querySelector('[data-toslot]')?.addEventListener('click', () => { closeStage?.(); ctx.openSlot?.(); });
    actions.querySelector('[data-done]').addEventListener('click', () => closeStage?.());
    (actions.querySelector('[data-again], [data-toslot]') || actions.querySelector('[data-done]')).focus();
  }

  slotEl.addEventListener('click', e => { if (e.target.closest('[data-draw]')) draw(); });
  ctx.openJoker = () => draw();

  return { draw, rebuild, setDisabled, isDrawing: () => drawing };
}
