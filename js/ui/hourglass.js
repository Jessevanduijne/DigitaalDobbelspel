// De zandloper: optionele aftelklok per ronde.
import { createCountdown, formatTime } from '../core/timer.js';
import { sfx, unlock } from '../core/sound.js';
import { celebrate } from './fx.js';
import { showBanner } from './banner.js';
import { ROUNDS } from '../data/defaults.js';

const glassSVG = `
<svg class="hg-svg" viewBox="0 0 60 90" aria-hidden="true">
  <defs>
    <clipPath id="hg-top"><path d="M10 8 H50 C50 30 33 38 31 45 H29 C27 38 10 30 10 8Z"/></clipPath>
    <clipPath id="hg-bot"><path d="M29 45 H31 C33 52 50 60 50 82 H10 C10 60 27 52 29 45Z"/></clipPath>
  </defs>
  <rect x="4" y="2" width="52" height="7" rx="2" fill="#8a5a2b"/><rect x="4" y="81" width="52" height="7" rx="2" fill="#8a5a2b"/>
  <g clip-path="url(#hg-top)"><rect class="hg-sand-top" x="0" y="8" width="60" height="37" fill="#e7b94a"/></g>
  <g clip-path="url(#hg-bot)"><rect class="hg-sand-bot" x="0" y="82" width="60" height="0" fill="#e7b94a"/></g>
  <path d="M10 8 H50 C50 30 33 38 31 45 C33 52 50 60 50 82 H10 C10 60 27 52 29 45 C27 38 10 30 10 8Z" fill="rgba(255,255,255,.18)" stroke="#2b2118" stroke-width="2"/>
</svg>`;

export function mountHourglass(slotEl, ctx, { onState = () => {} } = {}) {
  const { state } = ctx;
  let cd = null;
  let promptOpen = false;

  function total() { return Math.max(10, (state.timer.minutes || 0) * 60 + (state.timer.seconds || 0)); }

  // De klok leeft in ctx, zodat hij doorloopt als het spelscherm opnieuw wordt getoond
  // (bijv. na "Spelers" aanpassen). Elke mount koppelt zijn eigen teken-functies.
  ctx.hourglassCb = { tick: l => draw(l), done: () => done(), warn: () => warn() };
  function makeCountdown() {
    if (!ctx.hourglassCountdown) {
      ctx.hourglassCountdown = createCountdown({
        seconds: total(),
        onTick: l => ctx.hourglassCb?.tick(l),
        onDone: () => ctx.hourglassCb?.done(),
        onWarn: () => ctx.hourglassCb?.warn(),
      });
    }
    cd = ctx.hourglassCountdown;
  }

  function render() {
    if (!state.timer.enabled) {
      slotEl.innerHTML = `<button class="hg-off" data-enable>⏳ Zandloper uit · <u>aanzetten</u></button>`;
      onState({ enabled: false });
      return;
    }
    slotEl.innerHTML = `
      <div class="hg">
        <div class="hg-face">${glassSVG}<div class="hg-time" aria-live="off">--:--</div></div>
        <div class="hg-btns">
          <button class="btn btn-sm" data-toggle>▶ Start</button>
          <button class="btn btn-sm btn-ghost on-cream" data-reset aria-label="Zandloper terugzetten">↺</button>
          <button class="btn btn-sm btn-ghost on-cream" data-hide></button>
        </div>
        <label class="hg-set">Tijd
          <input type="number" min="0" max="120" inputmode="numeric" data-set-min aria-label="Minuten" value="${state.timer.minutes || 0}">
          <span>:</span>
          <input type="number" min="0" max="59" step="5" inputmode="numeric" data-set-sec aria-label="Seconden" value="${String(state.timer.seconds || 0).padStart(2, '0')}">
        </label>
        <div class="hg-prompt" hidden>
          <span>Zandloper opnieuw starten?</span>
          <button class="btn btn-sm" data-yes>Ja</button><button class="btn btn-sm btn-ghost on-cream" data-no>Nee</button>
        </div>
      </div>`;
    if (!cd) makeCountdown();
    draw(cd.left());
  }

  function draw(left) {
    const root = slotEl.querySelector('.hg');
    if (!root || !cd) return;
    const ratio = Math.max(0, Math.min(1, left / cd.total()));
    const top = root.querySelector('.hg-sand-top'), bot = root.querySelector('.hg-sand-bot');
    const th = 37 * ratio; top.setAttribute('y', String(45 - th)); top.setAttribute('height', String(th));
    const bh = 37 * (1 - ratio); bot.setAttribute('y', String(82 - bh)); bot.setAttribute('height', String(bh));
    const time = root.querySelector('.hg-time');
    const hidden = !!state.timer.hidden;
    root.classList.toggle('hidden-time', hidden);
    time.textContent = cd.finished() ? 'TIJD!' : hidden ? (cd.running() ? 'loopt…' : 'verborgen') : formatTime(left);
    const hb = root.querySelector('[data-hide]');
    hb.textContent = hidden ? '👁 Tonen' : '🙈 Verbergen';
    hb.setAttribute('aria-label', hidden ? 'Resterende tijd tonen' : 'Resterende tijd verbergen');
    root.classList.toggle('warn', left <= 60 && left > 0 && cd.running());
    root.classList.toggle('done', cd.finished());
    root.classList.toggle('running', cd.running());
    const tg = root.querySelector('[data-toggle]');
    tg.textContent = cd.running() ? '⏸ Pauze' : '▶ Start';
    tg.disabled = cd.finished();
    onState({
      enabled: true, hidden, running: cd.running(), finished: cd.finished(), left, total: cd.total(),
      warn: left <= 60 && left > 0 && cd.running(), label: cd.finished() ? 'TIJD!' : formatTime(left),
    });
  }

  function done() { sfx.chime(); celebrate({ count: 30, theme: state.theme }); showBanner(state.round === 3 && ROUNDS[2].ending ? `⏳ De tijd is om! ${ROUNDS[2].ending}` : '⏳ De tijd is om!', { tone: 'warn', ms: 9000 }); draw(0); }
  function warn() { sfx.warn(); showBanner('⏳ Nog 1 minuut!', { tone: 'warn' }); }

  function restart() { cd.reset(total()); cd.start(); draw(cd.left()); }

  slotEl.addEventListener('click', e => {
    unlock();
    if (e.target.closest('[data-enable]')) { state.timer.enabled = true; ctx.save(); render(); return; }
    if (!cd) return;
    if (e.target.closest('[data-toggle]')) { cd.running() ? cd.pause() : cd.start(); draw(cd.left()); }
    else if (e.target.closest('[data-reset]')) { cd.reset(total()); draw(cd.left()); }
    else if (e.target.closest('[data-hide]')) { state.timer.hidden = !state.timer.hidden; ctx.save(); draw(cd.left()); }
    else if (e.target.closest('[data-yes]')) { hidePrompt(); restart(); }
    else if (e.target.closest('[data-no]')) { hidePrompt(); }
  });

  // eigen tijd invoeren (minuten : seconden)
  slotEl.addEventListener('change', e => {
    if (!e.target.closest('[data-set-min], [data-set-sec]')) return;
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
    let m = clamp(slotEl.querySelector('[data-set-min]').value, 0, 120);
    let sec = clamp(slotEl.querySelector('[data-set-sec]').value, 0, 59);
    if (m * 60 + sec < 10) { m = 0; sec = 10; }
    state.timer.minutes = m; state.timer.seconds = sec; ctx.save();
    slotEl.querySelector('[data-set-min]').value = m;
    slotEl.querySelector('[data-set-sec]').value = String(sec).padStart(2, '0');
    if (cd) { cd.reset(total()); hidePrompt(); draw(cd.left()); }
  });

  function hidePrompt() { promptOpen = false; const p = slotEl.querySelector('.hg-prompt'); if (p) p.hidden = true; }

  render();

  return {
    setEnabled(on) {
      state.timer.enabled = !!on;
      if (!on && cd) { cd.pause(); }
      render();
    },
    setMinutes(n) {
      state.timer.minutes = n;
      if (cd && !cd.running()) { cd.reset(total()); }
      render();
    },
    onRoundChange() {
      if (!state.timer.enabled || !cd) return;
      if (cd.running() || cd.finished() || cd.left() < cd.total()) {
        const p = slotEl.querySelector('.hg-prompt');
        if (p) { p.hidden = false; promptOpen = true; }
      }
    },
    reset() { if (!cd) return; cd.reset(total()); hidePrompt(); draw(cd.left()); },
    destroy() { if (ctx.hourglassCb?.tick && slotEl) ctx.hourglassCb = null; },
  };
}
