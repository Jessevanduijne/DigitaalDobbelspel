import { ROUNDS } from '../data/defaults.js';
import { setEnabled, isEnabled, unlock } from '../core/sound.js';
import { dieSvg } from './dice.js';
import { logoMarkHTML } from './logo.js';
import { pawnSvg } from './pawn.js';
import { openStage } from './stage.js';
import { createSlotMachine } from './slot-machine.js';
import { mountJokerDeck } from './joker-deck.js';
import { mountHourglass } from './hourglass.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function miniSlotHTML(players) {
  const a = players[0] || { name: '?', color: '#999' }, b = players[1] || players[0] || { name: '?', color: '#999' };
  return `<div class="mini-slot" aria-hidden="true">
    <div class="ms-marquee">★ SINT SLOT ★</div>
    <div class="ms-bulbs">${'<i></i>'.repeat(9)}</div>
    <div class="ms-windows">
      <div class="ms-win">${pawnSvg(a.color, a.mark)}<span>${esc(a.name)}</span></div>
      <div class="ms-win act">steelt een cadeau van</div>
      <div class="ms-win">${pawnSvg(b.color, b.mark)}<span>${esc(b.name)}</span></div>
    </div>
    <div class="ms-plate">TREK AAN DE HENDEL</div>
    <div class="ms-crank"><span class="rod"></span><span class="ball"></span></div>
  </div>`;
}

export function mountGame(root, ctx) {
  const { state } = ctx;
  ctx.busy = false;
  const parts = { deck: null, hourglass: null };

  root.innerHTML = `
  <div class="game">
    <header class="g-top">
      ${logoMarkHTML()}
      <div class="g-actions">
        <button class="btn btn-sm btn-ghost" data-rulebook>📖 <span class="lbl">Spelregelboekje</span></button>
        <button class="btn btn-sm btn-ghost" data-players>👥 <span class="lbl">Spelers</span></button>
        <button class="icon-btn" data-sound aria-pressed="true" title="Geluid aan/uit"></button>
      </div>
    </header>
    <div class="g-box">
      <section class="g-comp g-rules" aria-label="Spelregelkaart">
        <div class="g-label">SPELREGELKAART</div>
        <div class="g-rulecard" data-rulecard></div>
      </section>
      <section class="g-comp g-slot" aria-label="De gokkast">
        <div class="g-label">DE GOKKAST</div>
        <button class="g-slot-btn" data-open-slot aria-label="Open de gokkast">${miniSlotHTML(state.players)}</button>
        <button class="btn" data-open-slot>${dieSvg(6, { label: false, cls: "die btn-die", pip: "#b8302a" })} Draai aan de gokkast</button>
      </section>
      <section class="g-comp g-side">
        <div class="g-label">JOKERKAARTEN</div>
        <div class="g-deck" data-deck></div>
        <div class="g-label">ZANDLOPER</div>
        <div class="g-hourglass" data-hourglass></div>
      </section>
    </div>
  </div>`;

  const rulecard = root.querySelector('[data-rulecard]');

  function renderRules() {
    const r = ROUNDS[state.round - 1];
    rulecard.innerHTML = `
      <div class="g-tabs" role="tablist" aria-label="Ronde">
        ${ROUNDS.map((_, i) => `<button role="tab" class="g-tab ${state.round === i + 1 ? 'on' : ''}" aria-selected="${state.round === i + 1}" data-round="${i + 1}" ${ctx.busy ? 'disabled' : ''}>Ronde ${i + 1}</button>`).join('')}
      </div>
      <h2 class="g-round-title">RONDE ${state.round}</h2>
      <div class="g-round-sub serif-i">${esc(r.title)}</div>
      <ol class="g-rule-list">
        ${r.rules.map((txt, k) => {
          const special = k === 0 || k === 5;
          const die = dieSvg(k + 1, { pip: special ? '#b8302a' : '#2b2118' });
          return special
            ? `<li><button class="g-rule hl" data-special="${k === 0 ? 'joker' : 'slot'}" ${ctx.busy ? 'disabled' : ''}>${die}<span>${esc(txt)}</span><span class="go" aria-hidden="true">›</span></button></li>`
            : `<li><div class="g-rule">${die}<span>${esc(txt)}</span></div></li>`;
        }).join('')}
      </ol>`;
  }

  function setBusy(b) {
    ctx.busy = b;
    root.querySelectorAll('.g-tab, [data-special], [data-open-slot]').forEach(el => { el.disabled = b; });
    parts.deck?.setDisabled?.(b);
  }
  ctx.setBusy = setBusy;

  rulecard.addEventListener('click', e => {
    const tab = e.target.closest('[data-round]');
    if (tab && !ctx.busy) {
      const n = +tab.dataset.round;
      if (n !== state.round) {
        state.round = n; ctx.save(); renderRules();
        parts.hourglass?.onRoundChange?.();
      }
      return;
    }
    const sp = e.target.closest('[data-special]');
    if (sp && !ctx.busy) sp.dataset.special === 'slot' ? ctx.openSlot() : ctx.openJoker?.();
  });

  // ---------- gokkast ----------
  ctx.openSlot = () => {
    if (ctx.busy || document.querySelector('.stage-overlay.slot-stage')) return;
    unlock();
    const host = document.createElement('div');
    host.className = 'stage-slot-host';
    let machine = null;
    const close = openStage(host, {
      label: 'De gokkast',
      canClose: () => !machine?.isSpinning(),
      onClose: () => { machine?.destroy(); setBusy(false); },
    });
    host.closest('.stage-overlay').classList.add('slot-stage');
    machine = createSlotMachine(host, {
      getPlayers: () => state.players,
      getActions: () => state.actions,
      keyboard: true,
      onSpinStart: () => { setBusy(true); ctx.clips?.playRandom?.('gokkast'); },
      onResult: () => setBusy(false),
    });
    requestAnimationFrame(() => { machine.fit(); host.querySelector('.sm-lever')?.focus(); });
    return close;
  };
  root.querySelectorAll('[data-open-slot]').forEach(b => b.addEventListener('click', () => ctx.openSlot()));

  // ---------- kopbalk ----------
  const soundBtn = root.querySelector('[data-sound]');
  const renderSound = () => { soundBtn.textContent = isEnabled() ? '🔊' : '🔇'; soundBtn.setAttribute('aria-pressed', String(isEnabled())); soundBtn.setAttribute('aria-label', isEnabled() ? 'Geluid uitzetten' : 'Geluid aanzetten'); };
  soundBtn.addEventListener('click', () => { unlock(); setEnabled(!isEnabled()); state.sound.effects = isEnabled(); ctx.save(); renderSound(); });
  root.querySelector('[data-players]').addEventListener('click', () => { ctx.setupFrom = 'game'; ctx.showScreen('setup'); });
  root.querySelector('[data-rulebook]').addEventListener('click', () => ctx.openRulebook?.());

  renderSound();
  renderRules();

  parts.deck = mountJokerDeck(root.querySelector('[data-deck]'), ctx);
  parts.hourglass = mountHourglass(root.querySelector('[data-hourglass]'), ctx);
  ctx.hourglass = parts.hourglass;

  ctx.refreshGame = () => {
    root.querySelector('.g-slot-btn').innerHTML = miniSlotHTML(state.players);
    parts.deck?.rebuild?.();
    renderSound();
    renderRules();
  };

  return () => {
    document.querySelectorAll('.stage-overlay').forEach(o => o.remove());
    document.body.classList.remove('has-stage');
    parts.hourglass?.destroy?.();
    ctx.openSlot = null; ctx.openJoker = null; ctx.refreshGame = null; ctx.hourglass = null;
  };
}
