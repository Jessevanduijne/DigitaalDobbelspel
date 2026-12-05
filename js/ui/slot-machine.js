// De blikken gokkast: 3D-trommels die vooraf naar een vaste uitslag draaien.
import { pickSpin } from '../core/slot-logic.js';
import { sfx } from '../core/sound.js';
import { celebrate } from './fx.js';
import { pawnSvg } from './pawn.js';

const H = 100;
const STAGE_W = 990; // machine + paard links + hendel rechts
let uid = 0;

// mijter bovenop de lichtbak
const MITRE_SVG = `<svg viewBox="0 0 80 96" width="64" height="77">
  <path d="M40 4 C58 18 70 36 70 58 L70 86 L10 86 L10 58 C10 36 22 18 40 4Z" fill="#c8352d" stroke="#e7b94a" stroke-width="4"/>
  <path d="M40 22 V74 M24 46 H56" stroke="#e7b94a" stroke-width="7" stroke-linecap="round"/>
  <rect x="8" y="80" width="64" height="12" rx="4" fill="#e7b94a"/>
</svg>`;
// het paard van de Sint, dat links achter de machine vandaan kijkt (eigen tekening)
const HORSE_SVG = `<svg class="horse" viewBox="0 0 170 250" width="170" height="250">
  <g class="horse-head">
    <path d="M22 250 C20 186 38 132 70 102 L116 114 C104 156 100 204 112 250 Z" fill="#f4f0ea" stroke="#cfc6ba" stroke-width="3"/>
    <path d="M70 48 C48 70 28 112 20 172 C16 204 18 230 20 250 L36 250 C36 206 42 156 66 112 Z" fill="#8a8e96"/>
    <path d="M58 72 C78 40 116 38 134 60 C150 80 158 112 156 130 C155 146 141 155 125 151 C112 147 99 132 88 124 C72 112 52 98 58 72 Z" fill="#f4f0ea" stroke="#cfc6ba" stroke-width="3"/>
    <path d="M72 56 L64 24 L88 48 Z" fill="#f4f0ea" stroke="#cfc6ba" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 48 C60 44 52 52 50 62 C58 58 64 60 70 66 Z" fill="#8a8e96"/>
    <ellipse cx="146" cy="131" rx="4.5" ry="3.2" fill="#9b8f84"/>
    <path d="M128 146 C136 150 146 148 152 142" stroke="#9b8f84" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="78" r="6" fill="#2b2118"/><circle cx="102" cy="76" r="2" fill="#fff"/>
    <path d="M90 66 C96 61 104 61 108 64" stroke="#2b2118" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M86 56 C94 78 102 98 110 110" stroke="#b8302a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M108 110 C124 104 144 106 156 114" stroke="#b8302a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="109" cy="110" r="6" fill="#e7b94a" stroke="#9a7420" stroke-width="2"/>
  </g>
</svg>`;
// klompje met wortels voor het paard
const SHOE_SVG = `<svg class="shoe" viewBox="0 0 120 90" width="120" height="90">
  <g stroke="#3f7a2e" stroke-width="5" stroke-linecap="round"><path d="M44 30 L36 6"/><path d="M48 30 L52 4"/><path d="M68 28 L62 2"/><path d="M72 28 L82 6"/></g>
  <path d="M38 34 L50 30 L58 74 L52 76 Z" fill="#f08a24"/><path d="M62 30 L74 28 L72 74 L66 74 Z" fill="#f39a3a"/>
  <path d="M8 62 C8 46 26 40 44 44 L96 44 C112 44 116 60 110 72 C104 84 30 86 16 80 C10 77 8 70 8 62 Z" fill="#c98a4a" stroke="#8a5a2b" stroke-width="3"/>
  <path d="M30 50 C42 46 70 46 92 50" stroke="#8a5a2b" stroke-width="3" fill="none" opacity=".6"/>
</svg>`;

// bakje met chocolademunten en pepernoten
const TRAY_HTML = [
  ['coin', 18, 6, -8], ['nut', 30, 2, 0], ['coin gold', 42, 8, 12], ['nut', 55, 4, 0], ['coin', 66, 7, 20],
  ['nut', 76, 3, 0], ['coin gold', 24, 14, 30], ['nut', 48, 15, 0], ['coin', 60, 15, -14],
].map(([k, x, y, r], i) => `<i class="tr-${k.split(' ')[0]}${k.includes('gold') ? ' gold' : ''}" style="left:${x}%;bottom:${y}px;--r:${r}deg;--d:${i * 40}ms"></i>`).join('');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const isReduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Telt hoeveel regels een (eventueel op N regels begrensde) tekst nodig heeft. */
export function linesNeeded(el) {
  const cs = getComputedStyle(el);
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.1;
  const prev = [el.style.webkitLineClamp, el.style.display];
  el.style.webkitLineClamp = 'unset'; el.style.display = 'block';
  const lines = Math.round(el.scrollHeight / lh);
  el.style.webkitLineClamp = prev[0]; el.style.display = prev[1];
  return lines;
}

function overflows(el) {
  if (el.scrollWidth > el.clientWidth + 1) return true;
  const cs = getComputedStyle(el);
  const clamp = parseInt(cs.webkitLineClamp || cs.getPropertyValue('-webkit-line-clamp'), 10) || 0;
  // begrensde tekst: tel regels (glyphs steken altijd een paar px uit, dat is geen afkappen)
  if (clamp > 0) return linesNeeded(el) > clamp;
  return el.scrollHeight > el.clientHeight + Math.max(1, parseFloat(cs.fontSize) * 0.25);
}

/** Maakt lettergrootte kleiner tot de inhoud past (hoogte, breedte en maximaal aantal regels). */
export function fitText(el, max, min, measure = [el]) {
  let size = max;
  el.style.fontSize = size + 'px';
  while (size > min && measure.some(m => m && overflows(m))) {
    size -= 1;
    el.style.fontSize = size + 'px';
  }
  return size;
}

export function createSlotMachine(container, { getPlayers, getActions, onResult = () => {}, onSpinStart = () => {}, durationScale = 1, keyboard = false, maxScale = 1.6 } = {}) {
  const id = ++uid;
  const reduced = isReduced();
  container.classList.add('sm-host');
  container.innerHTML = `
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      ${[0, 1, 2].map(i => `<filter id="mb-${id}-${i}" x="0" y="-20%" width="100%" height="140%"><feGaussianBlur stdDeviation="0 0"/></filter>`).join('')}
    </defs></svg>
    <div class="sm-stage">
      <div class="sm-machine">
        <span class="sm-rivet" style="left:22px;top:118px"></span><span class="sm-rivet" style="right:22px;top:118px"></span>
        <span class="sm-rivet" style="left:22px;bottom:22px"></span><span class="sm-rivet" style="right:22px;bottom:22px"></span>
        <div class="sm-crest" aria-hidden="true">${MITRE_SVG}</div>
        <div class="sm-letter l1" aria-hidden="true"><span>S</span></div>
        <div class="sm-letter l2" aria-hidden="true"><span>D</span></div>
        <div class="sm-horse" aria-hidden="true">${HORSE_SVG}${SHOE_SVG}</div>
        <div class="sm-marquee"><div class="sm-title">SINT SLOTS</div><div class="sm-tag">wie · doet wat · met wie</div></div>
        <div class="sm-bulbs">${'<div class="sm-bulb"></div>'.repeat(16)}</div>
        <div class="sm-reels">
          ${['WIE', 'DOET', 'MET'].map((l, i) => `<div class="sm-col"><div class="sm-label">${l}</div><div class="sm-wrap"><div class="sm-win"><div class="sm-drum" data-reel="${i}"></div></div><div class="sm-payline"></div></div></div>`).join('')}
        </div>
        <div class="sm-result sm-display idle" aria-live="polite"><div class="big">Trek aan de hendel!</div><div class="hint">of druk op de spatiebalk</div></div>
        <div class="sm-tray" aria-hidden="true">${TRAY_HTML}</div>
        <div class="sm-lever" role="button" tabindex="0" aria-label="Trek aan de hendel">
          <div class="mount"></div><div class="arm"><div class="knob"></div></div><div class="hub"></div>
        </div>
      </div>
    </div>`;

  const stage = container.querySelector('.sm-stage');
  const resultEl = container.querySelector('.sm-result');
  const machineEl = container.querySelector('.sm-machine');
  const reels = [0, 1, 2].map(i => ({
    el: container.querySelector(`[data-reel="${i}"]`),
    wrap: container.querySelectorAll('.sm-wrap')[i],
    blur: container.querySelector(`#mb-${id}-${i} feGaussianBlur`),
    filterId: `mb-${id}-${i}`,
    angle: 0,
  }));

  let players = [], actions = [], spinning = false, destroyed = false, stageScale = 1;

  // ---------- trommels ----------
  const tf = (reel, a) => `translateZ(${-reel.r}px) rotateX(${a}deg)`;
  const setAngle = (reel, a) => { reel.el.style.transform = tf(reel, a); };
  function readAngle(reel) {
    const m = new DOMMatrix(getComputedStyle(reel.el).transform);
    return Math.atan2(m.m23, m.m22) * 180 / Math.PI;
  }
  const renderPlayer = p => `<div class="fit" data-kind="name"><div class="nm">${pawnSvg(p.color, p.mark)}<span class="txt">${esc(p.name)}</span></div></div>`;
  const renderAction = a => `<div class="fit act" data-kind="act"><span class="txt act">${esc(a.face)}</span>${a.sub ? `<span class="sub">${esc(a.sub)}</span>` : ''}</div>`;

  function buildReel(reel, entries, render) {
    const reps = Math.max(1, Math.ceil(12 / entries.length));
    const n = entries.length * reps;
    reel.n = n; reel.theta = 360 / n; reel.r = (H / 2) / Math.tan(Math.PI / n); reel.len = entries.length;
    reel.el.innerHTML = '';
    // één keer meten per unieke tekst, daarna kopiëren
    const sizes = [];
    for (let i = 0; i < n; i++) {
      const f = document.createElement('div');
      f.className = 'face';
      f.style.transform = `rotateX(${i * reel.theta}deg) translateZ(${reel.r}px)`;
      f.innerHTML = render(entries[i % entries.length]);
      reel.el.appendChild(f);
      const fit = f.querySelector('.fit');
      const k = i % entries.length;
      // meten op de geklemde .txt én de .fit (een geklemde box meldt zijn volledige hoogte)
      const measure = [fit, ...fit.querySelectorAll('.txt, .sub')];
      if (sizes[k] === undefined) sizes[k] = fit.dataset.kind === 'name' ? fitText(fit, 36, 12, measure) : fitText(fit, 29, 11, measure);
      else fit.style.fontSize = sizes[k] + 'px';
    }
    reel.angle = 0;
    setAngle(reel, 0);
  }

  function rebuild() {
    if (spinning) return;
    players = (getPlayers() || []).slice();
    actions = (getActions() || []).slice();
    if (players.length < 2 || !actions.length) return;
    buildReel(reels[0], players, renderPlayer);
    buildReel(reels[1], actions, renderAction);
    buildReel(reels[2], players.slice().reverse(), renderPlayer);
  }

  // ---------- lampjes ----------
  const bulbs = [...container.querySelectorAll('.sm-bulb')];
  let bulbMode = 'idle', bulbStep = 0, bulbTimer = null;
  (function bulbLoop() {
    if (destroyed) return;
    bulbStep++;
    bulbs.forEach((b, i) => {
      let on;
      if (bulbMode === 'idle') on = (i + Math.floor(bulbStep / 3)) % 2 === 0;
      else if (bulbMode === 'chase') on = ((i - bulbStep) % 4 + 4) % 4 === 0;
      else if (bulbMode === 'tense') on = (i + bulbStep) % 2 === 0;
      else on = bulbStep % 2 === 0;
      b.classList.toggle('on', on);
    });
    bulbTimer = setTimeout(bulbLoop, { idle: 260, chase: 60, tense: 90, win: 120 }[bulbMode]);
  })();

  // ---------- draaien ----------
  function spinReel(reel, entryIdx, duration, minTurns) {
    return new Promise(resolve => {
      const faces = [];
      for (let f = entryIdx; f < reel.n; f += reel.len) faces.push(f);
      const f = faces[Math.floor(Math.random() * faces.length)];
      const cur = reel.angle;
      const k = Math.floor((cur - 360 * minTurns + f * reel.theta) / 360);
      const target = -f * reel.theta + 360 * k;
      const over = reduced ? 0 : Math.min(7, reel.theta * 0.28);
      const anim = reel.el.animate([
        { transform: tf(reel, cur), offset: 0, easing: 'ease-out' },
        { transform: tf(reel, cur + (reduced ? 0 : 9)), offset: 0.05, easing: 'cubic-bezier(.32,.02,.18,1)' },
        { transform: tf(reel, target - over), offset: 0.92, easing: 'cubic-bezier(.3,0,.4,1)' },
        { transform: tf(reel, target), offset: 1 },
      ], { duration: Math.max(1, duration), fill: 'forwards' });

      let prevRaw = readAngle(reel), unwrapped = cur, lastFace = Math.floor(cur / reel.theta), raf;
      if (!reduced) reel.wrap.style.filter = `url(#${reel.filterId})`;
      const loop = () => {
        const a = readAngle(reel);
        let d = ((a - prevRaw + 540) % 360) - 180;
        unwrapped += d; prevRaw = a;
        const fIdx = Math.floor(unwrapped / reel.theta);
        if (fIdx !== lastFace) { sfx.tick(Math.min(1, 0.5 + Math.abs(d) / 20)); lastFace = fIdx; }
        if (!reduced) reel.blur.setAttribute('stdDeviation', `0 ${Math.min(7, Math.abs(d) * 0.35).toFixed(2)}`);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      const done = () => {
        cancelAnimationFrame(raf);
        reel.angle = target;
        setAngle(reel, target);
        anim.cancel();
        reel.blur.setAttribute('stdDeviation', '0 0');
        reel.wrap.style.filter = '';
        if (!destroyed) sfx.thunk();
        resolve();
      };
      anim.onfinish = done;
      anim.oncancel = () => { if (reel.angle !== target) done(); };
    });
  }

  async function spin() {
    if (spinning || destroyed) return null;
    if (players.length < 2 || !actions.length) rebuild();
    if (players.length < 2 || !actions.length) return null;
    spinning = true;
    container.classList.add('sm-busy');
    onSpinStart();
    resultEl.className = 'sm-result sm-display idle';
    resultEl.innerHTML = '<div class="big">Daar gaat-ie…</div>';
    machineEl.classList.remove('won');
    bulbMode = 'chase';

    const s = pickSpin(players.length, actions.length);
    const metEntry = players.length - 1 - s.met; // rol 3 is omgekeerd opgebouwd
    const scale = (reduced ? 0.35 : 1) * durationScale;
    const p1 = spinReel(reels[0], s.wie, 2300 * scale, reduced ? 1 : 4);
    const p2 = spinReel(reels[1], s.actie, 3200 * scale, reduced ? 1 : 5);
    const p3 = spinReel(reels[2], metEntry, 4700 * scale, reduced ? 1 : 7);
    await p1; await p2;
    bulbMode = 'tense';
    await p3;
    if (destroyed) return null;

    bulbMode = 'win';
    const wie = players[s.wie], met = players[s.met], actie = actions[s.actie];
    const verb = actie.verb || actie.face;
    const sentence = `${wie.name} ${verb} ${met.name}!`;
    const who = p => `<span class="who">${pawnSvg(p.color, p.mark)}${esc(p.name)}</span>`;
    resultEl.className = 'sm-result sm-display';
    void resultEl.offsetWidth;
    resultEl.className = 'sm-result sm-display pop';
    machineEl.classList.add('won');
    resultEl.innerHTML = `<div class="big">${who(wie)} <span class="verb">${esc(verb)}</span> ${who(met)}!</div>` +
      (actie.sub && !actie.verb ? `<div class="small">(${esc(actie.sub)})</div>` : '');
    fit(); // de uitslag kan hoger zijn dan de lege uitslag: opnieuw schalen
    sfx.win();
    if (durationScale >= 1) celebrate();
    setTimeout(() => { bulbMode = 'idle'; }, 2400);
    spinning = false;
    container.classList.remove('sm-busy');
    const result = { wie, actie, met, sentence };
    onResult(result);
    return result;
  }

  // ---------- hendel ----------
  const lever = container.querySelector('.sm-lever'), arm = lever.querySelector('.arm'), knob = lever.querySelector('.knob');
  let leverA = 0, dragging = false, startY = 0, moved = false, lastRatchet = 0, springRaf = null, pullRaf = null;
  const MAXA = 150, TRIGGER = 105;
  function drawLever(a) { leverA = a; arm.style.transform = `rotateX(${-a}deg)`; knob.style.transform = `rotateX(${a}deg)`; }
  function setLever(a) {
    drawLever(a);
    const step = Math.floor(a / 15);
    if (step !== lastRatchet) { if (step > lastRatchet) sfx.ratchet(); lastRatchet = step; }
  }
  function springBack() {
    cancelAnimationFrame(springRaf);
    let a = leverA, v = 0;
    sfx.spring();
    const stepF = () => {
      v = (v - a * 0.09) * 0.78; a += v;
      if (Math.abs(a) < 0.3 && Math.abs(v) < 0.3) { drawLever(0); lastRatchet = 0; return; }
      drawLever(a);
      springRaf = requestAnimationFrame(stepF);
    };
    springRaf = requestAnimationFrame(stepF);
  }
  function autoPull() {
    if (spinning || destroyed) return;
    cancelAnimationFrame(springRaf); cancelAnimationFrame(pullRaf);
    const t0 = performance.now(), dur = reduced ? 120 : 380;
    const stepF = now => {
      const p = Math.min(1, (now - t0) / dur);
      setLever(MAXA * (1 - Math.pow(1 - p, 2)));
      if (p < 1) pullRaf = requestAnimationFrame(stepF);
      else { spin(); setTimeout(springBack, 80); }
    };
    pullRaf = requestAnimationFrame(stepF);
  }
  lever.addEventListener('pointerdown', e => {
    if (spinning) return;
    dragging = true; moved = false; startY = e.clientY;
    cancelAnimationFrame(springRaf);
    try { lever.setPointerCapture(e.pointerId); } catch {}
  });
  lever.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dy = (e.clientY - startY) / stageScale;
    if (Math.abs(dy) > 4) moved = true;
    setLever(Math.max(0, Math.min(MAXA, dy * 1.15)));
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (!moved) { autoPull(); return; }
    if (leverA >= TRIGGER) spin();
    springBack();
  };
  lever.addEventListener('pointerup', end);
  lever.addEventListener('pointercancel', end);
  // op kleine schermen is de hendel klein: tik op de rollen of het bordje werkt ook
  container.querySelector('.sm-reels').addEventListener('click', () => autoPull());
  resultEl.addEventListener('click', () => { if (resultEl.classList.contains('idle')) autoPull(); });
  lever.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); autoPull(); } });
  const onKey = e => {
    if (!(e.code === 'Space' || e.key === 'Enter')) return;
    const t = e.target;
    if (t && (t.closest?.('input, textarea, select, button, a, [contenteditable]'))) return;
    e.preventDefault();
    autoPull();
  };
  if (keyboard) document.addEventListener('keydown', onKey);

  // ---------- schalen ----------
  function fit() {
    const cw = container.clientWidth, ch = container.clientHeight;
    if (!cw) return;
    const sh = stage.offsetHeight || 700;
    stageScale = Math.max(0.2, Math.min(maxScale, cw / STAGE_W, ch ? ch / sh : Infinity));
    stage.style.transform = `scale(${stageScale})`;
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
  ro?.observe(container);

  rebuild();
  fit();
  document.fonts?.ready?.then(() => { if (!destroyed && !spinning) { rebuild(); fit(); } });

  return {
    spin,
    pull: autoPull,
    rebuild,
    fit,
    isSpinning: () => spinning,
    destroy() {
      destroyed = true;
      clearTimeout(bulbTimer);
      cancelAnimationFrame(springRaf); cancelAnimationFrame(pullRaf);
      ro?.disconnect();
      if (keyboard) document.removeEventListener('keydown', onKey);
      reels.forEach(r => r.el.getAnimations?.().forEach(a => a.cancel()));
    },
    _frontTexts() {
      return reels.map(r => {
        const idx = ((Math.round(-r.angle / r.theta) % r.n) + r.n) % r.n;
        return r.el.children[idx].querySelector('.txt').textContent;
      });
    },
  };
}
