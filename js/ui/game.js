import { ROUNDS } from '../data/defaults.js';
import { setEnabled, isEnabled, unlock } from '../core/sound.js';
import { dieSvg } from './dice.js';
import { logoMarkHTML } from './logo.js';
import { openStage } from './stage.js';
import { createSlotMachine } from './slot-machine.js';
import { mountJokerDeck } from './joker-deck.js';
import { mountHourglass } from './hourglass.js';
import { showBanner } from './banner.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function mountGame(root, ctx) {
  const { state } = ctx;
  ctx.busy = false;
  const parts = { deck: null, hourglass: null };
  const closers = new Set(); // open overlays, zodat we ze netjes kunnen sluiten

  root.innerHTML = `
  <div class="game">
    <header class="g-top">
      ${logoMarkHTML()}
      <div class="g-actions">
        <button class="btn btn-sm btn-ghost" data-rulebook>📖 <span class="lbl">Spelregelboekje</span></button>
        <button class="btn btn-sm btn-ghost" data-players>👥 <span class="lbl">Spelers</span></button>
        <button class="btn btn-sm btn-ghost" data-reset>↺ <span class="lbl">Opnieuw beginnen</span></button>
        <button class="icon-btn" data-sound aria-pressed="true" title="Geluid aan/uit"></button>
      </div>
    </header>
    <div class="g-box">
      <section class="g-comp g-pic g-slots" aria-label="Sint Slots">
        <div class="g-label">GOOI JE EEN 6?</div>
        <button class="pic-btn" data-open-slot aria-label="Sint Slots: trek aan de hendel">
          <span class="pic-frame"><img src="assets/img/sint-slots.jpg" alt="" width="653" height="900" draggable="false"></span>
          <span class="pic-cap"><b>Sint Slots</b><i>Trek aan de hendel!</i></span>
        </button>
      </section>
      <section class="g-comp g-rules" aria-label="Spelregelkaart">
        <div class="g-label">SPELREGELKAART</div>
        <div class="g-rulecard" data-rulecard></div>
      </section>
      <section class="g-comp g-pic g-joker" aria-label="Joker">
        <div class="g-label">GOOI JE EEN 1?</div>
        <div class="g-joker-slot" data-deck></div>
      </section>
    </div>
    <div class="hg-fab-wrap">
      <div class="hg-pop" data-hg-pop hidden role="dialog" aria-label="Zandloper">
        <div class="hg-pop-head"><span>ZANDLOPER</span><button class="hg-pop-x" data-hg-close aria-label="Zandloper sluiten">×</button></div>
        <div data-hourglass></div>
      </div>
      <button class="hg-fab" data-hg-fab aria-expanded="false" aria-label="Zandloper">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h12v2c0 3.2-2.3 5.4-4.3 6.9L12.5 12l1.2 1.1C15.7 14.6 18 16.8 18 20v2H6v-2c0-3.2 2.3-5.4 4.3-6.9l1.2-1.1-1.2-1.1C8.3 9.4 6 7.2 6 4V2zm2 2c0 2.3 1.8 4 3.6 5.4l.4.3.4-.3C14.2 8 16 6.3 16 4H8zm4 10.3-.4.3C9.8 16 8 17.7 8 20h8c0-2.3-1.8-4-3.6-5.4l-.4-.3z" fill="currentColor"/></svg>
        <span class="hg-fab-time" data-hg-time hidden></span>
      </button>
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
    root.querySelectorAll('.g-tab, [data-special], [data-open-slot], [data-reset]').forEach(el => { el.disabled = b; });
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

  // ---------- Sint Slots ----------
  ctx.openSlot = () => {
    if (ctx.busy || document.querySelector('.stage-overlay.slot-stage')) return;
    unlock();
    const host = document.createElement('div');
    host.className = 'stage-slot-host';
    let machine = null;
    // sluiten mag altijd, ook tijdens het draaien; het geluidje fade dan rustig weg
    const close = openStage(host, {
      label: 'Sint Slots',
      onClose: () => { closers.delete(close); machine?.destroy(); ctx.clips?.stop?.(); setBusy(false); },
    });
    closers.add(close);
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
  root.querySelector('[data-reset]').addEventListener('click', () => {
    if (ctx.busy) return;
    if (!confirm('Opnieuw beginnen? Jullie gaan terug naar ronde 1 met dezelfde spelers. De jokerstapel wordt geschud en de zandloper gaat terug.')) return;
    ctx.resetGame();
  });

  ctx.resetGame = () => {
    closers.forEach(c => c(true));
    ctx.clips?.stop?.();
    state.round = 1;
    ctx.save();
    parts.deck?.rebuild?.();
    parts.hourglass?.reset?.();
    renderRules();
    showBanner('↺ Nieuw spel: ronde 1');
  };

  renderSound();
  renderRules();

  parts.deck = mountJokerDeck(root.querySelector('[data-deck]'), ctx, { onOverlay: c => closers.add(c) });
  // zandloper: ronde knop rechtsonder, met een uitklapvenster
  const fab = root.querySelector('[data-hg-fab]'), pop = root.querySelector('[data-hg-pop]'), fabTime = root.querySelector('[data-hg-time]');
  const setPop = open => { pop.hidden = !open; fab.setAttribute('aria-expanded', String(open)); fab.classList.toggle('open', open); };
  fab.addEventListener('click', () => { unlock(); setPop(pop.hidden); });
  root.querySelector('[data-hg-close]').addEventListener('click', () => setPop(false));
  const onDocDown = e => { if (!pop.hidden && !e.target.closest('.hg-fab-wrap')) setPop(false); };
  const onEsc = e => { if (e.key === 'Escape' && !pop.hidden && !document.querySelector('.stage-overlay')) setPop(false); };
  document.addEventListener('pointerdown', onDocDown);
  document.addEventListener('keydown', onEsc);
  parts.hourglass = mountHourglass(root.querySelector('[data-hourglass]'), ctx, {
    onState: st => {
      const showTime = st.enabled && !st.hidden && (st.running || st.finished || st.left < st.total);
      fabTime.hidden = !showTime;
      if (showTime) fabTime.textContent = st.label;
      fab.classList.toggle('running', !!st.running);
      fab.classList.toggle('warn', !!st.warn);
      fab.classList.toggle('done', !!st.finished);
      fab.classList.toggle('off', !st.enabled);
    },
  });
  ctx.hourglass = parts.hourglass;

  ctx.refreshGame = () => {
    parts.deck?.rebuild?.();
    renderSound();
    renderRules();
  };

  return () => {
    // overlays echt sluiten (niet alleen weghalen), zodat timers en toetsen stoppen
    [...closers].forEach(c => c(true));
    document.querySelectorAll('.stage-overlay').forEach(o => o.remove());
    document.body.classList.remove('has-stage');
    parts.hourglass?.destroy?.();
    document.removeEventListener('pointerdown', onDocDown);
    document.removeEventListener('keydown', onEsc);
    ctx.openSlot = null; ctx.openJoker = null; ctx.refreshGame = null; ctx.hourglass = null; ctx.resetGame = null;
  };
}
