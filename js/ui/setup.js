import { PAWN_COLORS, LIMITS, THEMES } from '../data/defaults.js';
import { THEME_ICONS } from './icons.js';
import { clipPickerButtonsHTML, wireClipPicker, clipResultText } from './clip-picker.js';
import { showBanner as notify } from './banner.js';
import { validatePlayers, newPlayerId } from '../core/players.js';
import { unlock, sfx } from '../core/sound.js';
import { pawnSvg } from './pawn.js';
import { logoHomeButtonHTML } from './logo.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Kleuren die vaker voorkomen krijgen vanaf de tweede keer een band (mark).
export function recomputeMarks(rows) {
  const seen = new Set();
  return rows.map(r => { const mark = seen.has(r.color); seen.add(r.color); return { ...r, mark }; });
}

function nextColor(rows) {
  const used = new Set(rows.map(r => r.color));
  return PAWN_COLORS.find(c => !used.has(c)) || PAWN_COLORS[rows.length % PAWN_COLORS.length];
}

export function mountSetup(root, ctx) {
  const { state } = ctx;
  const saved = state.players.filter(p => p.name);
  let rows = saved.length ? saved.map(p => ({ ...p })) : [];
  while (rows.length < 3) rows.push({ id: newPlayerId(), name: '', color: nextColor(rows), mark: false });
  rows = recomputeMarks(rows);
  // Midden in een spel (via "Spelers"): ronde en klok blijven staan, en je kunt terug.
  const midGame = ctx.setupFrom === 'game' && saved.length >= 3;
  let showBanner = saved.length > 0 && !midGame;
  let error = '';

  root.innerHTML = `
  <div class="setup">
    <header class="s-top">
      ${midGame ? '<button class="btn btn-sm btn-ghost" data-back-game>← Terug naar het spel</button>' : '<button class="btn btn-sm btn-ghost" data-back>← Terug</button>'}
      ${logoHomeButtonHTML()}
      <span class="s-top-spacer"></span>
    </header>
    <div class="s-main">
      <h1 class="s-title">ZET HET SPEL KLAAR</h1>
      <h2 class="s-step"><span>1</span> Kies een thema</h2>
      <div class="theme-row" role="group" aria-label="Thema" data-themes></div>
      <h2 class="s-step"><span>2</span> Geef iedere speler een pion</h2>
      <p class="s-sub serif-i">Tik op een pion om een andere kleur te kiezen.</p>
      <div class="s-banner card-panel" data-banner hidden></div>
      <div class="tray" data-tray></div>
      <h2 class="s-step"><span>3</span> Muziek bij de joker en Sint Slots <small>(optioneel)</small></h2>
      <div class="s-music card-panel">
        <p>Kies een map met muziek van je computer. Bij elke joker en Sint Slots speelt een willekeurig nummer.
          Zitten er mapjes <b>joker</b> en <b>gokkast</b> in, dan worden die apart gebruikt.</p>
        <div class="s-music-btns">${clipPickerButtonsHTML()}</div>
        <p class="s-music-status" data-music-status role="status"></p>
        <p class="s-music-note serif-i">De muziek blijft alleen op dit apparaat. Later aanpassen kan in het spelregelboekje.</p>
      </div>
      <div class="s-options">
        <label class="switch"><input type="checkbox" data-timer-on> Zandloper per ronde</label>
        <label class="s-minutes" data-minutes-wrap><input type="number" min="1" max="120" step="1" data-minutes inputmode="numeric"> minuten</label>
      </div>
      <p class="s-error" role="alert" data-error></p>
      <button class="btn btn-lg" data-start>${midGame ? 'Verder spelen' : 'Begin met spelen'}</button>
    </div>
  </div>`;

  const tray = root.querySelector('[data-tray]');
  const banner = root.querySelector('[data-banner]');
  const errEl = root.querySelector('[data-error]');
  const timerOn = root.querySelector('[data-timer-on]');
  const minutes = root.querySelector('[data-minutes]');
  const minutesWrap = root.querySelector('[data-minutes-wrap]');

  timerOn.checked = state.timer.enabled;
  minutes.value = state.timer.minutes;
  const syncMinutes = () => { minutesWrap.classList.toggle('off', !timerOn.checked); minutes.disabled = !timerOn.checked; };
  syncMinutes();
  timerOn.addEventListener('change', syncMinutes);

  function renderBanner() {
    banner.hidden = !showBanner;
    if (!showBanner) return;
    banner.innerHTML = `<p><b>Vorige keer speelden:</b> ${saved.map(p => esc(p.name)).join(', ')}.<br>Zelfde spelers?</p>
      <div class="s-banner-btns"><button class="btn btn-sm" data-same>Ja, dezelfde</button><button class="btn btn-sm btn-ghost on-cream" data-new>Nieuwe spelers</button></div>`;
    banner.querySelector('[data-same]').onclick = () => { showBanner = false; renderBanner(); root.querySelector('[data-start]').focus(); };
    banner.querySelector('[data-new]').onclick = () => {
      showBanner = false;
      rows = [];
      while (rows.length < 3) rows.push({ id: newPlayerId(), name: '', color: nextColor(rows), mark: false });
      rows = recomputeMarks(rows);
      renderBanner(); render(); focusRow(0);
    };
  }

  function render() {
    tray.innerHTML = rows.map((r, i) => `
      <div class="slot" data-i="${i}">
        <button class="pawn-btn" data-color aria-label="Andere kleur voor ${esc(r.name || 'speler ' + (i + 1))}">${pawnSvg(r.color, r.mark, 'xl')}</button>
        <input class="name-tag" data-name value="${esc(r.name)}" placeholder="Naam" maxlength="24" aria-label="Naam speler ${i + 1}" autocomplete="off" enterkeyhint="next">
        <button class="remove" data-remove aria-label="Verwijder ${esc(r.name || 'speler ' + (i + 1))}" ${rows.length <= 1 ? 'hidden' : ''}>×</button>
      </div>`).join('') +
      (rows.length < LIMITS.maxPlayers ? `<div class="slot add"><button class="pawn-btn add-btn" data-add aria-label="Speler toevoegen"><span>+</span></button><span class="add-label">Speler erbij</span></div>` : '');
    errEl.textContent = error;
  }

  function focusRow(i) { const el = tray.querySelectorAll('[data-name]')[i]; if (el) el.focus(); }

  function addRow(focus = true) {
    if (rows.length >= LIMITS.maxPlayers) return;
    rows.push({ id: newPlayerId(), name: '', color: nextColor(rows), mark: false });
    rows = recomputeMarks(rows);
    render();
    if (focus) focusRow(rows.length - 1);
  }

  tray.addEventListener('input', e => {
    const slot = e.target.closest('.slot'); if (!slot || !e.target.matches('[data-name]')) return;
    rows[+slot.dataset.i].name = e.target.value;
    if (error) { error = ''; errEl.textContent = ''; }
  });
  tray.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.matches('[data-name]')) return;
    e.preventDefault();
    const i = +e.target.closest('.slot').dataset.i;
    if (i === rows.length - 1) { if (e.target.value.trim()) addRow(); } else focusRow(i + 1);
  });
  tray.addEventListener('click', e => {
    unlock();
    const slot = e.target.closest('.slot');
    if (e.target.closest('[data-add]')) return addRow();
    if (!slot || slot.classList.contains('add')) return;
    const i = +slot.dataset.i;
    if (e.target.closest('[data-remove]')) {
      rows.splice(i, 1); rows = recomputeMarks(rows); render();
      focusRow(Math.min(i, rows.length - 1));
      return;
    }
    if (e.target.closest('[data-color]')) {
      const cur = PAWN_COLORS.indexOf(rows[i].color);
      const others = new Set(rows.filter((_, k) => k !== i).map(r => r.color));
      let next = PAWN_COLORS[(cur + 1) % PAWN_COLORS.length];
      for (let step = 1; step <= PAWN_COLORS.length; step++) {
        const c = PAWN_COLORS[(cur + step) % PAWN_COLORS.length];
        if (!others.has(c)) { next = c; break; }
      }
      rows[i].color = next;
      rows = recomputeMarks(rows);
      sfx.tick();
      render();
      tray.querySelectorAll('[data-color]')[i].focus();
    }
  });

  root.querySelector('[data-back]')?.addEventListener('click', () => ctx.showScreen('landing'));
  root.querySelector('[data-back-game]')?.addEventListener('click', () => ctx.showScreen('game'));
  root.querySelector('[data-home]')?.addEventListener('click', () => ctx.showScreen('landing'));

  root.querySelector('[data-start]').onclick = () => {
    unlock();
    const filled = rows.filter(r => r.name.trim());
    const v = validatePlayers(filled.map(r => r.name));
    if (!v.ok) {
      error = v.error; errEl.textContent = error;
      const inputs = [...tray.querySelectorAll('[data-name]')];
      let target = inputs.find(el => !el.value.trim());
      if (v.duplicate) {
        const key = v.duplicate.toLocaleLowerCase('nl');
        target = inputs.filter(el => el.value.trim().toLocaleLowerCase('nl') === key)[1] || target;
      }
      if (!target && filled.length < LIMITS.minPlayers) { addRow(); return; }
      target?.focus();
      return;
    }
    const players = recomputeMarks(filled.map(r => ({ id: r.id, name: r.name.trim(), color: r.color, mark: false })));
    state.players = players;
    state.timer.enabled = timerOn.checked;
    // alleen aanpassen als het minutenveld echt veranderd is (anders blijft een eigen tijd als 3:45 staan)
    const m = Math.round(Number(minutes.value));
    if (Number.isFinite(m) && m !== state.timer.minutes) {
      state.timer.minutes = Math.min(120, Math.max(1, m));
      state.timer.seconds = 0;
    }
    if (!midGame) {
      state.round = 1;
      ctx.hourglassCountdown?.pause();
      ctx.hourglassCountdown = null; // nieuw spel: verse zandloper
    }
    ctx.save();
    ctx.showScreen('game');
  };

  // ---------- muziek ----------
  const musicStatus = root.querySelector('[data-music-status]');
  async function renderMusicCount(extra = '') {
    let n = 0;
    try { n = (await ctx.clips?.refresh?.() || []).length; } catch {}
    if (!root.isConnected) return;
    const count = n ? `🎵 ${n} nummer${n === 1 ? '' : 's'} klaar.` : 'Nog geen muziek gekozen.';
    musicStatus.textContent = extra ? `${extra} ${count}` : count;
  }
  wireClipPicker(root.querySelector('.s-music'), ctx, {
    onBusy: n => { musicStatus.textContent = `Bezig met ${n} bestand${n === 1 ? '' : 'en'} bekijken…`; },
    onDone: r => renderMusicCount(clipResultText(r)),
  });
  if (!ctx.clipStore?.available) musicStatus.textContent = 'Dit apparaat kan geen muziek bewaren.';
  else renderMusicCount();

  // ---------- thema ----------
  const themeRow = root.querySelector('[data-themes]');
  function renderThemes() {
    themeRow.innerHTML = THEMES.map(t => {
      const on = state.theme === t.id;
      return `<button class="theme-card ${on ? 'on' : ''} ${t.available ? '' : 'soon'}" data-theme="${t.id}" aria-pressed="${on}" ${t.available ? '' : 'aria-disabled="true"'}>
        ${THEME_ICONS[t.id] || ''}<b>${t.name}</b>${t.available ? (on ? '<span class="theme-tag">Gekozen</span>' : '') : '<span class="theme-tag soon">Binnenkort</span>'}
      </button>`;
    }).join('');
  }
  themeRow.addEventListener('click', e => {
    const btn = e.target.closest('[data-theme]'); if (!btn) return;
    const t = THEMES.find(x => x.id === btn.dataset.theme);
    if (!t.available) { notify(`🎁 Het thema ${t.name} komt binnenkort!`); return; }
    state.theme = t.id; ctx.save(); renderThemes();
  });
  renderThemes();

  renderBanner();
  render();
  if (!saved.length) setTimeout(() => focusRow(0), 50);
}
