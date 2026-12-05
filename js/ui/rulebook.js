// Het spelregelboekje: instellingen uit de doos.
import { DEFAULT_ACTIONS, DEFAULT_JOKERS } from '../data/defaults.js';
import { setEnabled, isEnabled, setVolume, getVolume, unlock } from '../core/sound.js';
import { groupFiles, filterNewFiles } from '../core/clips.js';
import { openStage } from './stage.js';
import { pawnSvg } from './pawn.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TABS = [['spelers', 'Spelers'], ['gokkast', 'Sint Slots'], ['jokers', 'Jokers'], ['geluid', 'Geluid'], ['zandloper', 'Zandloper'], ['reset', 'Spel']];
const GROUP_LABEL = { joker: 'Joker', gokkast: 'Gokkast', both: 'Allebei' };

function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
const supportsDir = () => !isIOS() && 'webkitdirectory' in document.createElement('input');

export function openRulebook(ctx, startTab = 'spelers') {
  const { state } = ctx;
  let tab = startTab;
  const book = document.createElement('div');
  book.className = 'rb-book paper';
  book.innerHTML = `
    <header class="rb-head"><h2>SPELREGELBOEKJE</h2><p class="serif-i">Alles aanpassen voor jullie eigen spel</p></header>
    <nav class="rb-tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" class="rb-tab" data-tab="${k}">${l}</button>`).join('')}</nav>
    <div class="rb-page" data-page></div>`;
  const page = book.querySelector('[data-page]');

  const close = openStage(book, { label: 'Spelregelboekje', closeText: 'Sluit het boekje' });
  book.closest('.stage-overlay').classList.add('rb-stage');

  const changed = () => { ctx.save(); ctx.refreshGame?.(); };
  const msg = (text) => { const m = page.querySelector('[data-msg]'); if (m) { m.textContent = text; clearTimeout(m._t); m._t = setTimeout(() => { m.textContent = ''; }, 4000); } };

  function render() {
    book.querySelectorAll('.rb-tab').forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    ({ spelers: pagePlayers, gokkast: pageActions, jokers: pageJokers, geluid: pageSound, zandloper: pageTimer, reset: pageReset })[tab]();
  }

  // ---------- Spelers ----------
  function pagePlayers() {
    page.innerHTML = `
      <h3>Spelers</h3>
      <ul class="rb-players">${state.players.map(p => `<li>${pawnSvg(p.color, p.mark)}<span>${esc(p.name)}</span></li>`).join('')}</ul>
      <button class="btn" data-edit-players>👥 Spelers aanpassen</button>`;
    page.querySelector('[data-edit-players]').onclick = () => { close(true); ctx.setupFrom = 'game'; ctx.showScreen('setup'); };
  }

  // ---------- Gokkast ----------
  function pageActions() {
    page.innerHTML = `
      <h3>Acties op de Sint Slots</h3>
      <p class="rb-hint">Wie · <b>doet wat</b> · met wie. De kleine regel eronder is optioneel. Met <b>1 · 2 · 3</b> kies je in welke rondes een actie op de Sint Slots kan vallen.</p>
      <div class="rb-list">${state.actions.map((a, i) => `
        <div class="rb-row" data-i="${i}">
          <div class="rb-fields">
            <input class="rb-input" data-field="face" value="${esc(a.face)}" maxlength="60" aria-label="Actie ${i + 1}">
            <input class="rb-input small" data-field="sub" value="${esc(a.sub || '')}" maxlength="60" placeholder="kleine regel eronder (optioneel)" aria-label="Toelichting actie ${i + 1}">
            <div class="rb-rounds" role="group" aria-label="Rondes voor actie ${i + 1}"><span>Ronde</span>${[1, 2, 3].map(n => {
              const on = !a.rounds || a.rounds.includes(n);
              return `<button class="rb-round ${on ? 'on' : ''}" data-rnd="${n}" aria-pressed="${on}">${n}</button>`;
            }).join('')}</div>
          </div>
          <button class="rb-del" data-del aria-label="Verwijder actie ${i + 1}">×</button>
        </div>`).join('')}</div>
      <p class="rb-msg" data-msg role="status"></p>
      <div class="rb-btns"><button class="btn btn-sm" data-add>+ Actie toevoegen</button><button class="btn btn-sm btn-ghost on-cream" data-reset>Terug naar standaard</button></div>`;
    const list = page.querySelector('.rb-list');
    list.addEventListener('change', e => {
      const row = e.target.closest('.rb-row'); if (!row) return;
      const i = +row.dataset.i, a = state.actions[i], v = e.target.value.trim();
      if (e.target.dataset.field === 'face') {
        if (!v) {
          if (state.actions.length <= 1) { e.target.value = a.face; msg('Er moet minstens één actie blijven.'); return; }
          state.actions.splice(i, 1); changed(); render(); return;
        }
        if (v !== a.face) { a.face = v; delete a.verb; }
      } else {
        if (v) a.sub = v; else delete a.sub;
        delete a.verb;
      }
      changed();
    });
    list.addEventListener('click', e => {
      const chip = e.target.closest('[data-rnd]');
      if (chip) {
        const a = state.actions[+chip.closest('.rb-row').dataset.i], n = +chip.dataset.rnd;
        const cur = new Set(a.rounds || [1, 2, 3]);
        cur.has(n) ? cur.delete(n) : cur.add(n);
        if (!cur.size) { msg('Een actie moet in minstens één ronde meedoen.'); return; }
        if (cur.size === 3) delete a.rounds; else a.rounds = [...cur].sort();
        chip.classList.toggle('on', cur.has(n)); chip.setAttribute('aria-pressed', String(cur.has(n)));
        changed();
        return;
      }
      if (!e.target.closest('[data-del]')) return;
      if (state.actions.length <= 1) { msg('Er moet minstens één actie blijven.'); return; }
      state.actions.splice(+e.target.closest('.rb-row').dataset.i, 1); changed(); render();
    });
    page.querySelector('[data-add]').onclick = () => {
      state.actions.push({ face: 'nieuwe actie met' }); changed(); render();
      const inputs = page.querySelectorAll('[data-field="face"]'); const last = inputs[inputs.length - 1]; last.focus(); last.select();
    };
    page.querySelector('[data-reset]').onclick = () => { state.actions = DEFAULT_ACTIONS.map(a => ({ ...a, ...(a.rounds ? { rounds: a.rounds.slice() } : {}) })); changed(); render(); msg('De standaardacties staan er weer.'); };
  }

  // ---------- Jokers ----------
  function pageJokers() {
    page.innerHTML = `
      <h3>Jokerkaarten</h3>
      <label class="switch rb-switch"><input type="checkbox" data-named ${state.namedJokers ? 'checked' : ''}> Jokers met namen van spelers <span class="rb-hint">("Je krijgt een cadeau van Oma!")</span></label>
      <div class="rb-list">${state.jokers.map((j, i) => `
        <div class="rb-row" data-i="${i}">
          <textarea class="rb-input" rows="2" maxlength="200" aria-label="Joker ${i + 1}">${esc(j)}</textarea>
          <button class="rb-del" data-del aria-label="Verwijder joker ${i + 1}">×</button>
        </div>`).join('')}</div>
      <p class="rb-msg" data-msg role="status"></p>
      <div class="rb-btns"><button class="btn btn-sm" data-add>+ Joker toevoegen</button><button class="btn btn-sm btn-ghost on-cream" data-reset>Terug naar standaard</button></div>`;
    page.querySelector('[data-named]').onchange = e => { state.namedJokers = e.target.checked; changed(); };
    const list = page.querySelector('.rb-list');
    list.addEventListener('change', e => {
      const row = e.target.closest('.rb-row'); if (!row) return;
      const i = +row.dataset.i, v = e.target.value.trim();
      if (!v) {
        if (state.jokers.length <= 1) { e.target.value = state.jokers[i]; msg('Er moet minstens één joker blijven.'); return; }
        state.jokers.splice(i, 1); changed(); render(); return;
      }
      state.jokers[i] = v; changed();
    });
    list.addEventListener('click', e => {
      const chip = e.target.closest('[data-rnd]');
      if (chip) {
        const a = state.actions[+chip.closest('.rb-row').dataset.i], n = +chip.dataset.rnd;
        const cur = new Set(a.rounds || [1, 2, 3]);
        cur.has(n) ? cur.delete(n) : cur.add(n);
        if (!cur.size) { msg('Een actie moet in minstens één ronde meedoen.'); return; }
        if (cur.size === 3) delete a.rounds; else a.rounds = [...cur].sort();
        chip.classList.toggle('on', cur.has(n)); chip.setAttribute('aria-pressed', String(cur.has(n)));
        changed();
        return;
      }
      if (!e.target.closest('[data-del]')) return;
      if (state.jokers.length <= 1) { msg('Er moet minstens één joker blijven.'); return; }
      state.jokers.splice(+e.target.closest('.rb-row').dataset.i, 1); changed(); render();
    });
    page.querySelector('[data-add]').onclick = () => {
      state.jokers.push('Nieuwe joker: schrijf hier wat er gebeurt.'); changed(); render();
      const ts = page.querySelectorAll('textarea'); const last = ts[ts.length - 1]; last.focus(); last.select();
    };
    page.querySelector('[data-reset]').onclick = () => { state.jokers = DEFAULT_JOKERS.slice(); changed(); render(); msg('De standaardjokers staan er weer.'); };
  }

  // ---------- Geluid ----------
  function pageSound() {
    const dir = supportsDir();
    page.innerHTML = `
      <h3>Geluid</h3>
      <label class="switch rb-switch"><input type="checkbox" data-effects ${isEnabled() ? 'checked' : ''}> Geluid aan</label>
      <label class="rb-volume">Volume <input type="range" min="0" max="1" step="0.05" value="${getVolume()}" data-volume></label>
      <h3 class="rb-sub-h">Eigen geluidjes</h3>
      <p class="rb-hint">Speel je eigen geluidsfragmenten af bij de Sint Slots en de jokers. Kies een map: zitten er mapjes <b>joker</b> en <b>gokkast</b> in, dan worden die apart gebruikt. Losse bestanden klinken bij allebei. (mp3, wav, m4a, aac of ogg)</p>
      <div class="rb-btns">
        ${dir ? '<label class="btn btn-sm">📁 Kies een map met geluidjes<input type="file" webkitdirectory multiple hidden data-pick-dir></label>' : ''}
        <label class="btn btn-sm ${dir ? 'btn-ghost on-cream' : ''}">🎵 Kies bestanden<input type="file" multiple accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg" hidden data-pick-files></label>
      </div>
      <p class="rb-msg" data-msg role="status"></p>
      <div class="rb-clips" data-clips></div>
      <p class="rb-hint small">De geluidjes blijven alleen op dit apparaat bewaard. Ze worden niet geüpload.</p>`;
    page.querySelector('[data-effects]').onchange = e => { unlock(); setEnabled(e.target.checked); state.sound.effects = e.target.checked; changed(); };
    page.querySelector('[data-volume]').oninput = e => { setVolume(+e.target.value); state.sound.volume = +e.target.value; };
    page.querySelector('[data-volume]').onchange = () => ctx.save();
    const onPick = async e => {
      const files = [...e.target.files];
      e.target.value = '';
      if (!ctx.clipStore?.available) { msg('Dit apparaat kan geen geluidjes bewaren.'); return; }
      const g = groupFiles(files.map(f => ({ name: f.name, size: f.size, relPath: f.webkitRelativePath || '', file: f })));
      const found = [...g.joker.map(f => ({ ...f, group: 'joker' })), ...g.gokkast.map(f => ({ ...f, group: 'gokkast' })), ...g.both.map(f => ({ ...f, group: 'both' }))];
      if (!found.length) { msg('Geen geluidsbestanden gevonden (mp3, wav, m4a, aac of ogg).'); return; }
      const fresh = filterNewFiles(found, await ctx.clipStore.list());
      const skipped = found.length - fresh.length;
      const nl = n => `${n} geluidje${n === 1 ? '' : 's'}`;
      if (!fresh.length) { msg(`Deze ${nl(found.length)} stonden er al. Niets toegevoegd.`); return; }
      msg(`Bezig met ${nl(fresh.length)} bewaren…`);
      for (const f of fresh) await ctx.clipStore.add(f.file, f.name, f.group);
      await ctx.clips.refresh();
      msg(`${nl(fresh.length)} toegevoegd.` + (skipped ? ` ${nl(skipped)} stond${skipped === 1 ? '' : 'en'} er al.` : ''));
      renderClips();
    };
    page.querySelector('[data-pick-dir]')?.addEventListener('change', onPick);
    page.querySelector('[data-pick-files]').addEventListener('change', onPick);
    renderClips();
  }

  async function renderClips() {
    const box = page.querySelector('[data-clips]');
    if (!box) return;
    if (!ctx.clipStore?.available) { box.innerHTML = '<p class="rb-hint">Dit apparaat kan geen geluidjes bewaren.</p>'; return; }
    const list = await ctx.clips.refresh();
    if (!page.contains(box)) return;
    if (!list.length) { box.innerHTML = '<p class="rb-empty">Nog geen eigen geluidjes.</p>'; return; }
    box.innerHTML = ['joker', 'gokkast', 'both'].map(g => {
      const items = list.filter(c => c.group === g);
      if (!items.length) return '';
      return `<div class="rb-clip-group"><h4>${GROUP_LABEL[g]} <span>(${items.length})</span></h4><ul>${items.map(c => `
        <li data-id="${c.id}"><span class="nm">${esc(c.name)}</span>
          <button class="rb-mini" data-play aria-label="Speel ${esc(c.name)}">▶</button>
          <button class="rb-mini del" data-remove aria-label="Verwijder ${esc(c.name)}">×</button></li>`).join('')}</ul></div>`;
    }).join('') + '<button class="btn btn-sm btn-ghost on-cream" data-clear>Alle geluidjes wissen</button>';
    box.onclick = async e => {
      const li = e.target.closest('li');
      if (e.target.closest('[data-play]')) { unlock(); ctx.clips.preview(+li.dataset.id); }
      else if (e.target.closest('[data-remove]')) { await ctx.clipStore.remove(+li.dataset.id); renderClips(); }
      else if (e.target.closest('[data-clear]')) {
        if (confirm('Alle eigen geluidjes van dit apparaat wissen?')) { ctx.clips.stop(); await ctx.clipStore.clear(); renderClips(); }
      }
    };
  }

  // ---------- Zandloper ----------
  function pageTimer() {
    page.innerHTML = `
      <h3>Zandloper</h3>
      <p class="rb-hint">Een aftelklok per ronde. Handig voor ronde 3, of om het spel vlot te houden.</p>
      <label class="switch rb-switch"><input type="checkbox" data-on ${state.timer.enabled ? 'checked' : ''}> Zandloper aan</label>
      <label class="rb-volume">Minuten per ronde <input type="number" class="rb-input num" min="1" max="120" value="${state.timer.minutes}" data-min></label>`;
    page.querySelector('[data-on]').onchange = e => { state.timer.enabled = e.target.checked; ctx.hourglass?.setEnabled(e.target.checked); ctx.save(); };
    page.querySelector('[data-min]').onchange = e => {
      const n = Math.min(120, Math.max(1, Math.round(+e.target.value) || 20));
      e.target.value = n; state.timer.minutes = n; ctx.hourglass?.setMinutes(n); ctx.save();
    };
  }

  // ---------- Opnieuw beginnen ----------
  function pageReset() {
    page.innerHTML = `
      <h3>Spel</h3>
      <div class="rb-btns rb-game-btns">
        <button class="btn" data-finish-game>🏁 Spel afronden</button>
        <button class="btn btn-ghost on-cream" data-go-home>🏠 Naar de homepagina</button>
      </div>
      <p class="rb-hint small">Naar de homepagina? Je spel blijft bewaard; met "Verder spelen" ga je verder waar je was.</p>
      <h3 class="rb-sub-h">Opnieuw beginnen</h3>
      <p class="rb-hint">Alles gaat terug naar het begin, voor een nieuw spel met een nieuw gezelschap:</p>
      <ul class="rb-reset-list">
        <li>👥 De spelers worden verwijderd</li>
        <li>🎵 Je eigen geluidjes worden van dit apparaat verwijderd</li>
        <li>🃏 De jokerstapel wordt opnieuw geschud</li>
        <li>1️⃣ Terug naar ronde 1, de zandloper gaat terug</li>
        <li>📖 Eigen jokers en Sint Slots-acties worden weer de standaard</li>
      </ul>
      <p class="rb-hint small">Je geluidsinstelling (aan/uit en volume) blijft bewaard.</p>
      <button class="btn rb-danger" data-reset-all>↺ Alles wissen en opnieuw beginnen</button>`;
    page.querySelector('[data-finish-game]').onclick = () => { close(true); ctx.finishGame?.(); };
    page.querySelector('[data-go-home]').onclick = () => { close(true); ctx.showScreen('landing'); };
    page.querySelector('[data-reset-all]').onclick = async () => {
      if (!confirm('Weet je het zeker? Spelers, eigen geluidjes en eigen regels worden gewist.')) return;
      close(true);
      await ctx.resetAll?.();
    };
  }

  book.querySelector('.rb-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); } });
  render();
  book.querySelector('.rb-tab.on')?.focus();
  return close;
}
